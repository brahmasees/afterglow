# ascii

Turn an album cover into colored, glowing, slowly moving ASCII art. Runs in the browser. Exports PNG, GIF and MP4 loops.

![wipe between the cover and the ascii art](docs/assets/ascii.gif)

The sample cover below is an original image made for this repo.

| Cover | ASCII art |
|---|---|
| ![cover](docs/assets/sample-cover.jpg) | ![ascii](docs/assets/ascii.png) |

## Run it

```sh
npm install
npm run dev
```

Open the address that Vite prints. Search for an album, press the file button, or drop an image on the page.

## What it does

- Loads a cover from an iTunes search, a file, or a drop.
- Builds a grid of characters. Each character takes its color from the image.
- Character modes: brightness ramp, edge lines, dithering, braille, and shape matching.
- Color modes: sampled, palette, gradient, mono, hybrid.
- Background tools: cutoff, color key, invert on a light canvas, and an AI subject cutout.
- Motion: flowing noise, sway, sweep, shimmer, easing, hue drift. All loops are seamless.
- Glow with a brightness threshold, drawn from a glyph atlas on Canvas 2D.
- Viewer modes: full, side by side, and a draggable wipe.
- Export PNG, GIF and MP4. The wipe can sweep over the loop.
- Presets, randomize, and save or load settings as JSON.

| Key | Action |
|---|---|
| space | play or pause |
| 1, 2, 3 | full, side, wipe |
| s | show or hide the sidebar |

## Notes

- The subject cutout uses [RMBG-1.4](https://huggingface.co/briaai/RMBG-1.4). It downloads about 45 MB on first use, runs in your browser, and its license allows non-commercial use only. Change the model name in `src/image/segment.worker.ts` if you need another.
- MP4 export needs a browser with H.264 encoding in WebCodecs, such as Chrome.
- Album covers belong to their owners. This repo does not include any.

## Develop

```sh
npm run typecheck
npm test
npm run build
```

The docs are in [docs/](docs/README.md). They explain each part of the app in plain words.
