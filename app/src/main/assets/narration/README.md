# Narration assets

This folder contains the app's optional recorded narration. English production
clips are available in `en/`; Traditional Chinese continues to use the device
`zh-HK` speech voice until a recorded Cantonese master is supplied.

The runtime mapping, titles, transcripts, and screen contexts are defined in
`../data/narration.json`. The main read-aloud control prefers a matching
recorded English clip and falls back to device speech when no recording exists.
Each manifest clip may set `replayable` to `false`; clips are replayable by
default. A non-replayable clip is consumed when playback starts and cannot
start again during the current app session. `APP-001` uses this policy, so the
welcome never repeats. First-entry guidance for other clips is also
session-limited, while the read-aloud control can replay clips that permit it.

The 47 English clips are pace-matched around 136 adjusted words per minute
without shifting pitch. They are mastered as mono AAC-LC at 48 kHz/128 kbps,
approximately -18 LUFS, with -2 dBTP headroom, click repair, a speech-safe
9.5 kHz low-pass, and 40 ms edge fades. The repeatable processing script and
per-clip signal audit are in `../../../../../narration-production/`.

Current naming examples:

- `en/APP-001-opening-invitation.m4a`
- `en/TG-002-tianhe-core.m4a`
- `en/ISS-003-central-core.m4a`
