const $ = s => document.querySelector(s);
const island = $('#island');
const RAW_AUDIO = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };

let settings = {};
let rec = null;        // phiên quay hiện tại
let timers = [];       // hẹn giờ thu gọn
let toastTimer;

let shown = true;      // cửa sổ đang hiện (không bị thu xuống taskbar)
const state = () => document.body.dataset.state;
function setState(next) {
  timers.forEach(clearTimeout);
  timers = [];
  document.body.dataset.state = next;
  island.classList.remove('open');
  // Đang quay/lưu/thông báo thì ở mép trên, còn bảng điều khiển nằm trên taskbar.
  window.api.anchor(['panel', 'count'].includes(next) ? 'bottom' : 'top');
  window.glass.active(shown && !['rec', 'saving'].includes(next));
}
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

function hide() {
  window.api.minimize();
}

function toast(text) {
  $('#toast').textContent = text;
  $('#toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 2600);
}

function fail(text) {
  setState('error');
  $('#banner-title').textContent = 'Screen Recording';
  $('#banner-text').textContent = text;
  window.api.reveal();
}

/* ---------- Cài đặt ---------- */
function save(patch) {
  Object.assign(settings, patch);
  window.api.saveSettings(patch);
  render();
}

function render() {
  const { systemAudio, mic, fps, countdown } = settings;
  for (const [id, on] of [['#t-system', systemAudio], ['#t-mic', mic], ['#t-count', countdown]]) {
    $(id).setAttribute('aria-checked', String(on));
  }
  $('#t-system em').textContent = systemAudio ? 'On' : 'Off';
  $('#t-mic em').textContent = mic ? 'On' : 'Off';
  $('#fps b').textContent = fps;
  $('#mic-row').style.display = mic ? '' : 'none';
  $('#r-mic').classList.toggle('on', mic);
}

async function listMics() {
  const devices = (await navigator.mediaDevices.enumerateDevices())
    .filter(d => d.kind === 'audioinput' && d.deviceId !== 'communications');
  const select = $('#mic-select');
  select.replaceChildren(...devices.map((d, i) => new Option(d.label || `Microphone ${i + 1}`, d.deviceId)));
  if (devices.some(d => d.deviceId === settings.micId)) select.value = settings.micId;
}

/* ---------- Âm thanh ---------- */
// Âm máy và micro được trộn vào một đường tiếng, nên bật/tắt micro giữa chừng được.
async function openMic() {
  const deviceId = settings.micId && settings.micId !== 'default' ? { exact: settings.micId } : undefined;
  try {
    return await navigator.mediaDevices.getUserMedia({ audio: { ...RAW_AUDIO, deviceId } });
  } catch (e) {
    if (!deviceId) throw e;
    return navigator.mediaDevices.getUserMedia({ audio: RAW_AUDIO }); // micro đã chọn bị rút ra
  }
}

async function setRecordingMic(on) {
  const r = rec;
  if (!r) return;
  if (on && !r.mic) {
    try {
      const stream = await openMic();
      if (rec !== r || !settings.mic || r.mic) return stream.getTracks().forEach(t => t.stop());
      r.mic = { stream, node: r.ctx.createMediaStreamSource(stream) };
      r.mic.node.connect(r.mix);
      listMics();
    } catch {
      save({ mic: false });
      toast("Couldn't open the microphone");
    }
  } else if (!on && r.mic) {
    // Tắt là ngắt hẳn micro, không chỉ hạ âm lượng.
    r.mic.node.disconnect();
    r.mic.stream.getTracks().forEach(t => t.stop());
    r.mic = null;
  }
}

function toggleMic() {
  save({ mic: !settings.mic });
  if (rec) {
    setRecordingMic(settings.mic);
    toast(settings.mic ? 'Microphone on' : 'Microphone off');
  }
}

/* ---------- Quay ---------- */
function pickFormat() {
  const list = [
    ['h264', 'video/webm;codecs=h264,opus'],
    ['vp9', 'video/webm;codecs=vp9,opus'],
    ['vp8', 'video/webm;codecs=vp8,opus'],
  ];
  return list.find(([, type]) => MediaRecorder.isTypeSupported(type));
}

function release(r) {
  clearInterval(r.clock);
  cancelAnimationFrame(r.frame);
  [r.screen, r.mic?.stream].forEach(s => s?.getTracks().forEach(t => t.stop()));
  r.ctx?.close();
}

async function start() {
  if (rec || state() === 'saving') return;
  const r = rec = { elapsed: 0 };
  setState('count');
  $('#count').textContent = settings.countdown ? '3' : '';
  $('#start-label').textContent = 'Cancel';
  try {
    await window.api.prepare({ systemAudio: settings.systemAudio });
    r.screen = await navigator.mediaDevices.getDisplayMedia({
      video: { frameRate: { ideal: settings.fps, max: settings.fps } },
      audio: settings.systemAudio ? RAW_AUDIO : false,
    });
    if (rec !== r) return release(r);

    r.ctx = new AudioContext({ sampleRate: 48000 });
    r.mix = r.ctx.createGain();
    const out = r.ctx.createMediaStreamDestination();
    r.analyser = r.ctx.createAnalyser();
    r.analyser.fftSize = 256;
    r.mix.connect(out);
    r.mix.connect(r.analyser);
    const silence = r.ctx.createConstantSource();
    silence.offset.value = 0;
    silence.connect(r.mix);
    silence.start();
    if (r.screen.getAudioTracks().length) {
      r.ctx.createMediaStreamSource(new MediaStream(r.screen.getAudioTracks())).connect(r.mix);
    } else if (settings.systemAudio) {
      toast('System audio unavailable');
    }
    if (settings.mic) await setRecordingMic(true);
    if (rec !== r) return release(r);

    if (settings.countdown) {
      for (let n = 3; n > 0; n--) {
        const c = $('#count');
        c.textContent = n;
        c.classList.remove('tick');
        void c.offsetWidth; // chạy lại hiệu ứng
        c.classList.add('tick');
        await new Promise(res => setTimeout(res, 1000));
        if (rec !== r) return release(r);
      }
    }

    const video = r.screen.getVideoTracks()[0];
    const [codec, mimeType] = pickFormat();
    const { width = 1920, height = 1080 } = video.getSettings();
    r.recorder = new MediaRecorder(new MediaStream([video, ...out.stream.getAudioTracks()]), {
      mimeType,
      videoBitsPerSecond: Math.round(width * height * settings.fps * 0.13),
      audioBitsPerSecond: 192000,
    });
    await window.api.begin(codec);
    r.queue = Promise.resolve();
    r.recorder.ondataavailable = e => {
      r.queue = r.queue
        .then(async () => window.api.chunk(await e.data.arrayBuffer()))
        .catch(err => { window.api.log(`ghi file lỗi: ${err.message}`); toast('Write error, stopping'); stop(); });
    };
    r.recorder.onstop = () => finish(r);
    r.recorder.onerror = e => { window.api.log(`recorder lỗi: ${e.error?.name} ${e.error?.message}`); stop(); };
    video.onended = () => { window.api.log('nguồn hình kết thúc'); stop(); };
    r.recorder.start(1000);

    island.classList.remove('paused');
    $('#rec-label').textContent = 'Screen Recording';
    setTime('00:00');
    setState('rec');
    let last = performance.now();
    r.clock = setInterval(() => {
      const now = performance.now();
      if (r.recorder.state === 'recording') r.elapsed += now - last;
      last = now;
      setTime(duration(r.elapsed));
    }, 200);
    drawMeter(r);
  } catch (e) {
    release(r);
    if (rec === r) rec = null;
    console.error(e);
    fail(`Couldn't start recording: ${e.message || e.name}`);
  }
}

function cancel() {
  if (!rec || rec.recorder) return;
  release(rec);
  rec = null;
  $('#start-label').textContent = 'Screen Record';
  setState('panel');
}

function stop() {
  if (!rec) return;
  if (!rec.recorder) return cancel();
  if (rec.recorder.state !== 'inactive') rec.recorder.stop();
}

async function finish(r) {
  if (rec !== r) return;
  window.api.log(`dừng sau ${Math.round(r.elapsed)} ms`);
  setState('saving');
  release(r);
  window.api.reveal(); // nếu đang thu nhỏ thì hiện lại để báo đã lưu
  try {
    await r.queue;
    const file = await window.api.finish();
    $('#thumb').src = file.thumb || '';
    $('#banner-title').textContent = 'Recording saved';
    $('#banner-text').textContent = `${duration(r.elapsed)} · ${(file.size / 1048576).toFixed(1)} MB · Tap to play`;
    setState('saved');
    later(dismiss, 8000);
  } catch (e) {
    fail(`Couldn't save the video: ${e.message}`);
  }
  rec = null;
  $('#start-label').textContent = 'Screen Record';
}

// Đóng thông báo: thu xuống taskbar, lần mở sau là bảng điều khiển.
function dismiss() {
  hide();
}

function pause() {
  const m = rec?.recorder;
  if (!m || m.state === 'inactive') return;
  if (m.state === 'recording') m.pause(); else m.resume();
  island.classList.toggle('paused', m.state === 'paused');
  $('#rec-label').textContent = m.state === 'paused' ? 'Paused' : 'Screen Recording';
}

function duration(ms) {
  const s = Math.floor(ms / 1000), p = n => String(n).padStart(2, '0');
  return (s >= 3600 ? `${Math.floor(s / 3600)}:` : '') + `${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
}

const setTime = text => document.querySelectorAll('.timer').forEach(t => { t.textContent = text; });

// Vạch sóng nhỏ trên island, nhảy theo âm lượng đang thu.
function drawMeter(r) {
  const canvas = $('.wave'), g = canvas.getContext('2d');
  const data = new Uint8Array(r.analyser.frequencyBinCount);
  const draw = () => {
    r.analyser.getByteFrequencyData(data);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = settings.mic ? '#ff9500' : '#ff3b30';
    for (let i = 0; i < 6; i++) {
      const v = r.recorder.state === 'recording' ? data[2 + i * 5] / 255 : 0;
      const h = 6 + v * 30;
      g.beginPath();
      g.roundRect(i * 13, (36 - h) / 2, 6, h, 3);
      g.fill();
    }
    r.frame = requestAnimationFrame(draw);
  };
  draw();
}

/* ---------- Sự kiện ---------- */
window.SR = {
  toggle: () => (rec ? stop() : start()),
  stop, pause, toggleMic,
};

$('#start').onclick = () => (state() === 'count' ? cancel() : start());
$('#r-stop').onclick = stop;
$('#r-pause').onclick = pause;
$('#r-mic').onclick = toggleMic;
$('#t-system').onclick = () => save({ systemAudio: !settings.systemAudio });
$('#t-mic').onclick = async () => {
  toggleMic();
  if (settings.mic) {
    // Xin quyền một lần để hiện đúng tên micro, rồi nhả ra ngay.
    try { (await openMic()).getTracks().forEach(t => t.stop()); await listMics(); }
    catch { save({ mic: false }); toast('No microphone found'); }
  }
};
$('#t-count').onclick = () => save({ countdown: !settings.countdown });
$('#fps').onclick = () => save({ fps: settings.fps === 30 ? 60 : 30 });
$('#mic-select').onchange = e => save({ micId: e.target.value });
$('#display-select').onchange = e => save({ displayId: e.target.value });
$('#folder').onclick = () => window.api.openFolder();
$('#close').onclick = hide;
$('#open-video').onclick = () => { if (state() === 'saved') { window.api.openLast(); dismiss(); } };
$('#open-dir').onclick = () => { window.api.openFolder(); dismiss(); };
$('#done').onclick = () => (state() === 'error' ? setState('panel') : dismiss());
document.onkeydown = e => {
  if (e.key !== 'Escape') return;
  if (state() === 'count') cancel();
  else if (!rec) hide();
};

// Rê vào island thì nở ra, rời đi thì thu lại.
let collapse;
island.onmouseenter = () => { clearTimeout(collapse); if (state() === 'rec') island.classList.add('open'); };
island.onmouseleave = () => { collapse = setTimeout(() => island.classList.remove('open'), 500); };
island.onclick = () => { if (state() === 'rec') island.classList.add('open'); };

// Bấm ra ngoài thì bảng điều khiển tự cất xuống taskbar.
let blurTimer;
window.api.onBlurred(() => { if (state() === 'panel') blurTimer = setTimeout(hide, 180); });
window.api.onFocused(() => clearTimeout(blurTimer));
window.api.onShown(visible => {
  shown = visible;
  if (!visible) {
    // Cất bảng đi để lần mở sau chạy lại hiệu ứng từ đầu.
    if (['saved', 'error', 'panel'].includes(state())) document.body.dataset.state = 'hidden';
    window.glass.active(false);
  } else if (state() === 'hidden') {
    setState('panel');
  } else {
    window.glass.active(!['rec', 'saving'].includes(state()));
  }
});

// Vùng trong suốt cho click xuyên qua xuống app phía dưới.
let over = false;
document.addEventListener('mousemove', e => {
  const now = !!e.target.closest?.('.hit');
  if (now !== over) window.api.mouse((over = now));
});
document.addEventListener('mouseleave', () => window.api.mouse((over = false)));

(async () => {
  const info = await window.api.init();
  settings = info.settings;
  const select = $('#display-select');
  select.replaceChildren(...info.displays.map(d => new Option(d.label, d.id)));
  select.value = info.displays.some(d => d.id === settings.displayId) ? settings.displayId : info.displays[0].id;
  $('#display-row').style.display = info.displays.length > 1 ? '' : 'none';
  render();
  setState('panel');
  await listMics();
  navigator.mediaDevices.ondevicechange = listMics;
})();
