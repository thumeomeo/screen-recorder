# Đóng góp

**Tiếng Việt** · [English](CONTRIBUTING.en.md)

## Chạy để phát triển

```powershell
npm install
```

```powershell
npm start
```

`npm run check` kiểm tra cú pháp. `npm run icon` vẽ lại bảng icon vào `data/tmp/identity.png`; thêm số mẫu (`npm run icon -- 4`) để ghi vào `app/orb.ico`.

## Báo lỗi

Mở Issue, ghi phiên bản Windows, các bước lặp lại lỗi và nội dung `data/logs/app.log`, `data/logs/ffmpeg.log` (nếu có). Xem lại log và ảnh trước khi đính kèm để tránh lộ thông tin riêng.

## Gửi thay đổi

1. Tạo nhánh từ `main`.
2. Sửa, chạy `npm run check`, thử quay một đoạn ngắn có tiếng.
3. Sửa giao diện thì theo [docs/DESIGN.md](docs/DESIGN.md) và gửi kèm ảnh.
4. Ghi thay đổi vào [CHANGELOG.md](CHANGELOG.md) rồi mở Pull Request.

Không commit video, `data/` hay `node_modules/`.
