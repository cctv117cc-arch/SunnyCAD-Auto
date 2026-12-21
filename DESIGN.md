# SCREEN DESIGN: Trang Chủ (Calculator Portal)
- **Route / Folder**: `/` (`index.html`)
- **Current Version**: `v1.0.2`
- **Related Files**: `index.html`, `wwwroot/css/common.css`, `wwwroot/css/home/style.css`, `wwwroot/js/common.js`, `wwwroot/js/home/app.js`

---

## 1. Version History (Lịch sử thay đổi Trang chủ)

### [v1.0.0] - 2026-12-18
- **Thay đổi**: Khởi tạo thiết kế chuẩn cho Trang chủ (Portal) và hệ thống file dùng chung (`common.css`, `common.js`).
### [v1.0.2]
- **Thay đổi**: Làm mới trang chủ và thêm route `averager/averager-per-sheet.html`.
---

## Giá trị chung
- `tên-thương-hiệu` là "sunnytools"

## 2. Cấu trúc UI & Thành phần (Layout & Components)
- **Header (Dùng chung toàn site)**:
  - Bên trái: Logo + `tên-thương-hiệu`(bấm vào quay về `index.html`).
  - Bên phải:
    + Menu điều hướng nhanh gồm: `Average` (`averager/averager-per-sheet.html`) và `About us` (`#about`).
    + Nút chuyển đổi giao diện **Dark / Light Mode** (icon Mặt trời / Mặt trăng)
    + Nút Hamburger mở menu trên Mobile.
- **Hero**:
  - Tiêu đề ngắn gọn: "Tính toán là đơn giản"
- **Footer (Dùng chung toàn site)**:
  - Bên trái: nút chuyển đổi tiếng Anh/tiếng Việt.
  - Giữa: `tên-thương-hiệu`
  - Bên phải: Thông tin bản quyền

---

## 3. Danh sách màn hình con đang liên kết (Active Routes)
- `averager/averager-per-sheet.html` — Average per sheet (Average, Ratio, Roundup stripe).

