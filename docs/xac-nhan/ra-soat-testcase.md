# Đối chiếu test case với mã nguồn bộ kiểm thử Race Condition K15

- **Người thực hiện:** Nguyễn Đức Tín
- **Ngày đối chiếu:** 29/11/2026
- **Đối tượng đối chiếu:** Bộ kiểm thử Concurrency/Race (K15) cho Cal.com v6.2.0.
- **Phạm vi:** 20 test case (TC-01 đến TC-20), tương ứng với 20 scenario (S1 đến S20).
- **Cách làm:** Đối chiếu từng test case trong bảng đặc tả với dữ liệu đầu vào, kết quả mong đợi và invariant được triển khai trong mã nguồn. Kiểm tra xem scenario có sử dụng đúng số lượng request, thời gian đặt lịch, loại event và điều kiện tranh chấp hay không; đồng thời đánh giá các assertion trong hàm `verify()` có kiểm tra đầy đủ kết quả HTTP và trạng thái dữ liệu trong database hay không.
- **Giới hạn:** Đây là kết quả rà soát mức độ tương ứng giữa đặc tả và mã nguồn. Những test case được đánh giá "Khớp một phần" vẫn có thể phát hiện lỗi concurrency, nhưng chưa xác nhận đầy đủ tất cả điều kiện kết quả mong đợi.

## Kết quả

| Test case | Scenario | Dữ liệu đầu vào | Kết quả mong đợi | Invariant | Đánh giá |
|---|---|---|---|---|---|
| TC-01 | S1 | 10 người cùng đặt một slot k15-30 | Đúng 1 request HTTP 200, 9 request HTTP 409 | I1 | Khớp một phần |
| TC-02 | S2 | 10 request có thời gian bắt đầu lệch nhau 3 phút, event 30/60 phút | Chỉ có đúng 1 booking active, không có booking chồng lấn | I1 | Khớp một phần |
| TC-03 | S3 | 6 người cùng đặt event seated có sức chứa 3 ghế | Đúng 3 request thành công, tổng số ghế không vượt quá 3 | I2, I2b | Khớp một phần |
| TC-04 | S4 | Có sẵn 1 người đặt, thêm 6 request tranh chấp | Đúng 2 request thành công, tổng số ghế không vượt sức chứa | I2, I2b | Khớp |
| TC-05 | S5 | 10 request đặt event yêu cầu xác nhận | Chỉ có đúng 1 booking pending, các request còn lại bị từ chối | I3 | Khớp một phần |
| TC-06 | S6 | 5 lệnh đổi lịch cùng một booking | Đúng 1 lệnh đổi lịch thành công, chỉ có 1 booking con còn hiệu lực | I4 | Khớp một phần |
| TC-07 | S7 | 1 lệnh hủy và 1 lệnh đổi lịch cùng một booking | Hai lệnh không được đồng thời thành công | I5 | Khớp một phần |
| TC-08 | S8 | 8 người đặt 8 giờ khác nhau trong cùng ngày | Chỉ có đúng 1 request thành công theo giới hạn booking/ngày | I6 | Khớp một phần |
| TC-09 | S9 | 2 booking đổi lịch sang cùng một slot | Đúng 1 lệnh thành công, 1 lệnh thất bại | I1 | Khớp một phần |
| TC-10 | S10 | 1 lệnh đổi lịch và 1 lệnh đặt mới cùng slot | Đúng 1 trong 2 request thành công | I1 | Khớp một phần |
| TC-11 | S11 | 6 request đặt lịch cách nhau 30 phút | Không vi phạm buffer 30 phút và tối đa 3 booking | I8 | Khớp một phần |
| TC-12 | S12 | 6 request đặt lịch ở các giờ khác nhau | Tổng thời lượng booking không vượt 30 phút và chỉ có đúng 1 request thành công | I9 | Khớp một phần |
| TC-13 | S13 | 6 request đặt vào 6 ngày khác nhau trong cùng tuần | Chỉ có đúng 1 request thành công theo giới hạn booking/tuần | I6 | Khớp một phần |
| TC-14 | S14 | Cùng một email thực hiện 6 request đặt vào 6 giờ khác nhau | Chỉ có đúng 1 booking active của email đó | I10 | Khớp một phần |
| TC-15 | S15 | 6 lệnh hủy cùng một booking | Đúng 1 lệnh HTTP 200, các lệnh còn lại thất bại; booking có trạng thái cancelled | I5 | Khớp |
| TC-16 | S16 | Cùng một email đặt 6 lần vào slot seated | Email chỉ chiếm đúng 1 ghế | I11 | Khớp một phần |
| TC-17 | S17 | 5 event 30 phút và 5 event 60 phút có cùng giờ bắt đầu | Chỉ có đúng 1 booking active, không có booking chồng lấn | I1 | Khớp một phần |
| TC-18 | S18 | 30 người cùng đặt một slot | Đúng 1 request HTTP 200, 29 request HTTP 409; không phát sinh lỗi server | I1, I7 | Khớp một phần |
| TC-19 | S19 | 20 người đặt 20 slot không chồng lấn | Cả 20 request thành công và dữ liệu database tương ứng với 20 booking | I12 | Khớp |
| TC-20 | S20 | 1 lệnh hủy booking cũ và 1 lệnh đặt mới cùng slot | Không tồn tại hai booking active chồng lấn; trạng thái hai request phải hợp lệ | I1 | Khớp một phần |

