# Motion

```mermaid
flowchart LR
  T[Loop angle theta] --> N[Noise fields]
  N --> W[Sway: move the sample point]
  W --> B[Brightness]
  N --> F[Flow: add to brightness]
  F --> B
  B --> S[Easing and hysteresis]
  S --> P[Ramp position]
  SW[Sweep band] --> P
  N --> SH[Shimmer: pick inside bucket]
  SH --> P
  P --> C[Character]
```

Time is an angle called theta.
One full loop is a turn from 0 to 360 degrees.
All effects read theta, so the end of the loop equals the start.

Noise:
Noise is a smooth random field.
The app walks through it on a circle, so it returns to its start.
Neighbor cells get similar values, so changes move as soft waves.

Effects:
Flow adds noise to brightness.
The character changes when brightness crosses a ramp step.
Warp bends the noise coordinates for a smoke look.
Sway moves the point where the image is read.
The shapes in the image then drift like they are under water.
Sweep adds a band of changing characters.
The band moves in a line or in a ring.
Shimmer changes the character inside a density bucket.
Brightness does not change.
Hue drift turns the color slowly.
Sparkle dims bright cells a little.

Smoothing:
Each cell moves toward its target brightness in small steps.
Hysteresis keeps a character until brightness moves clearly past the edge.
This stops flicker at step borders.

Presets:
A preset sets many values at once.
The presets are underwater, pulse, scanline, smoke and static.
Randomize picks a preset and changes the look at random.
