# The big picture

```mermaid
flowchart LR
  A[Cover image] --> B[Grid sample]
  B --> C[Frame engine]
  C --> D[Canvas render]
  D --> E[Viewer]
  D --> F[Export]
```

The app turns a cover image into text art.
First, it shrinks the image to a grid of cells.
Each cell gets one character and one color.
The engine builds a new frame many times each second.
The renderer draws the frame on a canvas.
The viewer shows the canvas on the page.
Export saves frames as PNG, GIF or MP4.
