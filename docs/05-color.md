# Color

```mermaid
flowchart LR
  S[Cell color from image] --> M{Color mode}
  M --> A[Sampled: keep color]
  M --> B[Palette: nearest of N colors]
  M --> C[Gradient: color from brightness]
  M --> D[Mono: one color]
  M --> E[Hybrid: hue kept, density sets opacity]
```

Sampled mode keeps the color of each cell.
Palette mode finds N main colors with k-means.
Each cell then takes the nearest main color.
Gradient mode maps brightness to a color scale.
The presets are neon, fire, ice and terminal.
Mono mode uses one color for all cells.
Brightness sets the opacity.
Hybrid mode keeps the hue and lets density set opacity.

Tone settings change the image before the grid step.
They are brightness, contrast, gamma and saturation.
Local contrast helps flat photos.

Background:
The cutoff makes dark cells blank.
The key option removes cells close to the border color.
The canvas color can be a color you pick.
It can also be a dark tint of the border color.
