// Icon của app, vẽ theo ảnh tham chiếu từ developer.apple.com/design:
// kính trong viền tán sắc (trang Design), quả cầu kính (Siri AI Icons), ô màu + symbol cùng tông (Guidelines).
// Chạy: electron app\icon-maker.js [1-6]. Không có số thì chỉ vẽ bảng xem trước (data\tmp\identity.png).
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
app.setPath('userData', path.join(ROOT, 'data', 'tmp', 'icon-profile'));
app.setPath('sessionData', path.join(ROOT, 'data', 'tmp', 'icon-profile'));

// Toàn bộ hàm này chạy trong trang, vẽ một bản gốc 1024px.
function master(n) {
  const c = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 });
  const g = c.getContext('2d', { willReadFrequently: true });
  const linear = (x0, y0, x1, y1, ...colors) => {
    const f = g.createLinearGradient(x0, y0, x1, y1);
    colors.forEach((color, i) => f.addColorStop(i / (colors.length - 1), color));
    return f;
  };
  const fill = style => { g.fillStyle = style; g.fillRect(0, 0, 1024, 1024); };
  const pill = (x, y, w, h, style) => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(w, h) / 2); g.fillStyle = style; g.fill(); };
  const disc = (x, y, r, style) => pill(x - r, y - r, r * 2, r * 2, style);

  // Đường dựng mảnh như trong hình ở trang Design.
  const guides = circles => {
    g.strokeStyle = 'rgba(90,95,115,.16)';
    g.lineWidth = 3;
    for (const [x, y, r] of circles) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); }
    g.beginPath(); g.moveTo(0, 512); g.lineTo(1024, 512); g.stroke();
  };

  // Kính lỏng: khúc xạ ở mép (lệch riêng từng kênh màu), vệt sáng, viền tán sắc, bóng đổ.
  const glass = (cx, cy, w, h, { bevel = 100, bend = 90, zoom = 1.06, dark = false, shadow = .2 } = {}) => {
    const src = g.getImageData(0, 0, 1024, 1024).data;
    const out = g.getImageData(0, 0, 1024, 1024);
    const d = out.data;
    const r = Math.min(w, h) / 2, ax = w / 2 - r, ay = h / 2 - r;
    const sdf = (x, y) => Math.hypot(Math.max(Math.abs(x - cx) - ax, 0), Math.max(Math.abs(y - cy) - ay, 0)) - r;
    const sample = (x, y, k) => {
      x = Math.max(0, Math.min(1022.999, x));
      y = Math.max(0, Math.min(1022.999, y));
      const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = (y0 * 1024 + x0) * 4 + k;
      return (src[i] * (1 - fx) + src[i + 4] * fx) * (1 - fy) + (src[i + 4096] * (1 - fx) + src[i + 4100] * fx) * fy;
    };
    const hues = [[0, [255, 90, 170]], [.16, [255, 165, 60]], [.33, [90, 225, 150]], [.5, [50, 190, 255]], [.68, [120, 105, 255]], [.84, [215, 90, 240]], [1, [255, 90, 170]]];
    const hue = t => {
      const j = Math.max(1, hues.findIndex(s => s[0] >= t));
      const [a, p] = hues[j - 1], [b, q] = hues[j], u = (t - a) / (b - a);
      return p.map((v, k) => v + (q[k] - v) * u);
    };
    for (let y = 0; y < 1024; y++) {
      for (let x = 0; x < 1024; x++) {
        const i = (y * 1024 + x) * 4;
        const s = sdf(x, y);
        const cover = Math.max(0, Math.min(1, .5 - s));
        if (cover < 1) {
          const far = Math.max(sdf(x, y - 34), 0);
          const shade = 1 - shadow * Math.exp(-(far * far) / 3600) * (1 - cover);
          d[i] *= shade; d[i + 1] *= shade; d[i + 2] *= shade;
        }
        if (cover <= 0) continue;
        let nx = sdf(x + 1, y) - sdf(x - 1, y), ny = sdf(x, y + 1) - sdf(x, y - 1);
        const len = Math.hypot(nx, ny) || 1;
        nx /= len; ny /= len;
        const depth = Math.max(-s, 0);
        const t = Math.max(0, 1 - depth / bevel);
        const push = bend * t ** 2.6;
        const px = cx + (x - cx) / zoom, py = cy + (y - cy) / zoom;
        const facing = nx * -.55 + ny * -.83;
        const light = Math.max(0, facing) ** 3 + .8 * Math.max(0, -facing) ** 3;
        const rim = Math.exp(-((depth - 5) ** 2) / 30);
        const fringe = Math.exp(-((depth - 17) ** 2) / 90);
        const color = hue((Math.atan2(ny, nx) / (Math.PI * 2) + 1.15) % 1);
        const strength = .25 + .6 * Math.abs(nx * .7 + ny * .7);
        for (let k = 0; k < 3; k++) {
          const spread = push * [.82, 1, 1.22][k];
          let v = sample(px - nx * spread, py - ny * spread, k);
          v *= 1 - (dark ? 0 : .09) * Math.exp(-((depth - 30) ** 2) / 500);   // mép trong hơi sẫm cho có khối
          v += (255 - v) * (dark ? .02 : .07);
          v += (color[k] - v) * fringe * strength * .75;
          v += (255 - v) * Math.min(1, rim * (.3 + light * .9) + light * t ** 5 * .8);
          d[i + k] = d[i + k] * (1 - cover) + v * cover;
        }
      }
    }
    g.putImageData(out, 0, 0);
  };

  // Quả cầu kính với ruy băng ánh sáng nằm ngang bên trong.
  const orb = dark => {
    fill(dark ? linear(0, 0, 0, 1024, '#232327', '#060608') : linear(0, 0, 0, 1024, '#ffffff', '#eceef3'));
    g.save();
    g.beginPath(); g.arc(512, 512, 344, 0, Math.PI * 2); g.clip();
    fill(dark
      ? linear(0, 168, 0, 856, '#0b0b10', '#000000', '#15151c', '#565866')
      : linear(0, 168, 0, 856, '#26272e', '#565966', '#c9ccd6', '#f6f7fa'));
    const wave = (lift, width, style, blur, alpha) => {
      g.filter = `blur(${blur}px)`;
      g.globalAlpha = alpha;
      g.beginPath();
      g.moveTo(130, 540 + lift);
      g.bezierCurveTo(320, 395 + lift, 440, 470 + lift, 545, 535 + lift);
      g.bezierCurveTo(670, 610 + lift, 760, 560 + lift, 894, 455 + lift);
      g.lineWidth = width;
      g.strokeStyle = style;
      g.stroke();
      g.filter = 'none';
      g.globalAlpha = 1;
    };
    const warm = linear(170, 0, 854, 0, '#7a5cff', '#ff2d6f', '#ff3b30', '#ff9f0a', '#ffe08a');
    wave(26, 190, warm, 46, .9);
    wave(6, 84, warm, 14, 1);
    wave(-22, 20, linear(170, 0, 854, 0, 'rgba(255,255,255,0)', '#fff', 'rgba(255,255,255,0)'), 7, .95);
    g.restore();
    glass(512, 512, 688, 688, { bevel: 130, bend: 74, zoom: 1.03, dark, shadow: dark ? .55 : .24 });
  };

  // Symbol nét đậm, đầu bo tròn như SF Symbols.
  const symbol = (kind, ink) => {
    g.strokeStyle = ink;
    g.lineWidth = 62;
    g.lineCap = g.lineJoin = 'round';
    if (kind === 'record') {
      g.beginPath(); g.arc(512, 512, 268, 0, Math.PI * 2); g.stroke();
      disc(512, 512, 172, ink);
    } else {                       // màn hình kèm chấm ghi
      g.beginPath(); g.roundRect(176, 268, 672, 468, 112); g.stroke();
      disc(512, 502, 128, ink);
    }
  };
  const tile = (top, bottom, inkTop, inkBottom, kind) => {
    fill(linear(0, 0, 1024, 1024, top, bottom));
    g.shadowColor = 'rgba(70,0,0,.16)'; g.shadowBlur = 30; g.shadowOffsetY = 14;
    symbol(kind, linear(0, 240, 0, 780, inkTop, inkBottom));
    g.shadowColor = 'transparent';
  };

  if (n === 1) tile('#ff8a7a', '#ff4d5e', '#b80d22', '#8f0018', 'screen');
  else if (n === 2) tile('#ffe45c', '#ffc02e', '#c48600', '#9c6500', 'record');
  else if (n === 3) orb(false);
  else if (n === 4) orb(true);
  else if (n === 5) {              // Công tắc kính: đang ghi = bật
    fill(linear(0, 0, 0, 1024, '#e3e5eb', '#cdd0d9'));
    guides([[360, 512, 190], [636, 512, 190]]);
    pill(120, 386, 664, 252, linear(120, 0, 784, 0, '#ff2d55', '#ff453a'));
    glass(632, 512, 540, 384, { bevel: 84, bend: 34, zoom: 1.04 });
  } else {                         // Thấu kính trên dải màu
    fill(linear(0, 0, 0, 1024, '#e3e5eb', '#cdd0d9'));
    guides([[512, 512, 420], [512, 512, 200]]);
    pill(-80, 420, 1184, 184, linear(0, 0, 1024, 0, '#0a84ff', '#8b5cf6', '#ff2d92', '#ff453a', '#ff9f0a'));
    glass(512, 512, 620, 620, { bevel: 100, bend: 46, zoom: 1.34 });
    disc(512, 512, 118, '#111114');
  }

  // Cắt theo khung bo liên tục của icon Apple.
  const img = g.getImageData(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y++) {
    for (let x = 0; x < 1024; x++) {
      const u = Math.abs(x + .5 - 512) / 496, v = Math.abs(y + .5 - 512) / 496;
      const dist = ((u ** 5 + v ** 5) ** .2 - 1) * 496;
      const i = (y * 1024 + x) * 4;
      const edge = Math.exp(-((dist + 4) ** 2) / 8) * (y < 512 ? .55 : .18);
      for (let k = 0; k < 3; k++) img.data[i + k] += (255 - img.data[i + k]) * edge;
      img.data[i + 3] = 255 * Math.max(0, Math.min(1, .5 - dist));
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

// Thu nhỏ từng nửa một để cỡ 16–48px vẫn nét.
function paint(n, size) {
  window.cache ??= {};
  let img = (window.cache[n] ??= master(n));
  const step = w => {
    const c = Object.assign(document.createElement('canvas'), { width: w, height: w });
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, w, w);
    img = c;
  };
  while (img.width / 2 > size) step(img.width / 2);
  step(size);
  return img;
}

function preview() {
  const c = Object.assign(document.createElement('canvas'), { width: 1200, height: 1330 });
  const g = c.getContext('2d');
  const card = (x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); };
  g.fillStyle = '#f5f5f7';
  g.fillRect(0, 0, 1200, 1330);
  g.textAlign = 'center';
  g.font = '600 30px "Segoe UI"';
  for (let n = 1; n <= 6; n++) {
    const x = 210 + ((n - 1) % 3) * 390, y = 40 + Math.floor((n - 1) / 3) * 400;
    g.drawImage(paint(n, 340), x - 170, y);
    g.fillStyle = '#1d1d1f';
    g.fillText(String(n), x, y + 378);
  }
  card(40, 870, 700, 420, 34, '#ffffff');
  g.textAlign = 'left';
  for (let n = 1; n <= 6; n++) {
    const x = 70 + Math.floor((n - 1) / 3) * 340, y = 908 + ((n - 1) % 3) * 128;
    g.drawImage(paint(n, 88), x, y);
    g.fillStyle = '#1d1d1f';
    g.font = '600 24px "Segoe UI"';
    g.fillText('Screen Recorder', x + 104, y + 40);
    g.fillStyle = '#86868b';
    g.font = '400 20px "Segoe UI"';
    g.fillText(`Mẫu ${n} · Option ${n}`, x + 104, y + 70);
  }
  [['#1c1c1e', 940], ['#ffffff', 1120]].forEach(([color, y]) => {
    card(780, y, 380, 100, 26, color);
    for (let n = 1; n <= 6; n++) g.drawImage(paint(n, 44), 798 + (n - 1) * 60, y + 28);
  });
  return c;
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false });
  await win.loadURL('data:text/html,<body></body>');
  const run = expr => win.webContents.executeJavaScript(expr);
  const png = async expr => Buffer.from(await run(`(${expr}).toDataURL().split(',')[1]`), 'base64');
  await run(`window.master = ${master}; window.paint = ${paint}; window.preview = ${preview}; 0`);
  fs.mkdirSync(path.join(ROOT, 'data', 'tmp'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'data', 'tmp', 'identity.png'), await png('preview()'));

  const choice = Number(process.argv.at(-1));
  if (choice >= 1 && choice <= 6) {
    // File .ico chứa nhiều cỡ, mỗi cỡ là một ảnh PNG.
    const sizes = [16, 20, 24, 32, 40, 48, 64, 128, 256];
    const images = [];
    for (const s of sizes) images.push(await png(`paint(${choice}, ${s})`));
    const head = Buffer.alloc(6 + 16 * sizes.length);
    head.writeUInt16LE(1, 2);
    head.writeUInt16LE(sizes.length, 4);
    let offset = head.length;
    sizes.forEach((s, i) => {
      const at = 6 + 16 * i;
      head.writeUInt8(s % 256, at);
      head.writeUInt8(s % 256, at + 1);
      head.writeUInt16LE(1, at + 4);
      head.writeUInt16LE(32, at + 6);
      head.writeUInt32LE(images[i].length, at + 8);
      head.writeUInt32LE(offset, at + 12);
      offset += images[i].length;
    });
    fs.writeFileSync(path.join(__dirname, 'orb.ico'), Buffer.concat([head, ...images]));
  }
  app.quit();
});
