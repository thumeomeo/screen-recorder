# Tiêu chí thiết kế (đẹp / phèn)

**Tiếng Việt** · [English](DESIGN.en.md)

Rút từ Apple Human Interface Guidelines: [App icons](https://developer.apple.com/design/human-interface-guidelines/app-icons) và [Materials](https://developer.apple.com/design/human-interface-guidelines/materials).
Mục đánh dấu (suy ra) là cách dự án áp dụng, không phải lời Apple.

## Icon

| Đẹp | Phèn |
|---|---|
| Một ý, rất ít hình, nhận ra ngay ở cỡ taskbar | Nhiều chi tiết, nhiều lớp trang trí |
| Cạnh hình sắc nét | Cạnh mờ, nhoè, phát sáng |
| Nền một màu hoặc chuyển sắc đơn giản | Nhiều đốm màu trộn vào nhau |
| Hình đặc, chồng lớp, trong mờ có chủ đích | Đường quá mảnh, góc quá nhọn |
| Nội dung nằm giữa | Hình chạm sát mép |
| Không chữ | Chữ trong icon |

### Đánh giá các mẫu icon

| Mẫu | Kết quả |
|---|---|
| 4: quả cầu kính trên nền đen, dải sáng ấm | **Chọn**, là icon hiện tại |
| 3: quả cầu kính trên nền trắng | Dự phòng |
| 5: công tắc kính | Dự phòng |
| 1, 2: ô màu phẳng, symbol nét đậm | Loại: dễ ra cảm giác Android |
| 6: thấu kính trên dải màu | Loại: hình bên trong rối |
| Vành cầu vồng, viên island (đợt trước) | Loại: trông như hệ điều hành nhái |

Kết luận: ưu tiên chiều sâu, vật liệu kính và ánh sáng trên nền tối giản. Xem tất cả mẫu ở [icon-options.png](images/icon-options.png).

## Kính (Liquid Glass)

| Đẹp | Phèn |
|---|---|
| Bảng có chữ dùng loại **Regular**: làm mờ và chỉnh độ sáng nền để chữ rõ | Trong veo trên nền bất kỳ, chữ phải viền sáng mới đọc được |
| Loại **Clear** chỉ dùng trên ảnh/video, nền sáng thì phủ tối 35% | Dùng Clear cho mọi thứ |
| Kính chỉ cho lớp điều khiển, dùng tiết chế | Lớp kính chồng lên kính |
| Chữ và icon dùng màu tương phản rõ với chất liệu | Chữ xám nhạt trên kính mỏng |

## Chữ, icon trong app, bố cục (suy ra)

| Đẹp | Phèn |
|---|---|
| Một bộ icon duy nhất, cùng kiểu nét đặc | Mỗi icon vẽ một kiểu |
| Font gần SF Pro (Inter), tối đa 2 độ đậm | Font mặc định của Windows, nhiều độ đậm |
| Màu hệ thống Apple, chỉ tô màu khi nút đang bật | Tô màu cho đẹp |
| Khoảng cách theo bội số 4, góc bo đồng tâm | Khoảng cách mỗi chỗ một kiểu |
| Nhấn thì lún, mở thì bật kiểu lò xo, dưới 1 giây | Chuyển động chỉ để trang trí |

## Không dùng

Kiểu Android/Material, kiểu iOS cũ (thẻ trắng, dòng kẻ, chữ link xanh), quả cầu bóng 3D.


Icon và giao diện là tác phẩm tự vẽ bằng mã, lấy cảm hứng từ các trang thiết kế công khai của Apple; dự án không kèm tài nguyên nào của Apple.
