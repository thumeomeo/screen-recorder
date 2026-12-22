// Kính: vẽ lại phần màn hình nằm sau mỗi khối (khuếch tán + khúc xạ ở mép), giữ nguyên màu nền.
// Cửa sổ app đã được loại khỏi mọi bản chụp màn hình nên không bị soi gương chính nó.
(() => {
  const canvas = document.querySelector('#glass');
  const g = canvas.getContext('2d');
  const layer = () => Object.assign(document.createElement('canvas'), { width: canvas.width, height: canvas.height }).getContext('2d');
  const soft = layer();   // bản mờ cho lòng kính
  const sharp = layer();  // bản gần nét cho mép khúc xạ
  const probe = Object.assign(document.createElement('canvas'), { width: 12, height: 16 }).getContext('2d', { willReadFrequently: true });
  const video = Object.assign(document.createElement('video'), { muted: true });

  let geo = null;
  let stream = null;
  let generation = 0;
  let wanted = false;
  let fresh = false;
  let lastKey = '';
  let lastProbe = 0;

  function stop() {
    generation++;
    stream?.getTracks().forEach(t => t.stop());
    stream = null;
    g.clearRect(0, 0, canvas.width, canvas.height);
  }

  async function start() {
    stop();
    const mine = generation;
    try {
      geo = await window.api.backdrop();
      const next = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { mandatory: { chromeMediaSource: 'desktop', chromeMediaSourceId: geo.sourceId, maxWidth: 1280, maxHeight: 720, maxFrameRate: 20 } },
      });
      if (mine !== generation) return next.getTracks().forEach(t => t.stop());
      stream = next;
      video.srcObject = stream;
      await video.play();
      fresh = true;
      const onFrame = () => { fresh = true; if (mine === generation) video.requestVideoFrameCallback(onFrame); };
      video.requestVideoFrameCallback(onFrame);
    } catch (e) {
      console.warn('glass off', e.message); // vẫn dùng được, chỉ còn lớp màu
    }
  }

  // Cắt đúng vùng màn hình nằm sau cửa sổ.
  function prepare(target, filter) {
    const { display: d, window: w } = geo;
    const k = video.videoWidth / d.width;
    target.filter = filter;
    target.drawImage(video, (w.x - d.x) * k, (w.y - d.y) * k, w.width * k, w.height * k, 0, 0, w.width, w.height);
  }

  function shape(el) {
    const r = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const scale = el.offsetWidth ? r.width / el.offsetWidth : 1;
    const raw = style.borderTopLeftRadius;
    const radius = raw.endsWith('%') ? r.width / 2 : (parseFloat(raw) || 0) * scale;
    return {
      x: r.x, y: r.y, w: r.width, h: r.height,
      alpha: style.visibility === 'hidden' ? 0 : Number(style.opacity),
      radius: Math.min(radius, r.height / 2, r.width / 2),
    };
  }

  function zoomed(source, zoom, cx, cy) {
    g.drawImage(source, cx - cx * zoom, cy - cy * zoom, canvas.width * zoom, canvas.height * zoom);
  }

  function lens({ x, y, w, h, radius, alpha }) {
    const cx = x + w / 2, cy = y + h / 2;
    g.save();
    g.beginPath();
    g.roundRect(x, y, w, h, radius);
    g.clip();
    g.globalAlpha = alpha;
    zoomed(soft.canvas, 1.04, cx, cy);
    // Mép kính bẻ ánh sáng: các vòng mỏng chồng dần, không tạo đường ranh.
    const depth = Math.min(12, h / 5), steps = 5;
    g.globalAlpha = 0.45 * alpha;
    for (let i = steps; i >= 1; i--) {
      const rim = depth * i / steps;
      g.save();
      g.beginPath();
      g.roundRect(x, y, w, h, radius);
      g.roundRect(x + rim, y + rim, w - rim * 2, h - rim * 2, Math.max(0, radius - rim));
      g.clip('evenodd');
      zoomed(sharp.canvas, 1.06 + 0.16 * (steps - i + 1) / steps, cx, cy);
      g.restore();
    }
    g.restore();
  }

  // Một tông chung cho cả bảng: nền sáng thì chữ đen, nền tối thì chữ trắng.
  function measure(shapes) {
    let sum = 0, count = 0;
    for (const { x, y, w, h } of shapes) {
      probe.drawImage(soft.canvas, x, y, w, h, 0, 0, 12, 16);
      const px = probe.getImageData(0, 0, 12, 16).data;
      for (let i = 0; i < px.length; i += 4) { sum += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]; count++; }
    }
    if (!count) return;
    const lum = sum / count / 255;
    const light = document.body.dataset.tone === 'light' ? lum > 0.24 : lum > 0.32; // có trễ để khỏi nhấp nháy
    document.body.dataset.tone = light ? 'light' : 'dark';
  }

  function draw(now) {
    requestAnimationFrame(draw);
    if (!stream || !video.videoWidth) return;
    const shapes = [...document.querySelectorAll('.surface')].map(shape).filter(s => s.alpha > 0.02 && s.w > 4);
    const key = shapes.map(s => [s.x, s.y, s.w, s.h, s.radius, s.alpha].map(n => n.toFixed(1))).join('|');
    if (!fresh && key === lastKey) return;
    if (fresh) {
      prepare(soft, 'blur(16px) saturate(1.8)');
      prepare(sharp, 'blur(5px) saturate(2) brightness(1.08)');
    }
    fresh = false;
    lastKey = key;
    g.clearRect(0, 0, canvas.width, canvas.height);
    shapes.forEach(lens);
    if (now - lastProbe > 400) {
      lastProbe = now;
      measure(shapes);
    }
  }
  requestAnimationFrame(draw);

  window.api.onGeometry(next => {
    if (!geo) return;
    const moved = next.display.x !== geo.display.x || next.display.width !== geo.display.width;
    Object.assign(geo, next);
    fresh = true;
    if (moved && stream) start(); // đổi màn hình thì lấy lại nguồn
  });

  window.glass = {
    // Chỉ chụp nền khi thật sự có mặt kính đang hiện.
    active(on) {
      if (on === wanted) return;
      wanted = on;
      on ? start() : stop();
    },
  };
})();
