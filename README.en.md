# Screen Recorder

A Windows screen recorder with system audio, optional microphone and a Liquid Glass style UI. [Tiếng Việt](README.md)

![Panel](docs/images/panel.png)

## Features

- Full-screen recording to **MP4 (H.264 + AAC)**, 30 or 60 fps, display picker.
- **System audio** through WASAPI loopback, no virtual audio driver needed.
- **Microphone** as a separate option, off by default, can be toggled while recording.
- 3-second countdown, pause, global hotkeys, Dynamic Island style recording indicator.
- The app's own UI is excluded from the video.
- Unfinished recordings are recovered on the next launch.
- Recordings, settings and cache stay inside the app folder.

## Install and run

Requires Windows 10/11, [Node.js LTS](https://nodejs.org) and [Git](https://git-scm.com).

```powershell
git clone https://github.com/thumeomeo/screen-recorder.git
```

Open the folder and double-click **`Start.cmd`**. The first run downloads Electron and ffmpeg, which takes a few minutes. To update, run `Update.cmd`.

## Hotkeys

`Ctrl+Shift+R` start/stop · `Ctrl+Shift+P` pause/resume · `Ctrl+Shift+M` microphone · `Esc` hide panel

## Limitations

Windows only. Full screen only. Not yet tested with multiple monitors. Use headphones when recording system audio and microphone together.

## License

[MIT](LICENSE), see [third-party notices](THIRD-PARTY-NOTICES.md). Not affiliated with or endorsed by Apple Inc.
