# Export

```mermaid
flowchart LR
  A[Settings and cover] --> B[Warm-up: two loops, no drawing]
  B --> C[Frame loop: engine, draw, compose]
  C --> D{Format}
  D --> E[PNG: one frame]
  D --> F[GIF: gifenc]
  D --> G[MP4: WebCodecs and Mediabunny]
```

Open the export folder in the sidebar, or press the export button.
Choose a format, a size and a frame rate.
Choose a view: current, full, side or wipe sweep.
Press export and wait for the progress to reach 100 percent.
Press cancel to stop.
The file downloads when it is ready.

Loops:
The loop length comes from the motion folder.
The app runs two full loops without drawing.
This lets the easing settle.
Then it records one loop.
The last frame leads into the first frame without a jump.

Formats:
PNG saves one frame at the chosen width.
GIF uses 256 colors for each frame, so files are large.
MP4 needs a browser with H.264 support in WebCodecs.
If the browser cannot encode, the app shows a message.

Wipe sweep:
The white divider moves from the left edge to the right edge and back.
It does one trip in each loop.
