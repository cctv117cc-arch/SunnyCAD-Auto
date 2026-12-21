# Tài liệu thiết kế

|||
| :-------- | :-------- |
| **Nhóm màn hình** | Averager |
| **Tên màn hình** | Averager Per Sheet |

## Lịch sử thay đổi
1. v0.1; Người tạo: HienND; Nội dung: tạo tài liệu màn hình

---

## Tổng quan

### Mục đích
Tính toán mức độ tiêu hao sơ đồ cắt, tỉ lệ phân bổ kích cỡ.


## Mô tả nghiệp vụ

### Mô tả chức năng
1. Average sử dụng để tính abc
2. Ratio sử dụng để tính abc
3. Roundup stripe sử dụng để tính abc

### Cấu trúc màn hình
Header vào footer kế thừa từ `DESIGN.md`. Phần chính của màn hình gồm 3 tab
1. **Average**: Marker Information
2. **Ratio**: Size Ratio Split
3. **Roundup stripe**: Roundup stripe

## Bố cục màn hình

### Hình ảnh màn hình

## Định nghĩa các trường trên màn hình

### 1. Công cụ chung

| Phân loại | STT | ID | Tên | Loại | Định dạng | Nội dung | I/O | Bắt buộc | Loại ký tự | Độ dài tối đa | Giá trị mặc định | Trạng thái hiện thị | Visiable | Ghi chú |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | | | Khu vực nút bấm | | | | | | | | | | | |
| | 1 | `average-tab` | Average | Button | | | | | | | | Active | Hiện thị | Mở `average-tab` |
| | 2 | `ratio-tab` | Ratio | Button | | | | | | | | Active | Hiện thị | Mở tab `ratio-tab` |
| | 3 | `roundup-tab` | Roundup stripe | Button | | | | | | | | Active | Hiện thị | Mở tab `roundup-tab` |
| | 4 | `reset` | Reset sample | Button | | | | | | | | Active | Hiện thị | Xóa toàn bộ sample |


### 2. Tab `Average`
| Phân loại | STT | ID | Tên | Loại | Định dạng | Nội dung | I/O | Bắt buộc | Loại ký tự | Độ dài tối đa | Giá trị mặc định | Enable | Visiable | Ghi chú |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | | average-table | Khu vực bảng nhập liệu | Table | | | | | | | | | | Số lượng dòng ban đầu = 8. Nếu nhiều hơn 10 dòng thì hiện scroll dọc |
| | 1.1 | | # | Label | | | O | | | | | Active | Hiện thị | Bắt đầu từ 1, tự tăng/giảm mỗi khi thêm hoặc xóa 1 dòng |
| | 1.2 | `yard` | Yard | Textbox | Number | | I | | | | | Active | Hiện thị | |
| | 1.3 | `inch` | Inch | Textbox | Number | | I | | | | | Active | Hiện thị | |
| | 1.4 | `p32` | P32 | Textbox | Number | | I | | | | | Active | Hiện thị | |
| | 1.5 | `ratio` | Ratio (set) | Textbox | Number | | I | | | | | Active | Hiện thị | |
| | 1.6 | `number-of-layer` | Number of Layers | Textbox | Number | | I | | | | | Active | Hiện thị | placeholder = 1|
| | 1.7 | `maker-length` | Marker Length<br>*(yard)* | Label | | | O | | | | | Active | Hiện thị | |
| | 1.7 | `maker-length-per-set` | Marker Length per Set<br>*(yard/set)* | Label | | | O | | | | | Active | Hiện thị | |
| | 1.8 | `maker-length-x-layers` | Marker Length × Layers<br>*(yard)* | Label | | | O | | | | | Active | Hiện thị | |
| 2 | | | Vùng button thêm, xóa dòng | | | | | | | | | | | |
| | 2.1 | `add-average-btn` | Thêm dòng | Button | | | | | | | | Active | Hiện thị | Thêm 1 dòng vào `average-table` |
| | 2.2 | `remove-average-btn` | Xóa dòng | Button | | | | | | | | Active | Hiện thị | Xóa dòng cuối của `average-table` |
| 3 | | | Vùng tổng | | | | | | | | | | | |
| | 3.1 | `total-set` | Total (Sets)<br> 0<br>*Total ratio × number of layers*| Label| | | O | | | | | | | Tổng c |
| | 3.1 | `total-yard` | Total (Yards)<br> 0<br>*Total marker length × layers* | Label| | | O | | | | | | | |
| | 3.1 | `total-average` | Average per set<br> 0<br>*Yards per set · Total yards / Total sets* | Label| | | O | | | | | | | |
| 4 | | | Vùng giải thích | | | | | | | | | | | |
| | 4.1 | | Marker Length = yard + (inch + P32 / 32) / 36 <br> Marker Length per Set = Marker Length / Ratio (set) <br> Marker Length × Layers = Marker Length × Number of Layers | Label| | | O | | | | | | | |

