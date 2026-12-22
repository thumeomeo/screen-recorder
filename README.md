<p align="center"><img src="docs/images/icon.png" width="128" alt="Screen Recorder icon"></p>
<h1 align="center">Screen Recorder</h1>
<p align="center">App quay màn hình cho Windows: thu âm thanh máy, thêm micro khi cần, giao diện kính kiểu Liquid Glass.<br>
A Windows screen recorder with system audio, optional microphone and a Liquid Glass style UI.</p>
<p align="center"><b>Tiếng Việt</b> · <a href="README.en.md">English</a> · <a href="docs/HUONG-DAN.md">Hướng dẫn dùng</a> · <a href="docs/DESIGN.md">Thiết kế</a> · <a href="docs/ARCHITECTURE.md">Cấu trúc mã</a></p>

## Tính năng

- Quay toàn màn hình, xuất **MP4 (H.264 + AAC)**, 30 hoặc 60 fps, chọn được màn hình.
- **System Audio**: thu đúng âm thanh máy đang phát, không cần cài driver ảo.
- **Microphone**: tuỳ chọn riêng, mặc định tắt, bật/tắt được giữa lúc đang quay.
- Đếm ngược 3 giây, tạm dừng, phím tắt toàn cục.
- **Dynamic Island** khi đang quay. Giao diện của app không lọt vào video.
- Bị tắt ngang hay mất điện thì lần mở sau tự cứu bản ghi dở.
- Video, cài đặt và cache đều nằm trong thư mục app.

## Cài và chạy

Cần: Windows 10/11, [Node.js LTS](https://nodejs.org), [Git](https://git-scm.com).

```powershell
git clone https://github.com/thumeomeo/screen-recorder.git
```

Mở thư mục `screen-recorder` và bấm đúp **`Start.cmd`**.

Lần đầu mất vài phút vì phải tải Electron và ffmpeg (cần mạng). Xong sẽ có thêm shortcut **Screen Recorder** kèm icon trong thư mục. Khi app đang mở, chuột phải biểu tượng trên taskbar → **Pin to taskbar**.

**Cập nhật:** bấm đúp `Update.cmd` (hoặc `git pull` rồi `npm install`).

## Giao diện

| Bảng điều khiển | Bật micro | Đếm ngược |
|---|---|---|
| ![Panel](docs/images/panel.png) | ![Microphone on](docs/images/panel-mic.png) | ![Countdown](docs/images/countdown.png) |

| Đang quay | Rê chuột vào | Tạm dừng |
|---|---|---|
| ![Island](docs/images/island-compact.png) | ![Island expanded](docs/images/island-expanded.png) | ![Paused](docs/images/island-paused.png) |

**Lưu xong**

![Saved](docs/images/saved.png)

## Phím tắt

| Phím | Việc |
|---|---|
| `Ctrl+Shift+R` | Bắt đầu / dừng |
| `Ctrl+Shift+P` | Tạm dừng / tiếp tục |
| `Ctrl+Shift+M` | Bật / tắt micro |
| `Esc` | Cất bảng điều khiển |

## Icon

Icon đang dùng là mẫu 4. Các mẫu khác được giữ lại để tham khảo, vẽ hoàn toàn bằng mã trong [app/icon-maker.js](app/icon-maker.js).

![Icon options](docs/images/icon-options.png)

## Giới hạn hiện tại

- Chỉ hỗ trợ Windows.
- Chỉ quay toàn màn hình, chưa quay theo cửa sổ hay vùng chọn.
- Chưa kiểm thử trên máy nhiều màn hình.
- Thu cả âm máy và micro khi mở loa ngoài sẽ bị vọng: nên đeo tai nghe.

Gặp lỗi hoặc muốn thêm tính năng: mở [Issue](https://github.com/thumeomeo/screen-recorder/issues). Muốn sửa mã: xem [CONTRIBUTING.md](CONTRIBUTING.md).

## Giấy phép

[MIT](LICENSE). Thành phần bên thứ ba: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Đây là dự án cá nhân, không liên kết và không được Apple Inc. bảo trợ. Apple, iOS và Dynamic Island là nhãn hiệu của Apple Inc.
