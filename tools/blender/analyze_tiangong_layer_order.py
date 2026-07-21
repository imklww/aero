import itertools
from pathlib import Path

import numpy as np
from PIL import Image


ASSET_DIR = Path(
    "/Users/komac./Documents/Codex/blender/tiangong-assembly/assets"
)
PARTS = ("tianhe", "wentian", "mengtian", "tianzhou", "shenzhou")
LEGACY_ORDER = ("wentian", "mengtian", "tianhe", "tianzhou", "shenzhou")
CURRENT_ORDER = ("tianzhou", "tianhe", "mengtian", "wentian", "shenzhou")


def rgba(path):
    return np.asarray(Image.open(path).convert("RGBA"), dtype=np.float32) / 255.0


layers = {part: rgba(ASSET_DIR / "layers" / f"{part}.webp") for part in PARTS}
target = rgba(ASSET_DIR / "tiangong-complete.webp")

# Only overlapping pixels can reveal which object belongs in front. Limiting
# the comparison to that mask also avoids letting the large transparent canvas
# dominate the score.
coverage = sum(layer[..., 3] > 0.05 for layer in layers.values())
overlap = coverage >= 2
target_pixels = target[overlap]
layer_pixels = {part: layer[overlap] for part, layer in layers.items()}


def composite(order):
    out_rgb_premultiplied = np.zeros((target_pixels.shape[0], 3), dtype=np.float32)
    out_alpha = np.zeros(target_pixels.shape[0], dtype=np.float32)
    for part in order:
        source = layer_pixels[part]
        source_alpha = source[:, 3]
        out_rgb_premultiplied = (
            source[:, :3] * source_alpha[:, None]
            + out_rgb_premultiplied * (1.0 - source_alpha[:, None])
        )
        out_alpha = source_alpha + out_alpha * (1.0 - source_alpha)
    out_rgb = out_rgb_premultiplied / np.maximum(out_alpha[:, None], 1e-6)
    return out_rgb, out_alpha


def score(order):
    rgb, alpha = composite(order)
    target_weight = np.maximum(target_pixels[:, 3], alpha)
    error = np.abs(rgb - target_pixels[:, :3]).mean(axis=1)
    return float(np.average(error, weights=np.maximum(target_weight, 1e-4)))


ranked = sorted((score(order), order) for order in itertools.permutations(PARTS))
print("AERO_OVERLAP_PIXELS", int(overlap.sum()))
print("AERO_LEGACY", round(score(LEGACY_ORDER), 8), " -> ".join(LEGACY_ORDER))
print("AERO_CURRENT", round(score(CURRENT_ORDER), 8), " -> ".join(CURRENT_ORDER))
for rank, (error, order) in enumerate(ranked[:12], start=1):
    print("AERO_ORDER", rank, round(error, 8), " -> ".join(order))
