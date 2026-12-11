# Drawing and glow

```mermaid
flowchart TB
  A[Frame: glyph, color, opacity per cell] --> M[Mask layer: white glyphs from atlas]
  M --> G[Half-size copy of bright cells]
  G --> B[One blur]
  B --> L[Add to canvas]
  M --> C[Color the mask per cell]
  C --> D[Draw on canvas]
```

The glyph atlas is one picture with every character in white.
The app copies each character from the atlas to its cell.
This is much faster than drawing text for each cell.
The app then colors the white characters.
It uses one small image with one pixel for each cell.
The pixel color becomes the character color.

Glow:
Only cells brighter than the glow threshold take part.
The app copies them to a half-size layer.
It blurs this layer once.
Then it adds the blur on top of the canvas.
The light adds to the picture, so bright areas bloom.
The strength changes with a slow sine wave.
It does one full cycle for each loop.

Speed:
The app measures frames per second in the sidebar graph.
On the test machine, 140 columns run at 60 frames per second.
250 columns also run at 60 frames per second.
So the app does not need WebGL.
