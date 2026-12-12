# Happy Chill Garden 1.18.20

Mở `index.html` trên máy chủ tĩnh hoặc dùng `happy-chill-garden-v11820.html` độc lập. Kiểm tra giao diện và giao dịch bằng `python3 test-browser11820.py` với Chromium.

# Happy Chill Garden 1.17.20

Ruộng có 30 ô, mở đầu 6 ô sống trên mỗi ruộng đã mua. Chạm ô đất chết để xem cấp và phí cải tạo. Giá một ô ở cấp 6/11/16/21 lần lượt là 35.000/60.000/90.000/120.000 đ. Bản lưu cũ giữ toàn bộ ô đã sở hữu.

Mở `index.html` trên máy chủ tĩnh hoặc dùng `happy-chill-garden-v11720.html` độc lập. Kiểm tra bằng `node test-valley11720.cjs` và `python3 test-browser11720.py`.

# Happy Chill Garden 1.16.20

Mở `index.html` qua máy chủ tĩnh hoặc dùng `happy-chill-garden-v11620.html` độc lập. Chạy `python3 test-browser11620.py` để kiểm thử với Chromium.

# Happy Chill Garden 1.16.1

Mở `index.html` qua máy chủ tĩnh hoặc dùng `happy-chill-garden-v1161.html` độc lập. Chạm **Hạt giống**, chọn một giống rồi chạm **Chọn trồng**. Các khu vực nâng cao vẫn truy cập được từ menu ba gạch trong Kho. Chạy `python3 test-browser1161.py` để kiểm thử với Chromium.

# Happy Chill Garden 1.15.20

Mở `index.html` qua máy chủ tĩnh hoặc dùng `happy-chill-garden-v11520.html` độc lập. Dùng nút ⛶ cạnh zoom để toàn màn hình hoặc mở rộng vùng chơi. Trên iPhone, mở bằng Safari rồi chọn **Chia sẻ → Thêm vào MH chính**. Bản web có manifest standalone và tải bản mới trực tiếp từ máy chủ.

Mở **Sưu tập** để tra cứu và nhận thưởng sưu tầm hiện có. Chạy `python3 test-browser11520.py` để kiểm thử giao diện và hồi quy trên Chromium.

# Happy Chill Garden 1.14.20

Mở `index.html` trên máy chủ tĩnh hoặc dùng `happy-chill-garden-v11420.html` độc lập. Trong Kho, chọn nông sản để xem số lượng và giá, rồi bán hoặc thêm vào giao dịch nhiều loại. Trong Cửa hàng, chọn số lượng từ 1 đến 25 hạt và xác nhận trước khi mua.

Kiểm thử bằng `python3 test-browser11420.py` với Playwright và Chromium.

# Happy Chill Garden 1.13.20

Mở `index.html` qua máy chủ tĩnh hoặc dùng `happy-chill-garden-v11320.html` độc lập. Xem **Kinh tế giống cây** trong Hạt giống, Cửa hàng hoặc Kho.

Chạy `node audit-economy.cjs` để rà soát kinh tế và `python3 test-browser11320.py` để kiểm thử trên Chromium. Đề xuất cần duyệt nằm trong [ECONOMY_BALANCE.md](ECONOMY_BALANCE.md).

# Happy Chill Garden 1.12.20

Mở `index.html` trên máy chủ tĩnh hoặc dùng `happy-chill-garden-v11220.html` độc lập. Người chơi mới có thể học từng bước ngay trên ruộng. Mở **Tiện ích → Tiến độ & tiện ích → Hướng dẫn, lưu & cài đặt** để tiếp tục hoặc xem lại hướng dẫn.

Chạy `node test-farm11120.cjs` và `python3 test-browser11220.py` để kiểm tra canh tác, hướng dẫn, nhiệm vụ và mở khóa. Kiểm thử trình duyệt dùng Playwright và Chromium tại `/usr/bin/chromium`.

