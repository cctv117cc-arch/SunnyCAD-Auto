# SCREEN DESIGN: Trang Chủ (Calculator Portal)
- **Route / Folder**: `/` (`index.html`)
- **Current Version**: `v1.0.0`
- **Related Files**: `index.html`, `wwwroot/css/common.css`, `wwwroot/css/home/style.css`, `wwwroot/js/common.js`, `wwwroot/js/home/app.js`

---

## 1. Version History (Lịch sử thay đổi Trang chủ)

### [v1.0.0] - 2026-12-18
- **Thay đổi**: Khởi tạo thiết kế chuẩn cho Trang chủ (Portal) và hệ thống file dùng chung (`common.css`, `common.js`).

---

## 2. Cấu trúc UI & Thành phần (Layout & Components)
- **Header (Dùng chung toàn site)**:
  - Bên trái: Logo + Tên thương hiệu web công cụ tính toán (bấm vào quay về `index.html`).
  - Bên phải: Menu điều hướng nhanh, nút chuyển đổi giao diện **Dark / Light Mode** (icon Mặt trời / Mặt trăng), nút Hamburger mở menu trên Mobile.
- **Hero & Search Section**:
  - Tiêu đề ngắn gọn giới thiệu bộ công cụ tính toán trực tuyến miễn phí.
  - **Thanh tìm kiếm nhanh (Live Search Input)**: Cho phép gõ từ khóa để lọc tức thì danh sách các công cụ bên dưới theo tên hoặc mô tả.
  - **Bộ lọc danh mục (Category Pills)**: Ví dụ: `Tất cả`, `Tài chính`, `Tiện ích`, `Sức khỏe`...
- **Tools Grid (Danh sách công cụ)**:
  - Hiển thị dạng lưới Responsive (3 cột trên Desktop, 2 cột trên Tablet, 1 cột trên Mobile).
  - Mỗi **Tool Card** gồm: Icon đại diện, Tên công cụ, Mô tả ngắn (tối đa 2 dòng), Nhãn danh mục (Badge), và hiệu ứng hover nổi nhẹ. Bấm vào toàn bộ Card sẽ điều hướng sang `<ten-man-hinh>/index.html`.
- **Footer (Dùng chung toàn site)**:
  - Thông tin bản quyền, ghi chú miễn trừ trách nhiệm (nếu là công cụ tài chính/sức khỏe).

---

## 3. Danh sách màn hình con đang liên kết (Active Routes)
- *(Chưa có màn hình con — sẽ tự động cập nhật danh sách tại đây khi tạo thêm các màn hình tính toán mới)*.

