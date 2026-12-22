# Contributing

[Tiếng Việt](CONTRIBUTING.md) · **English**

## Run for development

```powershell
npm install
```

```powershell
npm start
```

`npm run check` checks syntax. `npm run icon` redraws the icon sheet into `data/tmp/identity.png`; add an option number (`npm run icon -- 4`) to write it to `app/orb.ico`.

## Report a bug

Open an Issue with your Windows version, the steps to reproduce, and the contents of `data/logs/app.log` and `data/logs/ffmpeg.log` (if present). Check logs and images for private information before attaching them.

## Send a change

1. Branch from `main`.
2. Make the change, run `npm run check`, record a short clip with sound.
3. For UI changes, follow [docs/DESIGN.en.md](docs/DESIGN.en.md) and include screenshots.
4. Add the change to [CHANGELOG.md](CHANGELOG.md) and open a Pull Request.

Do not commit videos, `data/` or `node_modules/`.