# Happy Chill Garden 1.11.20

Nút ⓘ bật chế độ xem ô. Bảng thông tin có thao tác theo trạng thái cây. Công cụ Hàng loạt dùng một vùng chọn cho gieo, tưới, bón, hái và bồi dưỡng đất. Chọn hàng hoặc cột theo ô đang chọn, kiểm tra tài nguyên rồi xác nhận. Phím 1–5 đổi công cụ, I bật xem ô và Escape đóng bảng hoặc bỏ vùng chọn.

Mở `index.html` hoặc `happy-chill-garden-v11120.html`. Chạy `node test-farm11120.cjs` và `python test-browser11120.py` để kiểm tra canh tác, các thao tác hàng loạt và bố cục. Bản kiểm thử trình duyệt dùng Playwright và Chromium.

Chọn hạt hoặc công cụ để trở về chế độ canh tác sau khi kéo bản đồ. Gieo hàng loạt mở ở cấp 5, chọn từng ô hoặc chọn nhanh, xem tài nguyên rồi xác nhận. Thủ công xử lý 3 ô mỗi lượt, các cấp máy giữ giới hạn 5, 10, 25 và 100 ô. Mở Bản đồ ở cấp 2 rồi khám phá Làng để giao thương. Hai nút Home mở cùng một khu nhà.

Dùng `index.html` trên máy chủ tĩnh hoặc `happy-chill-garden-v11020.html` để chơi độc lập. Kiểm thử với `node test-batch11020.cjs` và `python test-browser11020.py` (Playwright và Chromium).

Bố cục 1.9.20 đặt nông trại ở giữa, với năm khu vực trong thanh điều hướng. Danh sách hạt giống và kho có tìm kiếm tiếng Việt, lọc và cuộn riêng. Nút Tiện ích hoặc menu ba gạch trong kho mở các panel phụ. Dùng con lăn trên bản đồ để zoom, phím mũi tên để chọn ô và Enter để thao tác.

Mở `index.html` trên máy chủ tĩnh hoặc dùng `happy-chill-garden-v19020.html` để chơi độc lập. Kiểm tra bố cục, camera, canh tác và bản lưu bằng `python test-browser19020.py` với Playwright và Chromium. Thêm `--url` để kiểm thử website đã triển khai.

`index.html` dùng atlas WebP chứa sprite, vật liệu nền và tile isometric. Bản `happy-chill-garden-v18020.html` nhúng CSS, JavaScript và atlas để chơi độc lập. Bản cập nhật chỉ thay đổi trình bày.
Botanical Art Evolution – nâng cấp đồ họa, không đổi gameplay.
Mở index.html từ thư mục nguồn trên web server, hoặc dùng HTML độc lập của bản phát hành. Chạy `node test-botanical16020-art.cjs` để kiểm tra dữ liệu đồ họa. `test-browser16020-art.py` kiểm tra trình duyệt Chromium (cần Playwright và HTML độc lập ở thư mục cha).
`botanical-art.js` là module trình bày; model.js, app.js, camera.js và HomeCore giữ nguyên. Renderer giữ nguyên tọa độ hit-test và kích thước hiển thị cây.

## 1.7.20 — Seasonal Art Evolution
`season-art.js` quản lý màu sắc, chi tiết thiên nhiên theo mùa, ánh sáng và lớp thời tiết; `render.js` vẫn dùng camera/hit-test hiện có. Cảnh địa phương chỉ được tái dựng khi đổi vùng hoặc mùa. Mưa mùa đông hiển thị tuyết để minh họa, không thay đổi logic. Bản này không thêm tính năng/giống. Các ảnh kiểm thử là ảnh Canvas chụp với thời gian Game mô phỏng và cây được đặt cùng giai đoạn trưởng thành để so sánh. Chạy `node test-season17020-art.cjs` và `python test-browser17020-art.py` (cần Chromium/Playwright/Pillow cho kiểm thử, không phải dependency của Game).
