# Using the app

```mermaid
sequenceDiagram
  actor U as User
  participant S as Search box
  participant I as iTunes
  participant A as App
  U->>S: type artist or album
  S->>I: search request
  I-->>S: list of covers
  U->>S: click a cover
  S->>A: large cover image
  A-->>U: ascii art in the viewer
```

```mermaid
flowchart TB
  H[Header: search, file] --> V[Viewer]
  V --- P[Sidebar: settings folders]
  V --> F[Footer: play, view mode, export]
```

You can load a cover in three ways.
Type an artist or album in the search box and click a result.
Press the file button and choose an image.
Drop an image anywhere on the page.
The viewer has three modes: full, side and wipe.
In wipe mode, drag the white line to compare the cover and the art.
The sidebar has one folder for each group of settings.
Only one folder is open at a time.
Save json writes all settings to a file.
Load json reads them back.
Reset returns all settings to the defaults.

| Key | Action |
|---|---|
| space | play or pause |
| 1, 2, 3 | full, side, wipe |
| s | show or hide the sidebar |
