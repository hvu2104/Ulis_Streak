# 🏠 U Homespace — Thử Thách 7 Ngày Gắn Kết

Module "Thử thách gia đình 7 ngày" — Dự án cuối kỳ Nhóm 6.

## 📁 Cấu trúc thư mục

```
Ulis_Streak/
├── index.html   ← Trang chính
├── style.css    ← Toàn bộ CSS (Pastel, Glassmorphism, Animation)
├── app.js       ← Logic JavaScript (Streak, Confetti, Modal, localStorage)
└── README.md    ← File này
```

## 🚀 Chạy trên máy local

Chỉ cần mở file `index.html` bằng trình duyệt (Chrome/Edge/Firefox). **Không cần server, không cần cài đặt gì thêm.**

## 🌐 Deploy lên GitHub Pages

1. Tạo repository mới trên GitHub (ví dụ: `u-homespace-challenge`).
2. Push toàn bộ 3 file (`index.html`, `style.css`, `app.js`) vào nhánh `main`.
3. Vào **Settings → Pages → Source** → chọn `main` branch, thư mục `/ (root)`.
4. Nhấn **Save**. GitHub sẽ cấp URL dạng: `https://<username>.github.io/u-homespace-challenge/`

> ⚠️ Tất cả đường dẫn đã dùng `./` (relative path) nên GitHub Pages nhận diện ngay.

## ✨ Tính năng

| Tính năng | Mô tả |
|---|---|
| 7 card nhiệm vụ | Mỗi ngày 1 thẻ, tự động sáng/mờ theo tiến trình |
| Progress Bar | Thanh tiến độ % với điểm mốc ngày 1, 4, 7 |
| Streak System | Đếm chuỗi ngày liên tiếp, reset nếu > 48h |
| Badges | 3 huy hiệu: Mầm Xanh (1), Hướng Dương (4), Gia Đình Vàng (7) |
| Điểm tích lũy | Cộng điểm mỗi ngày + bonus khi đạt cột mốc |
| Confetti 🎉 | Pháo giấy xuất hiện khi hoàn thành ngày 7 |
| localStorage | Dữ liệu không mất khi reload trang |
| Responsive | Hoạt động tốt trên mobile và desktop |

## 🎨 Bảng màu

- **Cam san hô** `#f4845f` — màu chủ đạo
- **Xanh bạc hà** `#88c9bf` — accent phụ
- **Vàng mật ong** `#f7c59f` — điểm nhấn
- **Đỏ nhẹ** `#e07070` — cảnh báo / highlight
