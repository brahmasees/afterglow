<div align="center">

# afterglow

**Turn any cover or photo into colored, glowing ASCII art that drifts like it is underwater.**

Runs fully in your browser. No server, no sign-up. Export seamless loops as GIF, MP4 or PNG.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6.svg)](tsconfig.json)
[![Vite](https://img.shields.io/badge/built%20with-Vite-646cff.svg)](https://vitejs.dev)
[![Canvas 2D](https://img.shields.io/badge/render-Canvas%202D-orange.svg)](docs/07-drawing-and-glow.md)
[![60 fps](https://img.shields.io/badge/60%20fps-at%20250%20columns-brightgreen.svg)](progress.md)

[**Live demo**](https://brahmasees.github.io/afterglow/) · [Docs](docs/README.md) · [Gallery](#gallery) · [Quick start](#quick-start)

<br>

<img src="docs/assets/hero.gif" alt="Wipe between a photo of a jellyfish and its afterglow ASCII version, with flow and sway turned on" width="600">

<sub>Drag the divider to compare. Flow and sway are on, so the characters move in soft waves.<br>Photo: see [credits](#credits).</sub>

</div>

<br>

## Why

Most ASCII converters give you a still, gray picture. afterglow keeps the **color** of every cell, adds a soft **glow** behind bright areas, and moves the whole picture with slow noise so it feels alive. It is made for album covers, and it works on any image.

## Features

| | |
|---|---|
| **Smooth, connected motion** | Flowing noise, domain warp, sway, sweeps and shimmer. Neighbor cells change together, so it never looks like TV static. |
| **Seamless loops** | All motion runs on a circle in time. The last frame leads into the first with no jump. |
| **Real color and glow** | Each character takes its color from the image. Bright areas bloom with one blur pass, not one per character. |
| **Many ways to pick characters** | Brightness ramps, edge lines, dithering, braille (2 by 4 dots), and shape matching against glyph bitmaps. |
| **Five color modes** | Sampled, palette (k-means), gradient (neon, fire, ice, terminal), mono and hybrid. |
| **Handles any cover** | Invert on a light canvas, background color key, soft cutoff, local contrast, and an in-browser subject cutout. |
| **Three views** | Full, side by side, or a draggable wipe. Switch with keys `1` `2` `3`. |
| **Export** | PNG, GIF and MP4. The wipe divider can sweep over the loop. |
| **Search built in** | Type an artist or album and pick a cover. Or drop any image on the page. |
| **Fast** | 60 fps at 140 columns and at 250 columns on Canvas 2D, using a glyph atlas. |
| **Presets and JSON** | Underwater, pulse, scanline, smoke and static. Save and load every setting. |

## Gallery

All six use the same photo. Only the settings change.

<div align="center">
<img src="docs/assets/gallery.jpg" alt="Six looks: underwater, smoke, dithered blocks, green scanline, shape matching, ice pulse" width="760">
</div>

| | | |
|---|---|---|
| **underwater**<br>sampled color, flow, sway | **smoke**<br>fire gradient, strong warp | **blocks**<br>dithered block ramp |
| **scanline**<br>mono green, diagonal sweep | **shape**<br>best matching glyph per cell | **pulse**<br>ice gradient, radial sweep |

## Quick start

You need Node 20 or newer and Chrome (or another Chromium browser) for MP4 export.

```sh
git clone https://github.com/brahmasees/afterglow.git
cd afterglow
npm install
npm run dev
```

Open the address Vite prints. Then:

1. Search for an album, press **file**, or drop an image on the page.
2. Pick a preset in the sidebar, or open a folder and move the sliders. Everything updates live.
3. Press **export** to save a PNG, GIF or MP4.

| Key | Action |
|---|---|
| `space` | play or pause |
| `1` `2` `3` | full, side by side, wipe |
| `s` | show or hide the sidebar |

## How it works

```mermaid
flowchart LR
  A[Image] --> B[Hi-res copy + grid]
  B --> C[Frame engine]
  T[Loop time] --> C
  C --> D[Glyph, color, opacity per cell]
  D --> E[Atlas renderer + glow]
  E --> F[Viewer]
  E --> G[PNG / GIF / MP4]
```

1. The image is scaled to four times the grid size. Each 4 by 4 block becomes one cell. The large copy stays around so motion can read between cells.
2. Every frame, the engine moves the sample point (sway), adds noise to brightness (flow), eases toward the target, and picks a character and a color for each cell.
3. The renderer copies white glyphs from an atlas, tints them from a one-pixel-per-cell image, and adds one blurred layer of the bright cells for the glow.
4. Export runs the same engine offline on a fixed clock. It first warms up for two loops, so the recorded loop closes cleanly.

The [docs](docs/README.md) explain each part in plain words, with a diagram on every page.

## Project layout

```
src/
  image/    load, search, sample, tone, local contrast, background, cutout
  chars/    ramps, coverage, buckets, edges, dither, braille, shape
  color/    gradient, palette, hue
  motion/   loop time, noise, flow, warp, sweep, shimmer, easing
  engine/   the per-frame pipeline (never imports the UI)
  render/   glyph atlas, canvas drawing, glow
  view/     compositor and viewer (full, side, wipe)
  export/   frame loop, png, gif, mp4
  ui/       panel, search, transport, presets, json
```

Run the checks:

```sh
npm run typecheck && npm test && npm run build
```

## Credits

- Reference photo: [Lion's mane jellyfish in Gullmarn fjord at Sämstad 3](https://commons.wikimedia.org/wiki/File:Lion%27s_mane_jellyfish_in_Gullmarn_fjord_at_S%C3%A4mstad_3.jpg) by [W.carter](https://commons.wikimedia.org/wiki/User:W.carter), released under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Cropped to a square.
- [Tweakpane](https://tweakpane.github.io/docs/) for the settings panel.
- [simplex-noise](https://github.com/jwagner/simplex-noise.js) for the noise fields.
- [gifenc](https://github.com/mattdesl/gifenc) for GIF encoding.
- [Mediabunny](https://mediabunny.dev) for MP4 muxing.
- [Transformers.js](https://huggingface.co/docs/transformers.js) and the [IS-Net](https://github.com/xuebinqin/DIS) model (Apache-2.0) for the optional subject cutout. The model downloads about 45 MB on first use and runs in your browser.
- Album search uses the public iTunes Search API. Album art belongs to its owners. This repo contains none.

## License

[MIT](LICENSE). Use it for anything.
