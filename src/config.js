// TOÀN BỘ NỘI DUNG THIỆP NẰM Ở ĐÂY. Sửa file này là đủ.
// Mục nào không dùng thì để chuỗi rỗng '' là tự ẩn.
export default {
  // Link trang sau khi deploy, ví dụ 'https://thiencuoithu.vercel.app'.
  // Cần để hiện ảnh xem trước khi gửi qua Zalo / Facebook. Trên Vercel có thể để trống.
  siteUrl: '',

  bride: {
    name: 'Hiền Thu',
    saint: 'Maria', // tên thánh
    fullName: 'Vũ Phạm Hiền Thu',
    rank: 'Út nữ',
    parents: ['Ông Đaminh Vũ Quang Thiệp', 'Bà Maria Phạm Thị Hiếu'],
    address: 'KP. Tiến Hưng 2, P. Bình Phước, TP. Đồng Nai',
    phone: '0353099661',
  },
  groom: {
    name: 'Đại Đồng',
    saint: 'Phêrô',
    fullName: 'Nguyễn Đại Đồng',
    rank: 'Trưởng nam',
    parents: ['Ông Phêrô Nguyễn Văn Dương', 'Bà Maria Nguyễn Hồng Ngắm'],
    address: 'KP. Tiến Hưng 2, P. Bình Phước, TP. Đồng Nai',
    phone: '',
  },

  // Ngày giờ hôn lễ, dùng cho đếm ngược và lịch (giờ Việt Nam)
  date: '2027-01-02T04:45',
  lunar: 'Hôn lễ nhằm ngày 25 tháng 11 năm Bính Ngọ',

  // Câu Kinh Thánh dưới lịch. Để text: '' nếu không dùng.
  verse: { text: 'Sự gì Thiên Chúa đã phối hợp, loài người không được phân ly', ref: 'Mt 19,6' },

  // Các buổi lễ, tiệc. Ngày nào có ở đây thì được khoanh trên lịch.
  events: [
    {
      title: 'Hôn lễ',
      date: '2027-01-02',
      time: '04:45',
      place: 'Thánh đường nhà thờ Giáo xứ Tân Hưng',
      address: '',
      map: 'https://www.google.com/maps/search/?api=1&query=Nhà+thờ+Giáo+xứ+Tân+Hưng+ĐT741+Bình+Phước+Đồng+Nai',
    },
    {
      title: 'Tiệc nhà gái',
      icon: 'gai', // biểu tượng trên lịch: 'gai' (váy cưới), 'trai' (nơ)
      date: '2027-01-03',
      time: '11:00',
      place: 'Khuôn viên nhà thờ Giáo xứ Tân Hưng',
      address: 'Hẻm 145, ĐT741, KP. Tiến Hưng 2',
      map: 'https://www.google.com/maps/search/?api=1&query=Nhà+thờ+Giáo+xứ+Tân+Hưng+ĐT741+Bình+Phước+Đồng+Nai',
    },
    {
      title: 'Tiệc nhà trai',
      icon: 'trai',
      date: '2027-01-10',
      time: '11:00',
      place: 'Khuôn viên nhà thờ Giáo xứ Tân Hưng',
      address: 'Hẻm 145, ĐT741, KP. Tiến Hưng 2',
      map: 'https://www.google.com/maps/search/?api=1&query=Nhà+thờ+Giáo+xứ+Tân+Hưng+ĐT741+Bình+Phước+Đồng+Nai',
    },
  ],

  // Khách xác nhận qua Zalo / gọi điện (không cần backend)
  rsvp: { zalo: '0353099661', deadline: '' },

  // Mục nào chưa có ảnh (bìa, cô dâu, chú rể, album) thì hiện khung trống.
  // Đổi thành false để ẩn các mục đó.
  showEmptyFrames: true,

  // File nhạc trong thư mục public/. Để '' nếu không dùng nhạc.
  music: 'nhac.mp3',
}
