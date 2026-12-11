# Progress

Current step: 8 (release prep, waiting for your go on 8.2)

## Step 0
- [x] 0.1 repo and scaffold
- [x] 0.2 tooling
- [x] 0.3 progress.md
- [x] 0.4 docs skeleton

## Step 1
- [x] 1.1 settings
- [x] 1.2 load
- [x] 1.3 sample
- [x] 1.4 tone
- [x] 1.5 ramps
- [x] 1.6 background cutoff
- [x] 1.7 engine v1 (sampled color is inline in the frame engine, no separate file)
- [x] 1.8 canvas2d + drop page
- [x] 1.9 docs

## Step 2
- [x] 2.0 theme and shell
- [x] 2.1 search client
- [x] 2.2 search box
- [x] 2.3 panel (grows with each step)
- [x] 2.4 compositor and viewer
- [x] 2.5 save and load json
- [x] 2.6 docs

## Step 3
- [x] 3.1 coverage sort
- [x] 3.2 buckets (function and tests; used by shimmer in step 4)
- [x] 3.3 edges
- [x] 3.4 dither
- [x] 3.5 invert and light canvas
- [x] 3.6 background key
- [x] 3.7 gradient
- [x] 3.8 palette
- [x] 3.9 mono and hybrid
- [x] 3.10 clahe
- [x] 3.11 canvas color and tint
- [x] 3.12 docs

## Step 4
- [x] 4.1 loop time and noise
- [x] 4.2 flow
- [x] 4.3 warp
- [x] 4.4 sweep
- [x] 4.5 shimmer
- [x] 4.6 smoothing
- [x] 4.7 hue drift and sparkle
- [x] 4.8 transport
- [x] 4.9 presets
- [x] 4.10 docs

## Step 5
- [x] 5.1 glyph atlas
- [x] 5.2 glow layer
- [x] 5.3 glow pulse
- [x] 5.4 fps graph, profiling, gate (below)
- [x] 5.5 docs

Gate readings (Chrome, macOS, all motion effects on: radial sweep, shimmer, hue drift, glow):

| Columns | FPS | Engine ms | Draw ms | Target | Result |
|---|---|---|---|---|---|
| 140 | 60 | 3.5 | 1.9 | 60 | pass |
| 250 | 60 | 9.3 | 5.3 | 30 | pass |

Both pass on Canvas2D, so step 7.4 (WebGL) is skipped.

## Step 6
- [x] 6.1 frames
- [x] 6.2 png
- [x] 6.3 gif
- [x] 6.4 mp4
- [x] 6.5 wipe in export
- [x] 6.6 export panel
- [x] 6.7 docs

Checked: mp4 is H.264, 60 frames for a 2 s loop. The PSNR from the last frame to the first (23.0 dB) is in the range of normal neighbor frames (22 to 24 dB).

## Step 7
- [x] 7.1 braille
- [x] 7.2 shape matching
- [x] 7.3 subject cutout (in a worker; first used RMBG-1.4, switched to the Apache-2.0 IS-Net so there is no license limit)
- [x] 7.4 skipped, the step 5.4 gate passed
- [x] 7.5 docs

## Step 8
- [x] 8.1 readme with renders made by the app
- [ ] 8.2 pages workflow and public repo, waiting for your go
- [x] 8.3 code map and a check of the docs text (no sentence over 25 words, no dashes)