### 3. Tab `Ratio`

| Phân loại | STT | ID | Tên | Loại | Định dạng | Nội dung | I/O | Bắt buộc | Loại ký tự | Độ dài tối đa | Giá trị mặc định | Enable | Visiable | Ghi chú |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | |  | Vùng định nghĩa header | Table | | | | | | | | | | |
| | 1.1 | | Row | Label | | | O | | | | | Active | Hiện thị | |
| | 1.2 | `first-header` | XS | TextBox | | | I | | | | | Active | Hiện thị | |
| | 1.3 | `second-header` | S | TextBox | | | I | | | | | Active | Hiện thị | |
| | 1.4 | `third-header` | M | TextBox | | | I | | | | | Active | Hiện thị | |
| | 1.5 | `fourth-header` | L | TextBox | | | I | | | | | Active | Hiện thị | |
| | 1.6 | `fifth-header` | XL | TextBox | | | I | | | | | Active | Hiện thị | |
| | 1.7 | `sixth-header` | XXL | TextBox | | | I | | | | | Active | Hiện thị | |
| | 1.8 | `seventh-header` | 3XL | TextBox | | | I | | | | | Active | Hiện thị | |
| | 1.9 | `eight-header` | 4XL | TextBox | | | I | | | | | Active | Hiện thị | |
| | 1.10 | | Layers | TextBox | | | I | | | | | Active | Hiện thị | |
| | 1.11 | | Total Pieces | Label | | | O | | | | | Active | Hiện thị | |
| | 1.12 | | Total Pieces × Layers | Label | | | O | | | | | Active | Hiện thị | |
| 2 | | `data-divison` | Vùng định nghĩa body | Table | | | | | | | | | | Số lượng dòng ban đầu = 4. |
| | 2.1 | `row-name` | Row | Label | | | O | | | | | Active | Hiện thị | `row-name` dòng đầu tiên = "Base Ratio" dòng này mặc định ko thể xóa.<br> Các dòng sau `row-name` = "Split x", x tăng từ 1, mỗi khi thêm/xóa dòng tính lại x |
| | 2.2 | `first-body` | | TextBox | | | I | | | | | Active | Hiện thị | |
| | 2.3 | `second-body` | | TextBox | | | I | | | | | Active | Hiện thị | |
| | 2.4 | `third-body` | | TextBox | | | I | | | | | Active | Hiện thị | |
| | 2.5 | `fourth-body` | | TextBox | | | I | | | | | Active | Hiện thị | |
| | 2.6 | `fifth-body` | | TextBox | | | I | | | | | Active | Hiện thị | |
| | 2.7 | `sixth-body` | | TextBox | | | I | | | | | Active | Hiện thị | |
| | 2.8 | `seventh-body` | | TextBox | | | I | | | | | Active | Hiện thị | |
| | 2.9 | `eight-body` | | TextBox | | | I | | | | | Active | Hiện thị | |
| | 2.10 | `layers` | | TextBox | | | I | | | | | Active | Hiện thị | placeholder = 1 |
| | 2.11 | `total-pieces` | | Label | | | O | | | | | Active | Hiện thị | |
| | 2.12 | `total-piece-x-layers` |  | Label | | | O | | | | | Active | Hiện thị | |
| 3 | |  | Vùng định nghĩa footer | Table | | | | | | | | | | |
| | 3.1 | | Split Total | Label | | | O | | | | | Active | Hiện thị | |
| | 3.2 | `first-footer` | | TextBox | | | I | | | | 0 | Active | Hiện thị | Tổng của `first-body` |
| | 3.3 | `second-footer` | | TextBox | | | I | | | | 0 | Active | Hiện thị | Tổng của `second-body`  |
| | 3.4 | `third-footer` | | TextBox | | | I | | | | 0 | Active | Hiện thị | Tổng của `third-body`  |
| | 3.5 | `fourth-footer` | | TextBox | | | I | | | | 0 | Active | Hiện thị | Tổng của `fourth-body`  |
| | 3.6 | `fifth-footer` | | TextBox | | | I | | | | 0 | Active | Hiện thị | Tổng của `fifth-body`  |
| | 3.7 | `sixth-footer` | | TextBox | | | I | | | | 0 | Active | Hiện thị | Tổng của `sixth-body`  |
| | 3.8 | `seventh-footer` | | TextBox | | | I | | | | 0 | Active | Hiện thị | Tổng của `seventh-body`  |
| | 3.9 | `eight-footer` | | TextBox | | | I | | | | 0 | Active | Hiện thị | Tổng của `eight-body`  |
| | 3.10 | | | | | | | | | | | | Hiện thị | |
| | 3.11 | | | | | | | | | | | | Hiện thị | |
| | 3.12 | | | | | | | | | | | | Hiện thị | |
| 4 | | | Vùng button thêm, xóa dòng | | | | | | | | | | | |
| | 4.1 | `add-btn` | Thêm dòng | Button | | | | | | | | Active | Hiện thị | Thêm 1 dòng vào `data-divison` |
| | 4.2 | `remove-btn` | Xóa dòng | Button | | | | | | | | Active | Hiện thị | Xóa dòng cuối của `data-divison` |

