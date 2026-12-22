# Cấu trúc mã

**Tiếng Việt** · [English](ARCHITECTURE.en.md)

Electron 40, HTML/CSS/JS thuần, không framework và không bước build.

| File | Vai trò |
|---|---|
| `app/main.js` | Tiến trình chính: cửa sổ, ghi file, ffmpeg, phím tắt, cứu bản ghi dở |
| `app/preload.js` | Cầu nối IPC (`window.api`) |
| `app/ui/index.html` | Ba khối giao diện: bảng điều khiển, Dynamic Island, thông báo |
| `app/ui/renderer.js` | Trạng thái, quay và trộn âm thanh |
| `app/ui/glass.js` | Hiệu ứng kính: chụp màn hình phía sau, làm mờ và khúc xạ ở mép |
| `app/ui/style.css` | Màu, chuyển động, bố cục |
| `app/icon-maker.js` | Vẽ icon bằng canvas, xuất `app/orb.ico` |
| `scripts/create-shortcut.ps1` | Tạo shortcut có icon |

## Trạng thái

`body[data-state]`: `panel` → `count` → `rec` → `saving` → `saved` hoặc `error`. `hidden` là khi đã thu xuống taskbar.

## Đường đi của một bản ghi

1. `getDisplayMedia` lấy hình và âm thanh máy (`audio: 'loopback'`).
2. WebAudio trộn âm máy với micro (nếu bật), nên bật/tắt micro giữa chừng được.
3. `MediaRecorder` gửi từng đoạn WebM mỗi giây, ghi vào `Recordings/.partial`.
4. Dừng quay: ffmpeg đóng gói thành MP4 (giữ nguyên H.264, mã hoá tiếng sang AAC).
5. Nếu app bị tắt ngang, lần mở sau các file trong `.partial` được chuyển tiếp.

## Lưu ý khi sửa

- `setContentProtection(true)` giữ giao diện ngoài video, đồng thời làm công cụ chụp màn hình không thấy app. Muốn chụp giao diện thì dùng DevTools (`--remote-debugging-port`).
- ffmpeg: `bin/ffmpeg.exe` nếu có, nếu không thì gói `ffmpeg-static`.
- Mọi thứ app ghi ra nằm trong `data/` và `Recordings/`, cả hai đều bị git bỏ qua.
