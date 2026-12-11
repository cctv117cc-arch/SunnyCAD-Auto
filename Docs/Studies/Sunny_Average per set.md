# Tài liệu cho trang tính toán  Average per set  CAD- Average per set 
tài liệu thiết kế chi tiết màn hình tính toán  `Average per set `

## Lịch sử thay đổi
- V0.1 07/11/2026: tạo trang tính toán dựa theo excel đã có xx

## Danh sách các màn hình
- Tôi muốn tạo trang có multi sheet để thuận tiện tính toán như multi sheet trong excel như sau:
- Sheet1 Average: cho phép tính toán cơ bản từ bất kể đơn vị yard hay inch, số lượng sản phẩm nhập vào cuối cùng cho ra kết quả trung bình từ các thông số đã nhập
- Sheet2 Ratio: cho phép chia nhỏ tỉ lệ các size ban đầu thành các tỉ lệ nhỏ hơn có tổng bằng tỉ lệ ban đầu 
- Sheet3 Roundup stripe : tính làm tròn và số lượng repeat từ bất kể đơn vị yard hay inch
## Chi tiết thiết kế

### Logic tính toán chung

- Các kết quả tính toán sẽ được làm tròn đến 4 chữ số sau thập phân
- Ngoại trừ sheet 2: trong trang này hầu như toàn số nguyên nên chú ý lược bỏ các số 0 không cần thiết 

### Danh sách các mục trên  màn hình và cách xử lý của từng sheet

#### Sheet1 Average 

##### Sheet1 Average các mục hiển thị trên màn hình 

| No | Id | Text | Type | IsRequired | I/O | Description |
| --- | --- | --- | --- | --- | --- | --- |
| 1. Vùng nhập số lượng cần |  |  |  |  |  |  |
| 1.1 | NumberOfUnit | Số lượng cần tính | number | x | I |  |
| 2. Vùng input thông tin |  |  |  |  |  | Mặc định có ít nhất 1 cụm thông tin bên dưới. <br >Số lượng sẽ được xác định mặc định là 8 dòng|
| 2.1 | yard | Độ dài đơn vị yard | number |  | I | Giá trị mặc định: 0 |
| 2.2 | inch | Độ dài đơn vị inch | number |  | I | Giá trị mặc định: 0 |
| 2.3 | P32 | Phần hệ 32 | number |  | I | Giá trị mặc định: 0 |
| 2.4 | Ratio (set) | Số lượng cần tính | number | x | I | Giá trị mặc định: 0 |
| 2.5 | Number Of Layer | Số lượng Layer | number | x | I | Giá trị mặc định: 1 |
| 2.6 | Length of Marker | Độ dài marker đơn vị  yard | number |  | O | Giá trị mặc định: 0 |
| 2.7 | Length of Marker per set | Độ dài trung bình một set của marker đơn vị  yard  | number |  | O | Giá trị mặc định: 0 |
| 2.8 | Length of Marker*Layer| Độ dài tích số lớp với độ dài marker đơn vị yard | number |  | O | Giá trị mặc định: 0 |
| 3. Vùng tính toán tổng |  |  |  |  |  | Kết quả tính tổng của vùng 3 |
| 3.1| Total (set) | tổng số lượng set | number |  | O | Giá trị mặc định: 0 |
| 3.2| Total (yard) | tổng độ dài đơn vị yard| number |  | O | Giá trị mặc định: 0 |
| 3.2| Average per set | tổng độ dài đơn vị yard| number |  | O | Giá trị mặc định: 0 |

##### Sheet1 Average Chi tiết xử lý đối tượng
1. `yard` hoặc `inch` hoặc `P32` hoặc `Ratio (set)` hoặc `Number Of Layer` thay đổi giá trị bắt đầu tính toán 
- `Length of Marker` = `yard` +(`inch`+ `P32`/ 32)/36
- `Length of Marker per set` = `Length of Marker`/`Ratio (set)`
- `Length of Marker*Layer` = `Length of Marker` * `Number Of Layer`
- `Total (set)` là  tổng của tất cả các giá trị  : `Ratio (set)` * `Number Of Layer`
- `Total (yard)` là  tổng của tất cả các giá trị: `Length of Marker*Layer` 
- `Average per set ` = `Total (yard)`/ `Total (set)`

#### Sheet2 Ratio

##### Sheet2 Ratio các mục hiển thị trên màn hình 

