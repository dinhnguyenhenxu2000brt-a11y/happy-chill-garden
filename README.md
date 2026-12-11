# Happy Chill Garden 1.9.20

Bố cục 1.9.20 đặt nông trại ở giữa, với năm khu vực trong thanh điều hướng. Danh sách hạt giống và kho có tìm kiếm tiếng Việt, lọc và cuộn riêng. Nút Tiện ích hoặc menu ba gạch trong kho mở các panel phụ. Dùng con lăn trên bản đồ để zoom, phím mũi tên để chọn ô và Enter để thao tác.

Mở `index.html` trên máy chủ tĩnh hoặc dùng `happy-chill-garden-v19020.html` để chơi độc lập. Kiểm tra bố cục, camera, canh tác và bản lưu bằng `python test-browser19020.py` với Playwright và Chromium. Thêm `--url` để kiểm thử website đã triển khai.

`index.html` dùng atlas WebP chứa sprite, vật liệu nền và tile isometric. Bản `happy-chill-garden-v18020.html` nhúng CSS, JavaScript và atlas để chơi độc lập. Bản cập nhật chỉ thay đổi trình bày.
Botanical Art Evolution – nâng cấp đồ họa, không đổi gameplay.
Mở index.html từ thư mục nguồn trên web server, hoặc dùng HTML độc lập của bản phát hành. Chạy `node test-botanical16020-art.cjs` để kiểm tra dữ liệu đồ họa. `test-browser16020-art.py` kiểm tra trình duyệt Chromium (cần Playwright và HTML độc lập ở thư mục cha).
`botanical-art.js` là module trình bày; model.js, app.js, camera.js và HomeCore giữ nguyên. Renderer giữ nguyên tọa độ hit-test và kích thước hiển thị cây.

## 1.7.20 — Seasonal Art Evolution
`season-art.js` quản lý màu sắc, chi tiết thiên nhiên theo mùa, ánh sáng và lớp thời tiết; `render.js` vẫn dùng camera/hit-test hiện có. Cảnh địa phương chỉ được tái dựng khi đổi vùng hoặc mùa. Mưa mùa đông hiển thị tuyết để minh họa, không thay đổi logic. Bản này không thêm tính năng/giống. Các ảnh kiểm thử là ảnh Canvas chụp với thời gian Game mô phỏng và cây được đặt cùng giai đoạn trưởng thành để so sánh. Chạy `node test-season17020-art.cjs` và `python test-browser17020-art.py` (cần Chromium/Playwright/Pillow cho kiểm thử, không phải dependency của Game).
