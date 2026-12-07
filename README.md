# Thiệp cưới

```
npm install
npm run dev      # chạy thử
npm run build    # xuất ra dist/ để deploy (Vercel, Netlify, GitHub Pages)
```

## Sửa nội dung
Tên, ngày giờ, địa điểm, số điện thoại: `src/config.js`. Nhạc: `public/nhac.mp3`.

## Thay ảnh
Bỏ ảnh gốc vào `anh-goc/`, nặng bao nhiêu cũng được. Ảnh tự nén khi chạy `npm run dev` hoặc
`npm run build`. Nếu dev đang mở thì chạy thêm `npm run anh`.

| Thư mục trong `anh-goc/` | Dùng cho |
| --- | --- |
| `bia/` | 1 ảnh bìa, cũng là ảnh xem trước khi gửi link |
| `chu-re/`, `co-dau/` | 1 ảnh mỗi người |
| `album/` | Bao nhiêu ảnh cũng được, xếp theo tên file |
| `qr/` | 1 ảnh QR mừng cưới (ẩn khi trống: đặt `showEmptyFrames: false` trong `src/config.js`) |

Tên file đặt tùy ý. Nhận JPG, PNG, WebP; ảnh HEIC của iPhone cần đổi sang JPG.

`anh-goc/` không đưa lên git. Ảnh đã nén (`public/anh/`, `src/anh.json`) thì có.

## Gửi thiệp ghi tên từng khách
Thêm `?khach=` vào cuối link: `https://ten-trang/?khach=Anh Minh`
