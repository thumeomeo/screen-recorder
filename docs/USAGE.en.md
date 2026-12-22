# User guide

[Tiếng Việt](HUONG-DAN.md) · **English**

## Open the app
Double-click **Screen Recorder** (the shortcut in the app folder), or `Start.cmd` if it is not installed yet. The app lives on the taskbar.

**Pin to taskbar (once):** while the app is open, right-click its taskbar icon → **Pin to taskbar**.

## Use
- Click the taskbar icon to open the control panel. Click outside it, press **X** or Esc to put it away.
- **Screen Record**: record the whole screen (click again during the countdown to cancel).
- **System Audio**: capture what the computer is playing. **Microphone**: also capture outside sound, off by default.
- Round buttons: 30/60 fps, 3-second countdown, open the recordings folder, hide the panel.
- While recording: a black pill at the top edge. Hover it to get the microphone, pause and stop buttons.
- After recording: click the notification to play the video.
- Quit completely: right-click the taskbar icon → Close window.

| Hotkey | Action |
|---|---|
| Ctrl+Shift+R | Start / stop |
| Ctrl+Shift+P | Pause / resume |
| Ctrl+Shift+M | Microphone on / off |

## Notes
- Videos (MP4) are saved in the app's `Recordings` folder. To keep videos on a particular drive, put the whole app folder on that drive.
- The app's own UI does not appear in videos (or in screenshots).
- Recording system audio and the microphone with speakers on causes echo: use headphones.
- After moving the app folder, run `scripts\create-shortcut.ps1` to recreate the shortcut.

## Folders
`app` source · `scripts` helpers · `docs` documentation · `data` settings, logs, cache · `Recordings` videos