## Nhận xét chi tiết

### 1. Các test case khớp

Có 3 test case được đánh giá khớp tương đối đầy đủ với đặc tả:

- **TC-04 (S4):** Kiểm tra được số lượng request thành công bằng 2, đồng thời kiểm tra giới hạn sức chứa và số booking.
- **TC-15 (S15):** Kiểm tra được đúng một lệnh hủy thành công và trạng thái cuối cùng của booking là `cancelled`.
- **TC-19 (S19):** Kiểm tra được các request thành công và dữ liệu booking tương ứng trong database.

### 2. Các test case khớp một phần

Có 17 test case cần bổ sung hoặc làm chặt chẽ hơn các assertion trong hàm `verify()`.

Các vấn đề chính:

- **Thiếu kiểm tra số lượng HTTP status chính xác:** Một số scenario chỉ kiểm tra có request thành công hoặc có request thất bại, chưa xác nhận chính xác số lượng HTTP 200 và HTTP 409.
- **Thiếu kiểm tra số booking active chính xác:** Một số scenario chỉ kiểm tra không có booking chồng lấn hoặc không vượt giới hạn, chưa kiểm tra số booking active đúng như kết quả mong đợi.
- **Thiếu kiểm tra trạng thái booking:** Các scenario liên quan đến xác nhận, hủy và đổi lịch cần kiểm tra trạng thái cuối cùng của booking.
- **Thiếu kiểm tra giới hạn cụ thể:** Một số scenario mới kiểm tra không vượt giới hạn nhưng chưa xác nhận đúng giá trị kỳ vọng, chẳng hạn số ghế hoặc số booking tối đa.
- **Thiếu kiểm tra tương tác giữa các request:** Các scenario hủy và đổi lịch đồng thời cần xác nhận hai thao tác không thể cùng thành công trên cùng một booking.

### 3. Các nội dung cần ưu tiên hoàn thiện

1. Bổ sung assertion kiểm tra chính xác số lượng HTTP 200 và HTTP 409 cho TC-01, TC-02, TC-03, TC-05, TC-06, TC-08, TC-09, TC-10, TC-12, TC-13, TC-14, TC-17 và TC-18.
2. Bổ sung kiểm tra trạng thái `pending` cho TC-05.
3. Bổ sung kiểm tra số booking con còn hiệu lực cho TC-06.
4. Bổ sung kiểm tra điều kiện loại trừ lẫn nhau giữa thao tác hủy và đổi lịch cho TC-07.
5. Bổ sung kiểm tra giới hạn tối đa 3 booking cho TC-11.
6. Bổ sung kiểm tra chính xác số ghế cho TC-03 và TC-16.
7. Bổ sung kiểm tra trạng thái của cả booking cũ và booking mới cho TC-20.
8. Xác nhận cơ chế kiểm tra invariant I7 trong TC-18, đặc biệt là cách gọi và phạm vi kiểm tra bên ngoài scenario.

## Kết luận

Qua đối chiếu 20 test case với 20 scenario trong bộ kiểm thử K15:

- **3/20 test case:** Khớp tương đối đầy đủ.
- **17/20 test case:** Khớp một phần, cần bổ sung assertion để xác nhận đầy đủ kết quả mong đợi.
- **20/20 test case:** Dữ liệu đầu vào và scenario được đánh giá là tương ứng với đặc tả.

Nhìn chung, bộ kiểm thử đã xây dựng được các tình huống cạnh tranh tương ứng với 20 test case. Tuy nhiên, cần hoàn thiện các assertion trong phần kiểm chứng để kết quả thực nghiệm phản ánh chính xác hơn số request thành công, số request thất bại, trạng thái booking và các invariant được đặc tả.