### 4. Tab `Roundup`
Mô tả sau

## Đặc tả tính năng

### Tổng quản quy trình xử lý và các lưu ý đặc biệt
* Với các input = number giá trị placeholder mặc định = 0, trừ các trường hợp được khai báo riêng. Loại bỏ spin button. Nhấn phím enter thì đi đến input tiếp theo.
* Kết quả tính toán được làm tròn lấy đến 4 chữ số sau thập phân. Loại bỏ các số 0 không cần thiết sau thập phân. Nếu kết quả là số nguyên thì ko hiện thị phần thập phân.
* Nếu kiểu dữ liệu là number khi tính toán giá trị mặc định sẽ = 0

### Quy trình xử lý chung

| STT | Tên mục / Điều kiện phát sinh | Xử lý nghiệp vụ |
| :--- | :--- | :--- |
| 1 | `average-tab` click | Mở tab `Average` |
| 2 | `ratio-tab` click | Mở tab `Ratio` |
| 3 | `roundup-tab` click | Mở tab `Roundup` |


### Xử lý 'Average' tab

| STT | Tên mục / Điều kiện phát sinh | Xử lý nghiệp vụ |
| :--- | :--- | :--- |
| 1 | `yard` thay đổi hoặc <br> `inch` thay đổi hoặc<br> `P32` thay đổi hoặc<br> `ratio` thay đổi hoặc<br> `number-of-layer` thay đổi hoặc | 1. `maker-length` = `yard` +(`inch`+ `P32`/ 32)/36<br> 2. `maker-length-per-set` = `maker-length`/`Ratio (set)`<br> 3.`maker-length-x-layers` = `maker-length` * `number-of-layer`<br> 4.`total-set` = Sum (`ratio` * `number-of-layer`)<br> 5.`total-yard`= Sum(`maker-length-x-layers`)<br> 6.`total-average` = `total-yard`/ `total-set` |
| 2 | `add-average-btn` click| 1. Thêm 1 dòng vào cuối `average-table` table |
| 3 | `remove-average-btn` click| 1. Xóa dòng cuối cùng của `average-table` table |

### Xử lý `Radio` tab

| STT | Tên mục / Điều kiện phát sinh | Xử lý nghiệp vụ |
| :--- | :--- | :--- |
| 1 | `first-body` thay đổi hoặc<br> `second-body` thay đổi hoặc<br>`third-body` thay đổi hoặc<br>`fourth-body` thay đổi hoặc<br>`fifth-body` thay đổi hoặc<br>`sixth-body` thay đổi hoặc<br>`seventh-body` thay đổi hoặc<br>`eight-body` thay đổi hoặc<br>`layers-body` thay đổi hoặc| 1. `total-pieces` = sum( `first-body` + `second-body`+ `third-body` + `fourth-body` + `fifth-body` + `sixth-body` + `seventh-body` + `eight-body`) của dòng đó<br> 2. `total-piece-x-layers` = `total-pieces` * `layers`<br> 3. `first-footer`= Sum(`first-body`)<br> 4. `second-footer`= Sum(`second-body`)<br> 5. `third-footer`= Sum(`third-body`)<br> 6. `fourth-footer`= Sum(`fourth-body`)<br> 7. `fifth-footer`= Sum(`fifth-body`)<br> 8. `sixth-footer`= Sum(`sixth-body`)<br> 9. `seventh-footer`= Sum(`seventh-body`)<br> 10. `eight-footer`= Sum(`eight-body`) |
