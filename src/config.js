// TOÀN BỘ NỘI DUNG THIỆP NẰM Ở ĐÂY. Sửa file này là đủ.
// Mục nào không dùng thì để chuỗi rỗng '' là tự ẩn.
export default {
  // Link trang sau khi deploy, ví dụ 'https://thiencuoithu.vercel.app'.
  // Cần để hiện ảnh xem trước khi gửi qua Zalo / Facebook. Trên Vercel có thể để trống.
  siteUrl: '',

  groom: {
    name: 'Thanh Thiên',
    fullName: 'Châu Thanh Thiên',
    rank: 'Quý nam',
    parents: ['Châu Chí Thanh', 'Lê Thị Hồng Phượng'],
    address: 'KP. Phú Thịnh, P. Bình Phước, T. Đồng Nai',
    phone: '0855873979',
  },
  bride: {
    name: 'Hà Thu',
    fullName: 'Hà Thị Thu',
    rank: 'Trưởng nữ',
    parents: ['Hà Văn Tịnh', 'Nguyễn Thị Hà'],
    address: 'Thôn Dên Dên, X. Đồng Phú, T. Đồng Nai',
    phone: '0862976502',
  },

  // Ngày giờ chính, dùng cho đếm ngược và lịch (giờ Việt Nam)
  date: '2026-04-05T09:30',
  lunar: 'Nhằm ngày 18 tháng 02 năm Bính Ngọ',

  events: [
    {
      title: 'Lễ tân hôn',
      time: '09:30',
      place: 'Tư gia nhà trai',
      address: 'KP. Phú Thịnh, P. Bình Phước, T. Đồng Nai',
      map: '',
    },
    {
      title: 'Tiệc cưới',
      time: '11:00',
      place: 'Nhà hàng Thanh Hải',
      address: 'Đường Lý Thường Kiệt, P. Bình Phước, T. Đồng Nai',
      map: 'https://www.google.com/maps/search/?api=1&query=Nhà+hàng+Thanh+Hải+Đồng+Xoài+Bình+Phước',
    },
  ],

  // Khách xác nhận qua Zalo / gọi điện (không cần backend)
  rsvp: { zalo: '0855873979', deadline: '20/03/2026' },

  // Mục nào chưa có ảnh (bìa, cô dâu, chú rể, album, QR) thì hiện khung trống.
  // Đổi thành false để ẩn các mục đó.
  showEmptyFrames: true,

  // File nhạc trong thư mục public/. Để '' nếu không dùng nhạc.
  music: 'nhac.mp3',
}
