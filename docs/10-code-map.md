# Code map

```mermaid
flowchart TB
  main[main.ts: wires everything]
  ui[ui: panel, search, transport, presets, json]
  view[view: compositor, viewer]
  exp[export: frames, png, gif, mp4]
  render[render: atlas, canvas, glow]
  engine[engine: frame engine, types]
  motion[motion: noise, flow, warp, sweep, shimmer, easing]
  chars[chars: ramps, edges, dither, braille, shape]
  color[color: gradient, palette, hue]
  image[image: load, search, sample, tone, source, cutout]
  settings[settings.ts]

  main --> ui
  main --> view
  main --> exp
  main --> render
  main --> engine
  main --> image
  ui --> exp
  exp --> render
  exp --> view
  exp --> engine
  render --> engine
  engine --> motion
  engine --> chars
  engine --> color
  engine --> image
  chars --> image
```

The engine never imports the user interface.
Data flows in one direction.
The image step makes a source image.
The engine turns the source image into a frame buffer.
The frame buffer holds one glyph, one color and one opacity for each cell.
The renderer draws the frame buffer on a canvas.
The viewer shows the canvas.
Export uses the same engine, renderer and compositor.

Every setting lives in one typed object in settings.ts.
The panel, the presets and the JSON files all use this object.

Tests sit next to the code they check.
They cover the pure parts: tone, ramps, edges, dithering, palettes, noise, easing and the loop.
