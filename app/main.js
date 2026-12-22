const { app, BrowserWindow, ipcMain, session, desktopCapturer, screen, shell, globalShortcut } = require('electron');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

// Mọi thứ app ghi ra (video, cài đặt, log, cache) đều nằm trong thư mục app.
const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'data');
const RECORDINGS = path.join(ROOT, 'Recordings');
const PARTIAL = path.join(RECORDINGS, '.partial');
// Ưu tiên bin\ffmpeg.exe nếu bạn tự đặt vào; không có thì dùng bản ffmpeg-static tải về lúc npm install.
const LOCAL_FFMPEG = path.join(ROOT, 'bin', 'ffmpeg.exe');
const FFMPEG = fs.existsSync(LOCAL_FFMPEG) ? LOCAL_FFMPEG : require('ffmpeg-static');
for (const dir of [DATA, path.join(DATA, 'tmp'), path.join(DATA, 'logs'), path.join(DATA, 'crash'), PARTIAL]) {
  fs.mkdirSync(dir, { recursive: true });
}
process.env.TEMP = process.env.TMP = path.join(DATA, 'tmp');
app.setPath('userData', path.join(DATA, 'profile'));
app.setPath('sessionData', path.join(DATA, 'profile'));
app.setPath('temp', path.join(DATA, 'tmp'));
app.setPath('crashDumps', path.join(DATA, 'crash'));
app.setAppLogsPath(path.join(DATA, 'logs'));
app.setAppUserModelId('local.screenrecorder');

