#!/usr/bin/env python3
"""Split, pace-match, master, and audit the English narration master WAV."""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
from pathlib import Path

import numpy as np


FFMPEG = Path("/Applications/FrameGUI.app/Contents/MacOS/lib/ffmpeg")
FFPROBE = Path("/Applications/FrameGUI.app/Contents/MacOS/lib/ffprobe")
SAMPLE_RATE = 48_000
TARGET_WPM = 136.0
MIN_TEMPO = 0.82
MAX_TEMPO = 1.18
EDGE_HANDLE_SECONDS = 0.30
THINK_PAUSE_EXTRA_SECONDS = 1.0


def run(command: list[str], *, capture: bool = True) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        command,
        check=True,
        text=True,
        stdout=subprocess.PIPE if capture else None,
        stderr=subprocess.PIPE if capture else None,
    )


def duration(path: Path) -> float:
    result = run([
        str(FFPROBE), "-v", "error", "-show_entries", "format=duration",
        "-of", "default=nw=1:nk=1", str(path),
    ])
    return float(result.stdout.strip())


def decode(path: Path) -> np.ndarray:
    result = subprocess.run(
        [
            str(FFMPEG), "-v", "error", "-i", str(path), "-ac", "1", "-ar",
            str(SAMPLE_RATE), "-f", "f32le", "-",
        ],
        check=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    return np.frombuffer(result.stdout, dtype=np.float32)


def active_span(samples: np.ndarray) -> tuple[float, float, float]:
    frame_size = 480  # 10 ms
    usable = len(samples) - (len(samples) % frame_size)
    frames = samples[:usable].reshape(-1, frame_size)
    rms = np.sqrt(np.mean(np.square(frames, dtype=np.float64), axis=1))
    active = np.flatnonzero(rms >= 10 ** (-45 / 20))
    if not len(active):
        return 0.0, len(samples) / SAMPLE_RATE, 0.0
    start = active[0] * frame_size / SAMPLE_RATE
    end = min(len(samples), (active[-1] + 1) * frame_size) / SAMPLE_RATE
    return start, len(samples) / SAMPLE_RATE - end, end - start


def split_ranges(master: Path, expected_count: int) -> list[tuple[float, float]]:
    result = subprocess.run(
        [
            str(FFMPEG), "-hide_banner", "-i", str(master), "-af",
            "silencedetect=noise=-38dB:d=2.5", "-f", "null", "-",
        ],
        check=True,
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    starts = [float(value) for value in re.findall(r"silence_start: ([0-9.]+)", result.stderr)]
    ends = [float(value) for value in re.findall(r"silence_end: ([0-9.]+)", result.stderr)]
    if len(starts) != expected_count - 1 or len(ends) != expected_count - 1:
        raise RuntimeError(
            f"Expected {expected_count - 1} inter-clip pauses, found {len(starts)} starts "
            f"and {len(ends)} ends"
        )

    ranges: list[tuple[float, float]] = []
    master_duration = duration(master)
    for index in range(expected_count):
        start = 0.0 if index == 0 else max(0.0, ends[index - 1] - EDGE_HANDLE_SECONDS)
        end = master_duration if index == expected_count - 1 else min(
            master_duration, starts[index] + EDGE_HANDLE_SECONDS
        )
        ranges.append((start, end))
    return ranges


def parse_loudnorm(stderr: str) -> dict[str, str]:
    matches = re.findall(r"\{\s*\"input_i\".*?\}", stderr, flags=re.DOTALL)
    if not matches:
        raise RuntimeError("FFmpeg did not return loudnorm measurements")
    return json.loads(matches[-1])


def loudness(path: Path) -> dict[str, float]:
    result = subprocess.run(
        [
            str(FFMPEG), "-hide_banner", "-i", str(path), "-af",
            "loudnorm=I=-18:TP=-2:LRA=7:print_format=json", "-f", "null", "-",
        ],
        check=True,
        text=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    measured = parse_loudnorm(result.stderr)
    return {
        "integrated_lufs": float(measured["input_i"]),
        "true_peak_dbtp": float(measured["input_tp"]),
        "loudness_range_lu": float(measured["input_lra"]),
    }


def audit(path: Path, words: int, think_pause: bool) -> dict[str, float | int | bool]:
    samples = decode(path)
    lead, trail, span = active_span(samples)
    effective_span = max(0.1, span - (THINK_PAUSE_EXTRA_SECONDS if think_pause else 0.0))
    diffs = np.abs(np.diff(samples))
    clipped = int(np.count_nonzero(np.abs(samples) >= 0.999))
    result: dict[str, float | int | bool] = {
        "duration_seconds": round(len(samples) / SAMPLE_RATE, 3),
        "active_seconds": round(span, 3),
        "lead_silence_seconds": round(lead, 3),
        "trail_silence_seconds": round(trail, 3),
        "adjusted_wpm": round(words * 60 / effective_span, 1),
        "clipped_samples": clipped,
        "abrupt_sample_jumps": int(np.count_nonzero(diffs > 0.45)),
        "max_sample": round(float(np.max(np.abs(samples))), 5),
        "passed_signal_checks": clipped == 0 and not np.any(diffs > 0.45),
    }
    result.update(loudness(path))
    return result


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("master", type=Path)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--report", type=Path)
    args = parser.parse_args()

    if not FFMPEG.exists() or not FFPROBE.exists():
        raise RuntimeError("Required FFmpeg tools are not available")

    manifest = json.loads(args.manifest.read_text())
    clips = manifest["clips"]["en"]
    master_script = args.manifest.parents[5] / "narration-production" / "space-explorer-master-en.txt"
    script_lines = [line for line in master_script.read_text().splitlines() if line.strip()]
    if len(script_lines) != len(clips):
        raise RuntimeError(f"Expected {len(clips)} master-script lines, found {len(script_lines)}")

    think_pause_ids = {
        clip_id for clip_id, line in zip(clips, script_lines) if "<#1.5#>" in line
    }
    ranges = split_ranges(args.master, len(clips))
    staging = args.output.with_name(args.output.name + ".staging")
    if staging.exists():
        shutil.rmtree(staging)
    staging.mkdir(parents=True)

    report: dict[str, object] = {
        "source": str(args.master),
        "target_wpm": TARGET_WPM,
        "tempo_limits": [MIN_TEMPO, MAX_TEMPO],
        "mastering": {
            "integrated_lufs": -18,
            "true_peak_dbtp": -2,
            "codec": "AAC-LC mono 48 kHz 128 kbps",
            "click_repair": "FFmpeg adeclick",
            "speech_low_pass_hz": 9500,
            "edge_fade_ms": 40,
        },
        "clips": {},
    }

    for index, ((clip_id, item), (start, end)) in enumerate(zip(clips.items(), ranges), start=1):
        filename = Path(item["src"].split("?", 1)[0]).name
        raw_path = staging / f".{clip_id}.wav"
        output_path = staging / filename
        run([
            str(FFMPEG), "-v", "error", "-ss", f"{start:.6f}", "-t", f"{end-start:.6f}",
            "-i", str(args.master), "-ac", "1", "-ar", str(SAMPLE_RATE), "-c:a", "pcm_s24le",
            "-y", str(raw_path),
        ])

        raw_samples = decode(raw_path)
        raw_lead, raw_trail, raw_span = active_span(raw_samples)
        words = len(re.findall(r"\b[\w’'-]+\b", item["transcript"], flags=re.UNICODE))
        think_pause = clip_id in think_pause_ids
        effective_span = max(
            0.1, raw_span - (THINK_PAUSE_EXTRA_SECONDS if think_pause else 0.0)
        )
        original_wpm = words * 60 / effective_span
        tempo = min(MAX_TEMPO, max(MIN_TEMPO, TARGET_WPM / original_wpm))
        processed_duration = duration(raw_path) / tempo
        fade_out_start = max(0.0, processed_duration - 0.04)
        pre_master = (
            f"adeclick,lowpass=f=9500:p=2,atempo={tempo:.6f},"
            f"afade=t=in:st=0:d=0.04,afade=t=out:st={fade_out_start:.6f}:d=0.04"
        )
        measure = subprocess.run(
            [
                str(FFMPEG), "-hide_banner", "-i", str(raw_path), "-af",
                f"{pre_master},loudnorm=I=-18:TP=-2:LRA=7:print_format=json",
                "-f", "null", "-",
            ],
            check=True,
            text=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
        stats = parse_loudnorm(measure.stderr)
        loudnorm = (
            "loudnorm=I=-18:TP=-2:LRA=7:"
            f"measured_I={stats['input_i']}:measured_LRA={stats['input_lra']}:"
            f"measured_TP={stats['input_tp']}:measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}:linear=true:print_format=summary"
        )
        run([
            str(FFMPEG), "-v", "error", "-i", str(raw_path), "-af",
            f"{pre_master},{loudnorm},alimiter=limit=0.7943:attack=5:release=50:level=false,aresample={SAMPLE_RATE}",
            "-ac", "1", "-ar", str(SAMPLE_RATE), "-c:a", "aac", "-profile:a", "aac_low",
            "-b:a", "128k", "-movflags", "+faststart", "-y", str(output_path),
        ])
        raw_path.unlink()

        clip_report = {
            "index": index,
            "filename": filename,
            "words": words,
            "has_think_pause": think_pause,
            "source_range_seconds": [round(start, 3), round(end, 3)],
            "source_lead_silence_seconds": round(raw_lead, 3),
            "source_trail_silence_seconds": round(raw_trail, 3),
            "source_adjusted_wpm": round(original_wpm, 1),
            "tempo_factor": round(tempo, 4),
            "audit": audit(output_path, words, think_pause),
        }
        report["clips"][clip_id] = clip_report
        print(
            f"[{index:02d}/{len(clips)}] {clip_id}: {original_wpm:.1f} -> "
            f"{clip_report['audit']['adjusted_wpm']:.1f} WPM, "
            f"{clip_report['audit']['integrated_lufs']:.2f} LUFS, "
            f"{clip_report['audit']['true_peak_dbtp']:.2f} dBTP",
            flush=True,
        )

    audits = [item["audit"] for item in report["clips"].values()]
    report["summary"] = {
        "clip_count": len(audits),
        "adjusted_wpm_min": min(item["adjusted_wpm"] for item in audits),
        "adjusted_wpm_median": round(float(np.median([item["adjusted_wpm"] for item in audits])), 1),
        "adjusted_wpm_max": max(item["adjusted_wpm"] for item in audits),
        "adjusted_wpm_sd": round(float(np.std([item["adjusted_wpm"] for item in audits])), 2),
        "integrated_lufs_min": min(item["integrated_lufs"] for item in audits),
        "integrated_lufs_max": max(item["integrated_lufs"] for item in audits),
        "true_peak_dbtp_max": max(item["true_peak_dbtp"] for item in audits),
        "clipped_samples": sum(item["clipped_samples"] for item in audits),
        "abrupt_sample_jumps": sum(item["abrupt_sample_jumps"] for item in audits),
        "all_signal_checks_passed": all(item["passed_signal_checks"] for item in audits),
    }

    if args.output.exists():
        shutil.rmtree(args.output)
    staging.rename(args.output)
    report_path = args.report or args.output.parent / "audio-qa-report.json"
    report_path.write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(report["summary"], indent=2), flush=True)


if __name__ == "__main__":
    main()
