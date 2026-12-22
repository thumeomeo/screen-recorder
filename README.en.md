<p align="center"><img src="docs/images/icon.png" width="128" alt="Screen Recorder icon"></p>
<h1 align="center">Screen Recorder</h1>
<p align="center">A Windows screen recorder with system audio, optional microphone and a Liquid Glass style UI.</p>
<p align="center"><a href="README.md">Tiếng Việt</a> · <b>English</b> · <a href="docs/USAGE.en.md">User guide</a> · <a href="docs/DESIGN.en.md">Design</a> · <a href="docs/ARCHITECTURE.en.md">Code structure</a></p>

## Features

- Full-screen recording to **MP4 (H.264 + AAC)**, 30 or 60 fps, display picker.
- **System Audio**: captures what the computer is playing, no virtual audio driver needed.
- **Microphone**: a separate option, off by default, can be toggled while recording.
- 3-second countdown, pause, global hotkeys.
- **Dynamic Island** indicator while recording. The app's own UI is excluded from the video.
- Unfinished recordings (app killed, power loss) are recovered on the next launch.
- Recordings, settings and cache stay inside the app folder.

## Install and run

Requires Windows 10/11, [Node.js LTS](https://nodejs.org) and [Git](https://git-scm.com).

```powershell
git clone https://github.com/thumeomeo/screen-recorder.git
```

Open the `screen-recorder` folder and double-click **`Start.cmd`**.

The first run takes a few minutes while Electron and ffmpeg download (internet required). A **Screen Recorder** shortcut with the icon then appears in the folder. While the app is open, right-click its taskbar icon → **Pin to taskbar**.

**Update:** double-click `Update.cmd` (or run `git pull` and `npm install`).

## Screens

| Control panel | Microphone on | Countdown |
|---|---|---|
| ![Panel](docs/images/panel.png) | ![Microphone on](docs/images/panel-mic.png) | ![Countdown](docs/images/countdown.png) |

| Recording | Hover | Paused |
|---|---|---|
| ![Island](docs/images/island-compact.png) | ![Island expanded](docs/images/island-expanded.png) | ![Paused](docs/images/island-paused.png) |

**Saved**

![Saved](docs/images/saved.png)

## Hotkeys

| Keys | Action |
|---|---|
| `Ctrl+Shift+R` | Start / stop |
| `Ctrl+Shift+P` | Pause / resume |
| `Ctrl+Shift+M` | Microphone on / off |
| `Esc` | Hide the control panel |

## Icon

The app uses option 4. The others are kept for reference, all drawn in code in [app/icon-maker.js](app/icon-maker.js).

![Icon options](docs/images/icon-options.png)

## Current limitations

- Windows only.
- Full screen only, no window or region capture yet.
- Not yet tested with multiple monitors.
- Recording system audio and the microphone with speakers on causes echo: use headphones.

Found a bug or want a feature? Open an [Issue](https://github.com/thumeomeo/screen-recorder/issues). To change the code, see [CONTRIBUTING.en.md](CONTRIBUTING.en.md).

## License

[MIT](LICENSE). Third-party components: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

This is a personal project, not affiliated with or endorsed by Apple Inc. Apple, iOS and Dynamic Island are trademarks of Apple Inc.
