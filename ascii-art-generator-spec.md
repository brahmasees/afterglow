# Animated ASCII Art Generator — Spec

## 1. What I want

A browser app that takes an image (mainly **album covers**) and turns it into **flowing, animated, colored ASCII art**. The look I'm after:

- The image is rebuilt from text characters, each one colored from the original image.
- Bright or important areas use dense characters (`@ M W & #`), softer areas use lighter ones (`% o x + : .`), and empty areas stay blank.
- Characters have a soft **glow**, like they're lit from behind.
- The whole thing **moves smoothly**: slow waves and ripples drift across the image, and the characters keep changing as the waves pass. It should feel organic, like something underwater. It should **not** look like random flicker or TV static.
- The output should work as a revamped version of the album cover: as a still image, a looping animation (GIF / MP4 / WebM), or live on a web page.

Faces are **not** a target. Album covers vary a lot (dark covers, bright covers, flat graphic colors, photos, typography), so the app needs settings to handle all of them.

## 2. Pipeline overview

```
Load image
  → Preprocess (resize to grid, contrast, saturation, optional background removal)
  → Per frame:
       sample source with wave distortion (motion)
       + add flowing noise to brightness (motion)
       → pick character (ramp / edges / dithering)
       → pick color (sampled / palette / gradient map)
       → ease toward previous frame (smoothing)
  → Render to canvas (glyph atlas + glow)
  → Export (PNG / GIF / MP4 / WebM / .txt / .html)
```

Every technique below should be a **toggle or a setting**, so I can mix and match and compare.

---

## 3. Preprocessing

