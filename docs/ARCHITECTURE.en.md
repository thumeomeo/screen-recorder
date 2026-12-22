# Code structure

[Tiếng Việt](ARCHITECTURE.md) · **English**

Electron 40 with plain HTML/CSS/JS. No framework, no build step.

| File | Role |
|---|---|
| `app/main.js` | Main process: window, file writing, ffmpeg, hotkeys, recovery of unfinished recordings |
| `app/preload.js` | IPC bridge (`window.api`) |
| `app/ui/index.html` | The three UI blocks: control panel, Dynamic Island, notification |
| `app/ui/renderer.js` | State, recording and audio mixing |
| `app/ui/glass.js` | Glass effect: captures the screen behind the window, blurs it and refracts the edges |
| `app/ui/style.css` | Colour, motion, layout |
| `app/icon-maker.js` | Draws the icons on a canvas and writes `app/orb.ico` |
| `scripts/create-shortcut.ps1` | Creates the shortcut with the icon |

## States

`body[data-state]`: `panel` → `count` → `rec` → `saving` → `saved` or `error`. `hidden` means minimized to the taskbar.

## Life of a recording

1. `getDisplayMedia` provides video and system audio (`audio: 'loopback'`).
2. WebAudio mixes system audio with the microphone (when on), so the microphone can be toggled mid-recording.
3. `MediaRecorder` delivers a WebM chunk every second, written to `Recordings/.partial`.
4. On stop, ffmpeg packages it as MP4 (H.264 is kept, audio is encoded to AAC).
5. If the app was killed, the files in `.partial` are converted on the next launch.

## Notes for changes

- `setContentProtection(true)` keeps the UI out of videos, and also hides the app from screen capture tools. To capture the UI, use DevTools (`--remote-debugging-port`).
- ffmpeg: `bin/ffmpeg.exe` if present, otherwise the `ffmpeg-static` package.
- Everything the app writes goes to `data/` and `Recordings/`, both ignored by git.
