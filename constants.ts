import type { CustomizationOption, CustomizationState } from './types';

export const SIDEBAR_OPTIONS: CustomizationOption[] = [
  {
    title: 'Loại ảnh',
    options: ['Toàn thân', 'Nửa người', 'chân dung Đặc tả', 'chân dung đầu'],
    type: 'buttons',
  },
  {
    title: 'Giới tính',
    options: ['Nữ', 'Nam'],
    type: 'buttons',
  },
  {
    title: 'Biểu cảm',
    options: ['Như gốc', 'Mỉm cười', 'Nghiêm túc'],
    type: 'buttons',
  },
  {
    title: 'Tỷ lệ khung hình',
    options: ['3:2', '4:3', '1:1', '16:9', '9:16'],
    type: 'list',
  },
  {
    title: 'Tư thế',
    options: ['Đứng thẳng', 'Ngồi', 'Đi bộ', 'Tạo dáng thời trang', 'Nhìn qua vai'],
    type: 'list',
  },
  {
    title: 'Bối cảnh',
    options: [
      'Sân trường',
      'Phòng học',
      'Sân banh',
      'Sân bay',
      'Phòng Studio',
      'Căn tin trường học',
      'Quán Cà Phê',
      'Cầu thang trường học',
      'Doanh trại quân đội nhân dân Việt Nam',
      'Hàng lang trường học',
      'Trước cổng trường',
    ],
    type: 'list',
  },
  {
    title: 'Thời tiết',
    options: ['Nắng đẹp', 'Mây mù', 'Hoàng hôn', 'Bình minh'],
    type: 'list',
  },
  {
    title: 'Ánh sáng',
    options: ['Ánh sáng tự nhiên', 'Ánh sáng studio', 'Đèn neon', 'Ánh sáng vàng ấm'],
    type: 'list',
  },
   {
    title: 'Đạo cụ',
    options: [
      'Không có',
      'Ba lô học sinh',
      'Sách vở',
      'Laptop',
      'Máy ảnh',
      'Tai nghe',
      'Bóng rổ',
      'Cầu Lông',
      'Vợt Pickleball',
      ' Súng Ak',
    ],
    type: 'list',
  },
  {
    title: 'Góc máy',
    options: ['Ngang tầm mắt', 'Góc thấp', 'Góc cao', 'Chụp cận cảnh'],
    type: 'list',
  },
  {
    title: 'Hiệu ứng ảnh',
    options: ['Không có', 'Cổ điển (Vintage)', 'Đen trắng', 'Nâu đỏ (Sepia)', 'Technicolor', 'Film Noir'],
    type: 'list',
  },
];

export const INITIAL_CUSTOMIZATIONS: CustomizationState = SIDEBAR_OPTIONS.reduce((acc, section) => {
  acc[section.title] = section.options[0];
  return acc;
}, {} as CustomizationState);

INITIAL_CUSTOMIZATIONS['Lời nhắc tùy chỉnh'] = '';