const SETTINGS_FILE = path.join(DATA, 'settings.json');
const DEFAULTS = { systemAudio: true, mic: false, micId: '', fps: 30, displayId: '', countdown: true };
const readSettings = () => {
  try { return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')) }; } catch { return { ...DEFAULTS }; }
};

const WIN = { width: 440, height: 520 };
const ICON = path.join(__dirname, 'orb.ico');
let win;
let anchor = 'bottom';     // bảng điều khiển nổi trên taskbar, island/thông báo ở mép trên
let job = null;            // bản ghi đang chạy: { fd, file, codec }
let wantSystemAudio = true;
let lastSaved = null;
let quitting = false;

function pickDisplay() {
  const id = readSettings().displayId;
  return screen.getAllDisplays().find(d => String(d.id) === id) || screen.getPrimaryDisplay();
}

function bounds() {
  const { workArea: a, bounds: full } = pickDisplay();
  // Taskbar tự ẩn không chiếm chỗ trong workArea, nên chừa sẵn để nó trượt ra không đè lên bảng.
  const taskbar = a.height === full.height ? 48 : 0;
  const y = anchor === 'top' ? a.y : a.y + a.height - WIN.height - taskbar;
  return { x: Math.round(a.x + (a.width - WIN.width) / 2), y, ...WIN };
}
const geometry = () => ({ display: pickDisplay().bounds, window: win.getBounds() });
function placeWindow() {
  win.setBounds(bounds());
  if (!win.webContents.isLoading()) win.webContents.send('geometry', geometry());
}

function createWindow() {
  win = new BrowserWindow({
    ...bounds(),
    title: 'Screen Recorder', icon: ICON,
    frame: false, transparent: true, resizable: false, movable: false,
    maximizable: false, minimizable: true, fullscreenable: false,
    hasShadow: false, show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, sandbox: true, backgroundThrottling: false,
    },
  });
  // Để "Ghim vào thanh tác vụ" mở đúng app này thay vì electron.exe trống.
  win.setAppDetails({
    appId: 'local.screenrecorder',
    appIconPath: ICON, appIconIndex: 0,
    relaunchCommand: `"${process.execPath}" "${ROOT}"`,
    relaunchDisplayName: 'Screen Recorder',
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setContentProtection(true); // giao diện không bị lọt vào video
  win.setIgnoreMouseEvents(true, { forward: true });
  win.loadFile(path.join(__dirname, 'ui', 'index.html'));
  win.once('ready-to-show', () => { win.show(); win.focus(); });
  win.on('minimize', () => win.webContents.send('shown', false));
  win.on('restore', () => win.webContents.send('shown', true));
  win.on('blur', () => win.webContents.send('blurred'));
  win.on('focus', () => win.webContents.send('focused'));
  // Đóng từ taskbar (hoặc Alt+F4) là thoát hẳn.
  win.on('close', e => { if (job && !quitting) e.preventDefault(); if (!quitting) app.quit(); });
}

function reveal() {
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

// Gọi hàm trong giao diện, kèm "user gesture" để được phép xin quyền quay.
const ui = action => win.webContents.executeJavaScript(`window.SR && window.SR.${action}()`, true).catch(() => {});

const ffmpeg = args => new Promise((resolve, reject) => {
  execFile(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { windowsHide: true, maxBuffer: 1 << 24 },
    (err, _out, stderr) => err ? reject(new Error(stderr || err.message)) : resolve());
});

const stamp = () => {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}.${p(d.getMinutes())}.${p(d.getSeconds())}`;
};

async function toMp4(source) {
  const base = path.basename(source).replace(/\.[^.]+$/, '');
  let out = path.join(RECORDINGS, `${base}.mp4`);
  for (let i = 2; fs.existsSync(out); i++) out = path.join(RECORDINGS, `${base} (${i}).mp4`);
  // Tên file cho biết video đã là H.264 (chỉ cần đóng gói lại) hay phải mã hoá lại.
  const video = source.endsWith('.h264.webm') ? ['-c:v', 'copy'] : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2'];
  const clean = out.replace('.h264.mp4', '.mp4');
  await ffmpeg(['-fflags', '+genpts', '-i', source, ...video, '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', clean]);
  fs.rmSync(source);
  return clean;
}

async function finishJob() {
  const done = job;
  job = null;
  fs.closeSync(done.fd);
  if (!fs.statSync(done.file).size) { fs.rmSync(done.file); throw new Error('No video was captured.'); }
  let file;
  try {
    file = await toMp4(done.file);
  } catch (e) {
    // Không mất bản ghi: giữ nguyên file gốc nếu đổi sang MP4 lỗi.
    file = path.join(RECORDINGS, path.basename(done.file));
    fs.renameSync(done.file, file);
    fs.appendFileSync(path.join(DATA, 'logs', 'ffmpeg.log'), `${new Date().toISOString()} ${e.message}\n`);
  }
  lastSaved = file;
  let thumb = '';
  const png = path.join(DATA, 'tmp', 'thumb.png');
  try {
    await ffmpeg(['-i', file, '-frames:v', '1', '-vf', 'scale=320:-2', png]);
    thumb = `data:image/png;base64,${fs.readFileSync(png).toString('base64')}`;
    fs.rmSync(png);
  } catch {}
  return { name: path.basename(file), size: fs.statSync(file).size, thumb };
}

// Bản ghi dở dang (app bị tắt ngang / mất điện) được cứu ở lần mở sau.
async function recoverPartials() {
  for (const f of fs.readdirSync(PARTIAL)) {
    const p = path.join(PARTIAL, f);
    if (!fs.statSync(p).size) { fs.rmSync(p); continue; }
    try { await toMp4(p); } catch {}
  }
}

ipcMain.handle('init', () => ({
  settings: readSettings(),
  folder: RECORDINGS,
  displays: screen.getAllDisplays().map((d, i) => ({ id: String(d.id), label: `Display ${i + 1}` })),
}));
ipcMain.handle('save-settings', (_e, patch) => {
  const next = { ...readSettings(), ...patch };
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(next, null, 2));
  if ('displayId' in patch) placeWindow();
});
ipcMain.handle('prepare', (_e, opts) => { wantSystemAudio = !!opts.systemAudio; });
ipcMain.handle('begin', (_e, codec) => {
  if (job) throw new Error('Another recording is in progress.');
  const file = path.join(PARTIAL, `Recording ${stamp()}${codec === 'h264' ? '.h264' : ''}.webm`);
  job = { fd: fs.openSync(file, 'w'), file };
});
ipcMain.handle('chunk', (_e, data) => { if (job) fs.writeSync(job.fd, Buffer.from(data)); });
ipcMain.handle('finish', async () => {
  const result = await finishJob();
  if (quitting) setImmediate(() => app.quit());
  return result;
});
ipcMain.handle('open-folder', () => lastSaved && fs.existsSync(lastSaved) ? shell.showItemInFolder(lastSaved) : shell.openPath(RECORDINGS));
ipcMain.handle('open-last', () => lastSaved && shell.openPath(lastSaved));
ipcMain.on('mouse', (_e, over) => win.setIgnoreMouseEvents(!over, { forward: true }));
// Nguồn hình cho hiệu ứng kính: màn hình đang đặt thanh điều khiển.
ipcMain.handle('backdrop', async () => {
  const display = pickDisplay();
  const sources = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 0, height: 0 } });
  const source = sources.find(s => s.display_id === String(display.id)) || sources[0];
  return { sourceId: source.id, ...geometry() };
});
ipcMain.on('log', (_e, text) => fs.appendFileSync(path.join(DATA, 'logs', 'app.log'), `${new Date().toISOString()} ${text}\n`));
ipcMain.on('minimize', () => win.minimize());
ipcMain.on('reveal', () => reveal());
ipcMain.on('anchor', (_e, next) => { if (next !== anchor) { anchor = next; placeWindow(); } });

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', reveal);
  app.whenReady().then(async () => {
    session.defaultSession.setDisplayMediaRequestHandler(async (_req, callback) => {
      const sources = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 0, height: 0 } });
      const target = String(pickDisplay().id);
      const video = sources.find(s => s.display_id === target) || sources[0];
      callback(wantSystemAudio ? { video, audio: 'loopback' } : { video });
    });
    createWindow();
    globalShortcut.register('CommandOrControl+Shift+R', () => { if (!job) reveal(); ui('toggle'); });
    globalShortcut.register('CommandOrControl+Shift+P', () => ui('pause'));
    globalShortcut.register('CommandOrControl+Shift+M', () => ui('toggleMic'));
    screen.on('display-removed', placeWindow);
    screen.on('display-metrics-changed', placeWindow);
    await recoverPartials();
  });
  app.on('before-quit', e => {
    // Đang quay mà bấm thoát: dừng và lưu xong rồi mới thoát.
    if (job && !quitting) { e.preventDefault(); quitting = true; ui('stop'); return; }
    quitting = true;
  });
  app.on('will-quit', () => globalShortcut.unregisterAll());
}
