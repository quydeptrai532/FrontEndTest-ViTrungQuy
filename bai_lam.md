# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 01
- **Họ tên:** Vi Trung Quý
- **Lớp:** (Điền lớp của bạn)
- **Link repository:** https://github.com/quydeptrai532/FrontEndTest-ViTrungQuy
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** (Điền sau khi commit P2)
- **Phiên bản Node.js (gõ `node -v`):** v22.18.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API ở chế độ chậm bằng lệnh: npm run api:cham
2. Mở trang /products trên trình duyệt.
3. Gõ từ khoá "ban" vào ô tìm kiếm (đợi gửi request 1: q=ban, API mất 2,5 giây để trả về).
4. Ngay sau khi request 1 được gửi, xoá và gõ nhanh từ khoá "chuot" (đợi gửi request 2: q=chuot, API chỉ mất 0,1 giây để trả về).
```

Kết quả hiển thị:

```text
Request "chuot" trả về trước sau 0,1 giây nên bảng hiển thị danh sách chuột. Khoảng 2,5 giây sau, request "ban" mới trả về và ghi đè dữ liệu lên bảng, khiến ô tìm kiếm đang là "chuot" nhưng danh sách lại hiển thị các sản phẩm có từ "ban".
```

Kết quả đúng:

```text
Danh sách sản phẩm trên màn hình phải luôn khớp với từ khoá mới nhất đang có trong ô tìm kiếm ("chuot"), không được bị kết quả của request cũ ("ban") trả về muộn hơn ghi đè.
```

#### b) Vì sao hook hiển thị sai

Hook `useProductSearch_ai.js` không huỷ request cũ khi các tham số (`q`, `category`, `status`, `page`) thay đổi do thiếu `AbortController` trong hàm dọn dẹp của `useEffect`. Vì vậy khi xảy ra tình trạng mạng chậm bất đồng bộ (*race condition*), request gửi trước nhưng phản hồi sau sẽ hoàn thành muộn hơn và gọi `setData`/`setTotal` ghi đè lên kết quả mới nhất.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết custom hook `useProductSearch` dùng `AbortController` để huỷ request cũ khi tham số đổi | Hook `useProductSearch` gọi `api.get('/products', { params, signal: controller.signal })` và return `() => controller.abort()` (`src/hooks/useProductSearch.js`) | Sửa | Cần kiểm tra thêm `axios.isCancel(err)` và `!controller.signal.aborted` trước khi gọi `setLoading(false)` hoặc `setError` để tránh lỗi huỷ request hiển thị lên giao diện | Chạy `npm run api:cham`, gõ `"ban"` rồi đổi sang `"chuot"`: tab Network báo request `"ban"` bị `(canceled)`, danh sách giữ nguyên kết quả `"chuot"` |
| 2 | Hướng dẫn đồng bộ ô tìm kiếm debounce 400ms với `useSearchParams` khi bấm Back/Forward | Dùng `useEffect` lắng nghe `searchParams` để cập nhật `searchInput` và `setTimeout` 400ms để gọi `setSearchParams` (`src/pages/ProductListPage.jsx`) | Giữ & Sửa | Cần so sánh `searchInput.trim() !== urlQ` trước khi gọi `setSearchParams` để khi bấm Back/Forward không bị đẩy ngược lại trang 1 | Gõ `"ban"` liên tục chỉ gửi 1 request sau 400ms; đổi filter rồi bấm Back trình duyệt, ô input và danh sách đồng bộ đúng theo URL |

## Ghi chú (không tính điểm)

- **Từ khoá chỉ có khoảng trắng:** Dùng `.trim()` trước khi đồng bộ lên URL và gửi lên API, tránh gửi `q=%20%20` gây lọc sai hoặc làm bẩn URL.
- **Số trang trên URL không hợp lệ (`page=-3`, `page=0`, `page=abc`, `page=999`):** Hàm `parsePage` ép các giá trị không phải số nguyên dương về `1`. Khi API trả về `total > 0` mà `urlPage > totalPages` (ví dụ `page=999`), trang tự động `replace` URL về `totalPages` để hiển thị trang cuối hợp lệ thay vì bảng trống.
