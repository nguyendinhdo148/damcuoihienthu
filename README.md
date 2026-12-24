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
| `album/` | Ảnh dọc, bao nhiêu cũng được, xếp theo tên file |
| `album_ngang/` | Ảnh ngang, hiện ngay dưới album |
| `so-album/` | Sổ album lật trang: `trang-00` bìa trước, các trang theo thứ tự, trang cuối là bìa sau |
| `save-the-date/` | Bảng Save the date. Tên file có ngày-tháng tiệc (vd. `1-nha-gai-03-01.jpg`) để tự ghép với buổi tiệc trong `config.js` |

Tên file đặt tùy ý. Nhận JPG, PNG, WebP; ảnh HEIC của iPhone cần đổi sang JPG.

`anh-goc/` không đưa lên git. Ảnh đã nén (`public/anh/`, `src/anh.json`) thì có.

## Gửi thiệp ghi tên từng khách
Thêm `?khach=` vào cuối link: `https://ten-trang/?khach=Anh Minh`
