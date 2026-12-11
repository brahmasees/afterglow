# From image to grid

```mermaid
flowchart LR
  A[Image] --> B[Scale to 4x grid]
  B --> C[Tone: color, contrast, gamma]
  C --> D[Average each 4x4 block]
  D --> E[One color per cell]
  E --> F[Brightness]
  F --> G[Cut off dark cells]
  G --> H[Pick character from ramp]
```

The app first scales the image to four times the grid size.
This large copy keeps fine detail for motion later.
The tone step changes saturation, contrast, brightness and gamma.
Each block of 4 by 4 pixels becomes one cell.
The cell color is the average of the block.
Brightness comes from the cell color.
Dark cells below the cutoff stay blank.
A soft cutoff fades cells out instead of cutting them.
The ramp maps brightness to a character.
Rows follow from columns, image shape and the character aspect ratio.
