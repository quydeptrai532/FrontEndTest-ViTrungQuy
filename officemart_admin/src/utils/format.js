/**
 * Định dạng giá tiền theo kiểu Việt Nam: 1290000 -> "1.290.000 ₫"
 */
export function formatPrice(price) {
  return `${new Intl.NumberFormat('vi-VN').format(Number(price) || 0)} ₫`;
}

/**
 * Kiểm tra dữ liệu form sản phẩm trước khi gửi API.
 * Trả về object chứa thông báo lỗi theo từng trường (rỗng nếu hợp lệ).
 */
export function validateProductForm(form) {
  const errors = {};
  const trimmedName = (form.name ?? '').trim();

  if (trimmedName.length < 3 || trimmedName.length > 100) {
    errors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
  }

  if (!/^[A-Z]{3}-\d{4}$/.test(form.sku ?? '')) {
    errors.sku = 'SKU phải đúng định dạng ABC-1234 (3 chữ in hoa, gạch ngang, 4 chữ số)';
  }

  if (!form.category) {
    errors.category = 'Vui lòng chọn danh mục';
  }

  const priceNum = Number(form.price);
  if (form.price === '' || form.price === null || Number.isNaN(priceNum) || priceNum <= 0) {
    errors.price = 'Giá phải là số lớn hơn 0';
  }

  const stockNum = Number(form.stock);
  if (
    form.stock === '' ||
    form.stock === null ||
    Number.isNaN(stockNum) ||
    !Number.isInteger(stockNum) ||
    stockNum < 0
  ) {
    errors.stock = 'Tồn kho phải là số nguyên không âm';
  }

  return errors;
}
