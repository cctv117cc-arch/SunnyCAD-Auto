# AGENTS.md

## Project Structure
```
SunProject/
├── wwwroot/ # Source code (HTML, CSS, JS)
│ ├── assets/ # Images, fonts, icons
│ ├── css/ # Stylesheets
│ ├── js/ # Scripts
├── .agents/skills/ # Agent skills (per-skill folders)
├── .codex/agents/ # Agent role definitions
├── Docs/ # Documents 
│   ├── <tên-màn-hình>
│       └── DESING.md
└── AGENTS.md # This file
```
## Project Rules
- Chỉ sử dụng thuần HTML5, CSS3 và Vanilla JavaScript (ES6+), không cài thêm framework frontend.
- Tổ chức mã nguồn theo kiến trúc đa màn hình (Multi-page) với cấu trúc thư mục bắt buộc như sau:
  + Trang chủ (Main/Portal): `index.html`, `css/common.css` (chứa biến màu sắc, reset, header/footer dùng chung), `css/home/style.css`, và `js/home/app.js`.
  + Mỗi màn hình chức năng nằm trong một thư mục riêng theo tên màn hình (dùng định dạng kebab-case, ví dụ: `tinh-lai-suat/`, `chuyen-doi-don-vi/`):
    * File HTML: `<ten-man-hinh>/index.html`
    * File CSS riêng: `wwwroot/css/<ten-man-hinh>/style.css`
    * File JS riêng: `wwwroot/js/<ten-man-hinh>/app.js` (và `wwwroot/js/<ten-man-hinh>/calculator.js` nếu có logic tính toán phức tạp)
- Quy tắc đường dẫn (Path rules):
  + Trong các file `<ten-man-hinh>/index.html`, luôn dùng đường dẫn tương đối `../` để nhúng file dùng chung và file riêng (ví dụ: `<link rel="stylesheet" href="../css/common.css">`, `<link rel="stylesheet" href="../css/<ten-man-hinh>/style.css">`, `<script src="../js/<ten-man-hinh>/app.js" defer></script>`).
  + Thanh điều hướng (Header/Menu) phải liên kết mượt mà giữa trang chủ (`../index.html`) và tất cả các màn hình con.


## Screen Design & Versioning Workflow (Quy trình quản lý phiên bản)
1. **Trước khi code**: Luôn đọc `DESIGN.md` (nếu sửa trang chủ) hoặc `<ten-man-hinh>/DESIGN.md` (nếu sửa màn hình con) để nắm rõ UI, công thức và ràng buộc hiện tại.
2. **Khi tạo màn hình mới**:
   - Tạo đầy đủ bộ 3 file: `<ten-man-hinh>/index.html`, `wwwroot/css/<ten-man-hinh>/style.css`, và `wwwroot/js/<ten-man-hinh>/app.js`.
   - Tự động cập nhật thêm thẻ (Card) điều hướng tới màn hình mới vào Trang chủ (`index.html`) và ghi log cập nhật vào `DESIGN.md` của Trang chủ.

# Quality Assurance & Verification
- Luôn áp dụng `$frontend-design` để tối ưu thẩm mỹ và `$web-design-guidelines` để đảm bảo Semantic HTML5, Responsive (Desktop & Mobile) và Accessibility.