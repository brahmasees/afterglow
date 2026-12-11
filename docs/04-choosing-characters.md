# Choosing characters

```mermaid
flowchart TB
  B[Cell brightness] --> D{Dither on?}
  D -- yes --> F[Add dither offset]
  D -- no --> R
  F --> R[Ramp index]
  R --> E{Strong edge?}
  E -- yes --> C1["Edge character: | - / \\"]
  E -- no --> C2[Ramp character]
```

A ramp is a list of characters from empty to dense.
Brightness picks a place in the ramp.
Presets give ready ramps.
A custom ramp sorts itself by ink coverage.
Ink coverage is the share of the cell that the character fills.
Invert makes dark cells dense and bright cells empty.
Use invert with the light canvas for bright covers.

Edges:
The Sobel filter finds where brightness changes fast.
At a strong edge, the app uses a line character.
The line follows the edge direction.
The threshold sets how strong an edge must be.

Dithering:
Dithering spreads rounding error to nearby cells.
It makes smooth gradients look better with a short ramp.
The app dithers the still image only.
This keeps the animation free of flicker.