### 3.1 Grid size
- Setting: number of **columns** (range about 60–300, default 140).
- Monospace characters are about twice as tall as they are wide (width/height ≈ 0.55–0.6). Compute rows from that ratio so the output keeps the original's proportions: `rows = round(cols * (imgH / imgW) * charAspect)`.
- Album covers are square, so the output should come out square.
- Downsample the image to `cols × rows` with an offscreen canvas and area averaging (so it doesn't alias), then read it with `getImageData`. Keep a **higher-resolution copy** (for example 4× the grid) for the wave-distortion sampling in §6.2, so the motion stays smooth and doesn't jump from cell to cell.

### 3.2 Tone adjustments
- **Brightness / contrast / gamma** sliders, applied before mapping to characters.
- **Local contrast (CLAHE-like)**, optional. Helps photo covers with low contrast. A simple version (block histogram equalization with blending) is fine.
- **Saturation boost** slider, for vivid colors.

### 3.3 Background handling
Album covers often don't have a clean black background like the jellyfish reference.
- **Brightness cutoff:** cells below threshold `T` render blank. This is the main tool.
- **Soft cutoff:** don't do a hard on/off. Multiply brightness by `smoothstep(T - w, T + w, b)` so edges fade out through sparse characters (`. : +`) instead of a jagged edge.
- **Background-key mode:** sample the cover's dominant or border color and treat pixels close to it (in color distance) as background. Needed for covers with flat colored backgrounds.
- **Invert mode:** for bright or white covers, make dark pixels dense and bright pixels empty, and optionally render on a light canvas.
- **Optional, later:** a segmentation model (rembg / U²-Net, run beforehand) to cut out the main subject. Not needed for v1.

---

## 4. Choosing characters (which letters)

Implement these as selectable **modes**; some combine (see the notes).

### 4.1 Brightness ramp (core)
- Map each cell's brightness (0–1) to an index in a character ramp ordered from empty to dense.
- Ship several **preset ramps**, plus a custom-ramp text box:
  - Classic: ` .:-=+*#%@`
  - Long: `` .'`^",:;Il!i><~+_-?][}{1)(|\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$``
  - Reference look: ` .:+xo%#&WM@` (closest to the jellyfish example)
  - Blocks: ` ░▒▓█`
  - Dots/Braille: Braille patterns (2×4 sub-pixels per character; see 4.5)
  - Custom / thematic (for example letters of the artist or album name)
- **Auto-sort a custom ramp by ink coverage:** draw each character offscreen, count its filled pixels, and sort. That way any character set works correctly.

### 4.2 Character variety within a density level
- Group characters into **density buckets** (for example `%` and `#` together, `o` and `x` together).
- Inside a bucket, which character appears can be driven by a smooth noise field (§6). That makes the texture shimmer and change **without changing the overall brightness**.

### 4.3 Edge-aware characters
- Run a Sobel filter on the grid's brightness to get edge strength and direction.
- Where edge strength is above a threshold, use a direction character instead of the ramp character: `-` (horizontal), `|` (vertical), `/`, `\`, with `_` for bottom edges if useful.
- A slider controls the threshold and how strongly edges win over shading.
- Helps a lot for **typography, logos and graphic covers**.

### 4.4 Dithering
- Optional **Floyd–Steinberg** (or Atkinson) error diffusion on the brightness quantized to ramp levels.
- Makes gradients (skies, glows) smoother when the ramp is short.
- Note: dithering combined with animation can cause flicker. Apply it to the **pre-noise base image only**, or make it a separate "static" mode.

### 4.5 Shape matching (advanced, optional)
- Draw every character in the set at cell size and compare each image tile (at sub-cell resolution) to each character's shape with MSE or SSIM. Pick the best match.
- Gives sharper detail than brightness alone. Slower, so precompute it for the base image, then apply motion on top.
- Braille mode is a simpler version of the same idea: threshold the 2×4 sub-pixels per cell to pick the pattern directly.

---

## 5. Color

### 5.1 Color modes (choose one)
1. **Sampled:** each character takes its cell's color from the source (with saturation and brightness boost). This is the default and matches the reference.
2. **Palette quantized:** reduce the cover to N colors (k-means or median cut, N = 2–16) and snap each cell to the nearest. Gives a cleaner, poster-like look.
3. **Gradient map:** map brightness to a user-defined gradient (duotone / tritone). Presets: neon (purple → cyan), fire (red → orange → yellow), ice, mono green terminal. Good for restyling a cover completely.
4. **Monochrome:** one color for all characters, with brightness setting opacity.
5. **Hybrid:** sampled hue, but brightness or opacity follows the density level.

### 5.2 Glow
- Draw a blurred copy of the text behind the sharp text (canvas `shadowBlur` / `shadowColor`, or a blurred offscreen layer composited with `lighter` blending).
- Settings: glow radius, glow strength, and **glow only above a brightness threshold** (so only the bright areas bloom, as in the reference).
- **Don't** compute `shadowBlur` per character per frame; it's far too slow. Render the frame to an offscreen canvas, blur that layer once (CSS `filter: blur()` on a canvas or a WebGL blur pass), and composite it.

### 5.3 Background color
- Canvas background picker (default near-black `#05060a`). Option to use a very dark tint of the cover's dominant color.

---

## 6. Motion (the important part)

Goal: **smooth, connected, flowing** motion. Neighboring cells change together as soft waves move across the grid. Every effect must be **spatially smooth** (low-frequency noise or sine waves, never per-cell random values) and **change slowly over time**.

Use a simplex / Perlin noise implementation (the `simplex-noise` npm package is fine). Time `t` is in seconds.

### 6.1 Flowing noise on brightness (main effect)
```
b' = b + amp * noise3D(x * scale, y * scale, t * speed)
```
- `scale` around 0.02–0.08 (low = big soft blobs), `speed` around 0.1–0.5, `amp` around 0.05–0.25.
- As `b'` crosses ramp boundaries, characters change in soft waves.
- Add a second octave (higher scale, lower amp) for richness.
- Optional **domain-warped noise** (noise inside noise) for more fluid, smoke-like motion.

### 6.2 Wavy sampling (domain warp / sway)
Sample the high-res source at offset coordinates instead of the cell center:
```
sx = x + ax * sin(y * fy + t * sy) + bx * noise(x*s, y*s, t*k)
sy = y + ay * cos(x * fx + t * sx) + by * noise(x*s+100, y*s, t*k)
```
- Makes the image itself **sway** like it's underwater. Shape outlines move under the grid, so edge characters change naturally.
- Amplitude in cells (0–3). Keep it small; big values look broken.
- Uses the high-res copy from §3.1 so motion is sub-cell smooth.

### 6.3 Traveling character offset (scan / sweep)
```
offset = round(A * sin(x * kx + y * ky - t * w))
index  = clamp(rampIndex + offset)
```
- A visible band of changing characters sweeps across the image. Settings for direction (angle), width, speed and strength.
- Variant: **radial pulse** from the center (`dist(x, y, center) - t * w`). Looks good on album covers.

### 6.4 Character shimmer within buckets
- Use a separate smooth noise field (§4.2) to choose which character in the same density bucket is shown. The texture "breathes" without changing brightness.

### 6.5 Temporal smoothing
- Each cell keeps a current brightness and eases toward the target: `cur += (target - cur) * k` (k ≈ 0.05–0.3).
- Optional **hysteresis**: only switch characters when the value crosses a level boundary by a small margin. Prevents characters flipping back and forth at boundaries.

### 6.6 Color and glow motion (subtle)
- **Hue drift:** shift hue slightly with a slow noise field (±5–20°).
- **Glow pulse:** glow strength varies over time on a slow sine (breathing).
- **Brightness shimmer:** tiny opacity changes from noise, for sparkle in bright areas.

### 6.7 Seamless loops (for export)
Album-cover animations should loop perfectly. Instead of linear time, move through noise on a circle:
```
theta = 2π * (frame / loopFrames)
n = noise4D(x*scale, y*scale, R*cos(theta), R*sin(theta))
```
and use `sin/cos(theta * integer)` for every sine-based effect. Then frame `loopFrames` matches frame 0 exactly. Setting: loop length (2–10 s).

### 6.8 Presets
Ship a few named presets combining the above, for example:
- **Underwater** (reference look): noise brightness + gentle sway + glow + sampled color.
- **Pulse**: radial sweep + glow pulse.
- **Scanline**: diagonal sweep + monochrome green.
- **Smoke**: domain-warped noise, strong sway, gradient map.
- **Static**: no motion, dithering on (for still prints).

---

## 7. Rendering

- **Canvas 2D first.** Use a **glyph atlas**: draw each character once per color bucket (or in white, then tint) on an offscreen canvas, and draw it with `drawImage` instead of `fillText` per cell. Much faster.
- Font: a monospace font (for example JetBrains Mono, IBM Plex Mono, or system monospace); font choice is a setting.
- Separate the **simulation** (per-cell values) from **drawing**. Store per-cell data in typed arrays (`Float32Array`) and avoid per-frame object allocation.
- Target: **60 fps at 140 columns** on a laptop, at least 30 fps at 250 columns.
- **WebGL path (stretch goal):** do everything in a fragment shader (sample texture → noise → ramp lookup in a glyph-atlas texture → color → bloom pass). Only if Canvas 2D can't keep up.

---

## 8. UI

- Drag-and-drop / file picker for the image; show the original next to the ASCII output.
- Settings panel grouped as **Grid · Characters · Color · Background · Motion · Glow · Export**, with live preview.
- Preset dropdown (§6.8), plus "randomize" and "reset".
- Play / pause, plus a time slider for scrubbing.
- Save and load settings as JSON.

## 9. Export

- **PNG** of the current frame, at chosen pixel size (for example 1080×1080, 3000×3000).
- **Looping video:** WebM via `MediaRecorder` / `canvas.captureStream()`. **GIF** via a library (for example gif.js). MP4 if feasible (for example ffmpeg.wasm, optional). Uses the seamless loop from §6.7.
- **Text:** plain `.txt` of the current frame (no color), and a standalone `.html` with colored `<span>`s.
- **Embeddable:** a standalone HTML file that plays the animation with the chosen settings baked in.

## 10. Tech stack & structure (suggested)

- Vite + TypeScript, no framework needed (or a light one for the settings panel, for example vanilla + Tweakpane / lil-gui).
- Suggested modules:
  ```
  src/
    image/      load, resize, tone, background key
    chars/      ramps, coverage sort, edges, dithering, shape match
    color/      sampled, palette (k-means), gradient maps
    motion/     noise fields, warp, sweep, smoothing, loop time
    render/     glyph atlas, glow compositor, canvas2d (webgl later)
    export/     png, webm, gif, txt, html
    ui/         settings panel, presets, persistence
  ```
- Each technique should be a pure function where possible (input grid → output grid), so it's easy to test and combine.

## 11. Milestones

1. **Static core:** load, grid, brightness ramp, sampled color, cutoff, canvas render. Check against a few covers.
2. **Characters & color modes:** ramps + coverage sort, edges, dithering, palette, gradient map, invert, background key.
3. **Motion:** noise brightness, sway, sweep, shimmer, smoothing, presets. Must look smooth, not flickery.
4. **Glow + performance:** glyph atlas, offscreen glow compositing, 60 fps target.
5. **Export:** PNG, seamless loop to WebM/GIF, txt/html.
6. **Stretch:** shape matching, Braille mode, WebGL renderer, segmentation-based subject cutout.

## 12. Acceptance criteria

- A dark, high-contrast cover with the **Underwater** preset looks close to the reference: colored characters, glowing bright areas, blank background, smooth drifting motion.
- Bright and flat-color covers become readable using **invert** or **background key**.
- Motion never looks like per-cell random flicker. With smoothing on, neighboring cells change together.
- Exported loops have no visible jump at the loop point.
- All settings update live and can be saved and loaded.
