import { format, isValid } from 'date-fns';
// Hàm format an toàn, không bao giờ gây crash
export const formatDateSafe = (date: string | Date | undefined | null, dateFormat: string = 'dd/MM/yyyy') => {
  // 1. Kiểm tra null/undefined/rỗng
  if (!date) return 'N/A';

  // 2. Tạo đối tượng Date (nếu truyền vào string)
  const dateObj = date instanceof Date ? date : new Date(date);

  // 3. Kiểm tra xem Date có hợp lệ không (tránh lỗi Invalid time value)
  if (isNaN(dateObj.getTime())) {
    return 'Invalid Date';
  }

  // 4. Format
  return format(dateObj, dateFormat);
};
