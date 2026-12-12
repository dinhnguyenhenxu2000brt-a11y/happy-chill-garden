# Happy Chill Garden 1.16.1

- Nền đối chiếu GitHub main là `0711cbb` (1.15.20). Bản 1.16.1 bám bố cục trong ảnh mẫu và dùng lại đồ họa của game.
- Đã triển khai vùng ruộng linh hoạt theo chiều cao, nút Hạt giống chính, lưới danh mục và bước “Chọn trồng”. Thanh thao tác, tóm tắt ô và Bách khoa dùng chung bảng màu.
- Chromium đạt ở 320×568, 390×844, 430×932, 844×390 và 1366×768. Đã kiểm tra đủ 25 ô, cuộn tới mục hạt cuối, camera, canh tác, mở/đóng panel và tải lại tiến độ. Ở 390×844, bản đồ cao khoảng 389 px so với 229 px trước. Bản HTML độc lập, ba bộ kiểm thử Node.js liên quan và kiểm tra cú pháp đều đạt. Chưa kiểm tra trên điện thoại thật.

## Cổng phiên bản 1.17

- Đã kiểm tra nhánh Cloud `work` và GitHub `main`. Bản game hiện ở `7c29cb3`, phiên bản 1.16.1 theo `index.html` và CHANGELOG. Chưa có bằng chứng hoàn thành 1.16.2–1.16.20.
- Đã ghi quy định 1.17 vào AGENTS.md. Gameplay 1.17 đang chờ hoàn thành và kiểm thử 1.16.20. Chưa sửa mã game, chưa nâng phiên bản và chưa triển khai.
- Chuẩn bị sau khi qua cổng: tách ID ô lưu trữ khỏi vị trí hiển thị. Giữ nguyên ID cũ và đối chiếu dữ liệu cây, đất theo ID khi thêm sáu cột hiển thị. Rà soát truy cập ô theo ruộng, báo giá thao tác hàng loạt, kiểm tra bản lưu, nhiệm vụ và thành tựu trước khi viết migration.

## Hoàn thiện 1.16.2–1.16.20

- Đã sửa chặn thao tác lặp theo ô và công cụ, kiểm tra lại kế hoạch máy trước khi chi, cập nhật hồ sơ kho, đồng hồ, chỉ báo và hướng dẫn. Đã khôi phục nhãn Veyracosm và ba màu đã duyệt trên các bố cục.
- Đã hoàn thành 19 mốc, từ 1.16.2 đến 1.16.20. Đạt 32 bộ Node.js, kiểm toán kinh tế và hồi quy Chromium tại 1366×768, 390×844, 844×390, thêm 320×568 và 430×932. Bản HTML độc lập đạt. Giữ 25 ô mỗi ruộng và 128 giống. Chờ người dùng xác nhận trước khi hợp nhất, triển khai hoặc bắt đầu 1.17.
