# Advanced modes

```mermaid
flowchart TB
  M{Character mode}
  M --> R[Ramp: brightness picks a character]
  M --> B[Braille: 2 by 4 dots in each cell]
  M --> S[Shape: best matching glyph for the cell]
  C[Cut out subject] --> K[Mask removes the background]
```

Ramp mode is the default.
Brightness picks a character from the ramp.

Braille mode:
Each cell holds 2 by 4 dots.
The app reads 8 points from the large copy of the image.
A dot is on where the point is brighter than the threshold.
The 8 dots give one braille character.
This gives about eight times more detail than one character per cell.

Shape mode:
The app draws every ramp character as a small 4 by 4 picture.
It compares each cell of the image to these pictures.
The closest picture wins.
Letters and lines in the cover become sharper.
The match uses the still image only.
Sway does not change the chosen shape.

Cut out subject:
A small AI model finds the main subject of the cover.
It runs in your browser and does not send the cover anywhere.
The first use downloads about 45 MB from the Hugging Face hub.
The browser keeps the model for later.
The model is RMBG-1.4.
Its license allows non-commercial use only.
You can change the model name in src/image/segment.worker.ts.