| No | Id | Text | Type | IsRequired | I/O | Description |
| --- | --- | --- | --- | --- | --- | --- |
| 1. Vùng nhập số lượng cần |  |  |  |  |  |  |
| 1.1 | Column | Số lượng cần tính  theo dòng | number | x | I |  |
| 1.2 | Row | Số lượng cần tính theo cột | number | x | I |  |
| 2. Vùng input thông tin |  |  |  |  |  | Mặc định có ít nhất 1 cụm thông tin bên dưới. <br >Số lượng cần tính sẽ được xác định mặc định là 4 dòng , Số lượng cần tính theo cột 8 size từ XS đến 4XL , và mặc định có một dòng để nhập tỉ lệ size gốc, 3 dòng sau là nhập vào để chia nhỏ tỉ lệ size gốc  và sẽ có tổng ở dưới cùng cột đó <br > cho phép nhập lại tên ID cho phù hợp|
| 2.1 | XS| Ratio size XS | number |  | I | Giá trị mặc định: 0 |
| 2.2 | S | Ratio size S | number |  | I | Giá trị mặc định: 0 |
| 2.3 | M | Ratio size M | number |  | I | Giá trị mặc định: 0 |
| 2.4 | L | Ratio size L | number |  | I | Giá trị mặc định: 0 |
| 2.5 | XL| Ratio size XL | number |  | I | Giá trị mặc định: 0 |
| 2.6 | XXL| Ratio size XXL | number |  | I | Giá trị mặc định: 0 |
| 2.7 | 3XL| Ratio size 3XL | number |  | I | Giá trị mặc định: 0 |
| 2.8 | 4XL| Ratio size 4XL | number |  | I | Giá trị mặc định: 0 |
| 2.9 | Số lớp| số lớp tất cả các size dòng đó| number |  | O | Giá trị mặc định: 1 |
| 3. Vùng tính toán tổng |  |  |  |  |  | Kết quả tính tổng của vùng 3 |
| 3.1 | Tổng số cái| tổng số lượng tất cả các size dòng đó| number |  | O | Giá trị mặc định: 0 |
| 3.2 | Tổng số cáixsố lớp| tổng số lượng tất cả các size dòng đó nhân với số lớp dòng đó| number |  | O | Giá trị mặc định: 0 |
| 3.3 | Tổng size XS| Tổng Ratio size XS | number |  | O | Giá trị mặc định: 0 |
| 3.4 | Tổng size S | Tổng Ratio size S | number |  | O | Giá trị mặc định: 0 |
| 3.5 | Tổng size M | Tổng Ratio size M | number |  | O | Giá trị mặc định: 0 |
| 3.6 | Tổng size L | Tổng Ratio size L | number |  | O | Giá trị mặc định: 0 |
| 3.7 | Tổng size XL| Tổng Ratio size XL | number |  | O | Giá trị mặc định: 0 |
| 3.8 | Tổng size XXL| Tổng Ratio size XXL | number |  | O | Giá trị mặc định: 0 |
| 3.9 | Tổng size 3XL| Tổng Ratio size 3XL | number |  | O | Giá trị mặc định: 0 |
| 3.10 | Tổng size 4XL| Tổng Ratio size 4XL | number |  | O | Giá trị mặc định: 0 |
##### Sheet2 Ratio Chi tiết xử lý đối tượng

1. Khi bất cứ input nào thay đổi, bắt đầu tính toán dựa theo công thưc sau
-`Tổng số cái` = tổng tất cả các size hàng đó
-`Tổng số cáixsố lớp`=`Tổng số cái` dòng đó nhân với `Số lớp` dòng đó
-`Tổng size XS`= tổng cột size XS trừ cột tỉ lệ gốc, tương tự với tất cả các size còn lại
#### Sheet3 Roundup stripe 

##### Sheet3 Roundup stripe các mục hiển thị trên màn hình 

| No | Id | Text | Type | IsRequired | I/O | Description |
| --- | --- | --- | --- | --- | --- | --- |
| 1. Vùng nhập số lượng cần |  |  |  |  |  |  |
| 1.1 | NumberOfUnit | Số lượng cần tính | number | x | I |  |
| 2. Vùng input thông tin |  |  |  |  |  | Mặc định có ít nhất 1 cụm thông tin bên dưới. <br >Số lượng sẽ được xác định mặc định là 8 dòng|
| 2.1 | yard | Độ dài đơn vị yard | number |  | I | Giá trị mặc định: 0 |
| 2.2 | inch | Độ dài đơn vị inch | number |  | I | Giá trị mặc định: 0 |
| 2.3 | P32 | Phần hệ 32 | number |  | I | Giá trị mặc định: 0 |
| 2.4 | Repeat| Độ dài 1 repeat đơn vị inch| number |  | I | Giá trị mặc định: 0 hoặc bằng repeat nhập trước đó|
| 3.  Vùng tính toán tổng |  |  |  |  |  | Kết quả tính tổng của vùng 3 |
| 3.1 | Total by inch| Tổng Độ dài đơn vị inch | number |  | O | Giá trị mặc định: 0 |
| 3.2 | Total of repeat | tổng repeat dự theo tổng độ dài đơn vị inch | number |  | O | Giá trị mặc định: 0 |
| 3.3 | Roundup by inch | Tổng Độ dài đơn vị inch đã làm tròn | number |  | O | Giá trị mặc định: 0 |
| 3.4 | Roundup plus| Tổng Độ dài đơn vị inch đã làm tròn cộng thêm 1 repeat | number |  | O | Giá trị mặc định: 0 |

##### Sheet3 Roundup stripe Chi tiết xử lý đối tượng
1. `yard` hoặc `inch` hoặc `P32` thay đổi giá trị bắt đầu tính toán 
- `Total by inch` = `yard` +(`inch`+ `P32`/ 32)/36
- `Total of repeat`=roundup(`Total by inch`/`Repeat`)
- `Roundup by inch`=`Total by inch`*`Total of repeat`
- `Roundup plus`= `Roundup by inch`+`Repeat`

