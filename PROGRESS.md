# Happy Chill Garden 2.20.20 — Architecture Layer System

- Đủ 3/3 đợt từ mốc GitHub Pages 2.17.20 gồm 2.18, 2.19 và 2.20. Phiên khôi phục chỉ chốt đợt 2.19, bản tích hợp mang số 2.20.20.
- 2.19.1–2.19.19 · Giữ mã nhân vật đã hoàn tất ở phiên trước và tích hợp cùng 2.20. Mẫu tóc đuôi ngựa có 20 lớp hình ảnh hiển thị riêng được, 18 lớp có biến đổi trực tiếp và 2 lớp kế thừa chuyển động. Có 9 trạng thái hoạt ảnh và 2 hướng nhìn trái/phải, dùng cùng dữ liệu cho Avatar và nông trại. Tương thích 6 kiểu tóc, 10 trang phục và 8 phụ kiện.
- 2.19.20 · Kiểm thử HTML độc lập qua Chrome mô phỏng ở 390×844, 844×390, 768×1024 và 1280×800. Đạt điểm chân, chuyển động, chế độ giảm chuyển động, chạm ô ở 100/125/250%, mặc thử và xác nhận phụ kiện, hủy và xác nhận gieo, lưu rồi tải lại, và tìm thấy đủ lớp Nhà/Kho trong cảnh. Bản lưu thử giữ 120 ô, 156 giống và khóa lưu hiện có. Thời gian trung vị vẽ rồi đọc điểm ảnh 120 khung trên máy này là 96,8 ms với Sprite phẳng và 161 ms với các lớp. Chưa đo FPS trên thiết bị thật.
- [Nhân vật đa lớp](preview-character-v22020.html). Dùng lại hình vector hiện có, bổ sung hình bộ phận và dụng cụ theo khớp. Còn thiếu góc nhìn phía sau và ảnh gốc HD riêng.
- [Game độc lập](happy-chill-garden-v22020.html) · [Xem kiến trúc](preview-architecture-v22020.html).
- 2.20.1–5 · Dùng lại FarmArt, điểm chân, độ sâu, vùng chạm và Composite Sprite. Một ô 256 × 256 dùng chung, bốn lớp pixel thân, mái, cửa, cửa sổ. Mặt nạ bổ sung chi tiết từ vector, ảnh cũ dự phòng.
- 2.20.6–10 · Hai công trình đa lớp ở ruộng. Năm biến thể Nhà theo cấp 10/20/30/40/50, hiên và lan can. Kho có cửa trượt, biển và kiện gỗ. Phòng giữ điểm đặt theo ô, thêm rèm, vệt sáng trên sàn, chi tiết giường, bàn, ghế và bóng tiếp xúc.
- 2.20.11–15 · Hai công trình có chuyển động độc lập trong Living World. Bản lề Nhà, cửa trượt Kho, cánh chớp, đèn, mái theo mùa, mưa và tuyết mùa đông khi mưa. Không mô phỏng không gian khuất sau cửa, chỉ vẽ nền sáng/tối.
- 2.20.16–20 · Hai mẫu SVG dùng lại ở thung lũng (nhà dân, quầy giao dịch), không tính mỗi lần vẽ là một công trình mới. Không thêm hồ sơ chỉ có metadata. Không có ảnh HD độc lập mới. Cần ảnh gốc riêng cho Kho và phần khuất sau cửa nếu muốn mở sâu hơn, chưa có kiểm kê toàn Atlas.
- Kiểm thử bằng node test-architecture22020.cjs trên Chrome mô phỏng, không dùng save thật. Bốn lớp có 20114/11535/1553/798 pixel khác trong suốt, không có kênh lệch quá 1 khi ghép. Đạt 5 cấp, 4 mùa, ngày đêm, cửa, chuyển động, chiều sâu, chạm ở 100/125/250%, vào Nhà và Kho, di chuyển và xoay nội thất, bản lưu Nhà v1, hủy/xác nhận gieo và tải lại. Trang xem thử 1280×800, Game 1366×768, cả hai 390×844, 844×390 và 768×1024. 23,6 ms cho 30 lượt gọi vẽ cặp Nhà/Kho ở lần chạy cuối, không đo FPS. Chưa thử thiết bị thật.

# Happy Chill Garden 2.18.20 — Botanical Layer System

- Đợt 1/3 kể từ 2.17.20. [Game HTML 2.18.20](happy-chill-garden-v21820.html) · [Thực vật đa lớp](preview-botanical-v21820.html).
- 2.18.1–5. BotanicalArt dùng phép ghép cha–con của FarmArt, neo chân ở (48,73), bóng tại điểm đất và thứ tự sau/thân/trước. Mỗi giống dùng một Canvas đệm chung 768 × 768, raster 192 px mỗi lớp và giai đoạn. Khớp con không thêm vùng tương tác.
- 2.18.6–10. Nâng cấp thực tế 7/156 giống (xà lách, cà rốt, táo, hướng dương, bonsai, ngô, nho). Mỗi giống có 4 lớp hình độc lập ở giai đoạn trưởng thành, tổng 28 lớp vẽ bằng mã. Có 7 giống chuyển động đa thành phần. Không thêm ảnh Atlas và không tính biến thể theo giai đoạn là ảnh độc lập. 149 giống tiếp tục dùng đồ họa hiện có.
- 2.18.11–15. Năm hình sinh trưởng theo tiến độ thật. Chân cố định, thân và lớp con lệch nhịp theo vị trí và thời tiết. Táo và bonsai có sắc theo mùa. Hoa hướng dương, táo và nho dùng lớp thu hoạch tách riêng trong hiệu ứng hiện có sau giao dịch thành công.
- 2.18.16–18. Dùng chung nguồn tạo Sprite cho ruộng, ảnh tĩnh, túi hạt và hiệu ứng. Trang xem trước có hình cũ, lớp tách riêng, tái hợp, giai đoạn, mùa, thời tiết, neo và zoom. Có thể đối chiếu ảnh tách Atlas 2.17 ở xà lách, cà rốt, hướng dương và ngô.
- 2.18.19–20. Chrome mô phỏng 4 kích thước. Kiểm tra 7 × 5 hình theo giai đoạn, 28 lớp trưởng thành, thay đổi theo gió/mùa, giảm chuyển động, 30 tâm ô với ruộng trồng kín, bảo toàn bản lưu thử 120 ô, hủy/xác nhận thu hoạch, sản lượng trong khoảng 1–5 và tải lại. Phép đo 30 cây × 40 lượt, có đọc pixel đồng bộ, đạt 950,5 ms ở hình tĩnh và 996,0 ms ở đa lớp. Phép đo không đại diện cho FPS Game.
- Giới hạn hiển thị. Cành và tán dùng các cụm vẽ bằng mã, đung đưa nhẹ. Biên độ lớn cần vẽ bổ sung vùng bị che khuất và từng loại tán. Chưa có kiểm thử thiết bị thật.

# Happy Chill Garden 2.17.20 — Advanced Sprite Separation

- Đợt 3/3 kể từ 2.14.20. [Game HTML](happy-chill-garden-v21720.html) · [So sánh phân tách](preview-sprites-v21720.html).
- 2.17.1–5. Phân biệt ô Atlas độc lập, ảnh có chi tiết gộp, địa hình đệm và vật thể nhiều lớp. Chuyển 5 vật thể ra khỏi Canvas nền (3 cây, hoa ven sân và ao), giữ tọa độ. 11 ô Atlas gốc sinh 22 lớp ảnh độc lập 256 px từ mặt nạ khớp hình. Kho dùng chung ảnh Nhà. Không thêm tệp ảnh.
- 2.17.6–10. Mẫu tán/cành, bụi cẩm tú cầu, ngọn cỏ hoa, hướng dương, xà lách, cà rốt, cà chua và ngô. Nền ô giữ trong cache. Đất chết, nước tưới, phân bón, cây và bóng, phản hồi thu hoạch và viền chọn tiếp tục đi qua các lượt vẽ riêng hiện có.
- 2.17.11–15. Tách giỏ cư dân và cửa sổ Nhà/Kho. Nhóm SVG trang phục/phụ kiện có lớp định danh. Mặt ao và bờ là hai lớp trong mẫu. Luồng nước suối bị cắt theo biên địa hình và gợn ao đi cùng độ sâu của ao. Cầu, hàng rào và đá tĩnh giữ trong bộ đệm.
- 2.17.16–18. 12 lựa chọn xem trên 11 ô gốc. 9 mẫu xoay bộ phận nhẹ quanh khớp và 3 mẫu thay đổi ánh sáng hoặc gợn riêng. Mẫu có hình gốc, tách riêng, tái hợp, điểm kỹ thuật và zoom 100/125/150%. Mẫu chạy ngoài giao diện Game.
- 2.17.19–20. Chrome mô phỏng 4 kích thước. Kiểm tra mặt nạ: alpha tái hợp trùng khớp, màu sai khác tối đa 1/255. Kiểm tra vùng chạm ô, Nhà và Kho tại 100/125/250%, hủy và xác nhận gieo, tải lại bản lưu thử và chế độ giảm chuyển động. Hai lượt × 30 khung canvas 1200 × 640 có đọc lại pixel từng khung: gốc 71,9 ms, đa lớp 651,2 ms. Phép đo gồm chi phí đọc pixel đồng bộ và chỉ đại diện cho trang mẫu.
- Cần lớp che khuất vẽ bổ sung cho gốc và cành ở biên độ lớn, mặt sau lá/cành và các giai đoạn khác ở 2.18. Cần tay/chân và tóc đủ nền cho 2.19, mặt tường sau cửa/mái cho 2.20. Không có lớp ảnh mới chỉ tính từ metadata.

# Happy Chill Garden 2.16.20 — 2.5D Graphic Foundation

- Đợt 2/3. [Game độc lập](happy-chill-garden-v21620.html) · [So sánh mẫu kỹ thuật](preview-25d-v21620.html). Mẫu riêng không đọc hay ghi bản lưu.
- 2.16.1–5. FarmArt giữ nền đệm, lớp thế giới theo chân và lớp phủ. Cụm ngoại thất Nhà dùng chung phép vẽ thành phần. Mẫu thiếu tham chiếu quay về Sprite gốc.
- 2.16.6–10. Camera và hit-test dùng chung phép đổi tọa độ. Điểm chân tính sau khi xác định kích thước, giữ thứ tự ổn định theo độ sâu và ID. Khớp con không tạo vùng chạm. Giữ phép chiếu ô và neo nhân vật, nội thất hiện có.
- 2.16.11–15. Vùng Atlas gốc 256 px phân biệt với kích thước vẽ, DPR tối đa 2,5 và ngân sách 4,8 triệu pixel (2,4 triệu khi deviceMemory ≤ 4). Không thêm ảnh HD. Hỗ trợ biến đổi cục bộ, khung hình, mùa và độ trong suốt. Chưa có bộ khung HD mới.
- 2.16.16–18. Mẫu vector cây có 8 phần (thân, 2 cành, 3 tán, 2 cụm hoa/quả), hoa có 3 phần (thân, lá, đầu hoa). Đây là 11 bộ phận vẽ bằng mã, không tách ảnh Atlas. Cư dân mang đèn, Nhà có hoa và đèn, ao có gợn nước là lớp bổ sung trên ảnh gộp. Bóng bám chân, độ đậm theo sáng và thời tiết. Không loại bóng có sẵn trong ảnh.
- 2.16.19–20. Chrome mô phỏng 9 kích thước, DPR 2. Kiểm tra 30 tâm ô, Nhà/Kho ở 100/125/175/250%, kéo 100%, con lăn, khớp cha–con, fallback, giảm chuyển động, so sánh pixel 5 mẫu, hủy/xác nhận gieo và tải lại bản lưu thử. Lệnh node test-graphics21620.cjs preview-25d-v21620.html happy-chill-garden-v21620.html. Mẫu cây 1440×800, 2 lượt × 30 lần vẽ và đọc điểm ảnh cuối lượt, tổng gốc 42,1 ms, đa lớp 48,2 ms. Không suy ra FPS Game. Chưa thử thiết bị thật.
- Chuẩn bị 2.17 sau khi duyệt mẫu. Cần ảnh tán/cành tách nền, khớp tay và phụ kiện nhân vật, cửa và cửa sổ, mặt nước không gộp bờ. Chưa áp dụng mẫu thử vào hình ảnh chính.

# Happy Chill Garden 2.15.20 — Garden Stabilization

- Bàn giao 2.15.20, đợt 1/3 kể từ 2.14.20. [Mở bản xem trước 2.15.20](happy-chill-garden-v21520.html).
- Bổ sung 2.15.15: thay 17 lời gọi hộp thoại trình duyệt bằng GameDialog. Một bảng xác nhận cho cả lượt canh tác hoặc giao dịch, cập nhật báo giá và yêu cầu xác nhận lại khi điều kiện đổi. Giữ nguyên phiên bản và chu kỳ phát hành.
- Chrome đạt 5 kích thước mô phỏng cho Dialog. Đã thử gieo một ô và 30 ô, tưới, bón, thu hoạch, mua bán, nâng cấp, đổi tên, nhận thưởng, hủy, bấm xác nhận lặp và bảo vệ bản lưu khi khôi phục. Mã Game và HTML 2.15.20 không còn lời gọi hộp thoại trình duyệt. Chưa thử trên thiết bị thật.
- Sửa 5 lỗi đã tái hiện. P0: khôi phục có thể ghi đè bản lưu mới từ tab khác. P1: bộ lọc Cửa hàng truyền nhầm đối tượng sự kiện vào lịch mùa, và bản lưu khác có thể giữ phần xem trước hạt giống cũ. P2: lăn để zoom khi đang giữ con trỏ có thể mở địa danh, và khung hình hoạt ảnh tính lại dữ liệu của 30 ô.
- Chrome kiểm thử 9 kích thước mô phỏng trên bản HTML 2.15.20. Đã kiểm tra đổi giống, gieo 30 ô, tưới và thu hoạch, bốn ruộng, cải tạo, công nghệ cấp IV, giá và phần thưởng, Nhà, Avatar, trang trí, Camera ở 100%, lễ hội và bảo vệ bản lưu cũ hoặc lỗi. Dùng bản lưu kiểm thử riêng. Chưa thử trên thiết bị thật hoặc đo FPS.
- 2.15.8 giữ công thức hiện tại theo yêu cầu bảo toàn nền kinh tế. Kho bán thường theo 100% giá gốc trong mã, khác mốc 20% ghi trong đề bài. Khung đấu giá 101–200% hiện là giá tham chiếu. Kiểm thử xác nhận chỉ chọn một hệ số và giữ sản lượng 1–5 của nông sản.

### Hiện trạng đồ họa để chuẩn bị 2.16

| Thành phần | Hiện trạng |
| --- | --- |
| Atlas và Sprite | FarmArt cắt từng ô Atlas theo ID. Nhà, Kho, cây và đồ trang trí có thể vẽ riêng khi ở trong danh sách lớp đối tượng. Một ô Atlas của công trình vẫn chứa nhiều chi tiết được vẽ gộp. |
| Canvas nền | Địa hình, luống, đường, bờ nước, cầu và một số vật thể tĩnh được vẽ chung vào bộ đệm. Muốn một vật thể trong lớp này có hoạt ảnh riêng thì cần chuyển nó ra lớp động. |
| Cây và nhân vật | BotanicalArt lưu sprite theo giống và giai đoạn, rung cả sprite quanh gốc. Avatar SVG có tóc và mắt chuyển động riêng. Nhân vật trên ruộng dùng ảnh tổng hợp, chuyển động ở cấp toàn nhân vật. |
| Tọa độ và chiều sâu | IsoRenderer chuyển đổi tọa độ giữa Canvas và màn hình. FarmArt giữ điểm neo, điểm chân, độ sâu và vùng tương tác. Ô ruộng dùng hình chiếu, nội thất dùng vị trí ô trong HomeCore. |

- Việc đầu tiên ở 2.16 là kiểm tra metadata điểm neo, điểm chân, biên bóng và vùng chạm trên một nhóm vật thể nhỏ. Chọn phần cần tách theo nhu cầu chuyển động và xác minh lại ở các mức zoom, kích thước và thứ tự che khuất.

# Happy Chill Garden 2.14.20 — Seasonal Festival Evolution

- Bàn giao 2.14.1–2.14.20, đợt 3/3. [Mở Game](https://dinhnguyenhenxu2000brt-a11y.github.io/happy-chill-garden/) · [HTML độc lập 2.14.20](happy-chill-garden-v21420.html).
- Dùng lịch Game chung cho bốn mùa, sương sáng, tuyết khi mưa mùa đông, ánh sáng ngày đêm, giống, lịch chợ và tiến trình. Cờ và đèn hội chợ hiện đúng lịch, không dựng lại bản đồ khi phiên đóng.
- Kho báo giá hiện tại, mốc đúng mùa và trái mùa, cùng điều kiện giao đơn hội chợ. Kiểm tra lại ngày và tồn kho trước khi ghi giao dịch. Giữ công thức, hệ số và thời gian hiện có.
- Chrome đạt trên 9 kích thước mô phỏng ở trang Game và HTML độc lập. Kiểm tra 156 giống, bốn mùa, chặn giá hết hạn và giao dịch lặp, giữ tiến độ nhiệm vụ ba tầng, huy hiệu và dữ liệu sau tải lại.
- Đấu giá hiện có khung giá tham chiếu 101–200% và chưa có phiên giao dịch. Phần giao dịch đấu giá trong 2.14.15 và kiểm thử giao dịch đó trong 2.14.20 chưa áp dụng. Chưa thử trên thiết bị thật hoặc đo FPS.

# Happy Chill Garden 2.13.20 — Home & Character Evolution

- Hoàn thiện 2.13.1–2.13.20, đợt 2/3 kể từ 2.11.20. [Mở Game 2.13.20 bằng HTML độc lập](happy-chill-garden-v21320.html).
- Năm cấp Nhà dùng biến thể từ Atlas và cùng bộ minh họa bằng mã. Bậc thềm, mái che, nhà phụ, hiên và ô cửa mái phân biệt các cấp. Cửa sổ và đèn đổi theo ngày đêm. Không thêm tệp ảnh độc lập hoặc hồ sơ tài nguyên.
- Sáu không gian giữ nguyên quyền mở và bố cục. Người chơi có thể phóng to phòng, xem trước sàn/tường, đặt hoặc di chuyển theo ô rồi xác nhận, xoay, thu hồi và hủy. Phần nền tĩnh dùng lại bộ đệm giới hạn.
- Avatar đã lưu được dùng trên ruộng, tại Nhà, ở hồ sơ nhân vật và bản đồ địa phương. Xem thử trang phục và phụ kiện giữ riêng trong Tủ đồ. Dùng lại SVG nhiều lớp và vòng hoạt ảnh khi gieo, tưới, thu hoạch.
- Chrome đạt ở chín kích thước mô phỏng trên trang Game và HTML độc lập. Kiểm tra quyền sở hữu, bản lưu Nhà v1, bố cục và ngoại hình sau khi tải lại. Chưa thử trên thiết bị thật, đo FPS hoặc thêm bộ khung hình thao tác riêng.

# Happy Chill Garden 2.12.20 — Green Valley Evolution

- Hoàn thiện 2.12.1–2.12.20, đợt 1/3 kể từ 2.11.20. [Mở Game 2.12.20 bằng HTML độc lập](happy-chill-garden-v21220.html).
- Nâng cấp 16/16 địa danh hiện có với 12 mô hình công trình dùng hình vẽ sẵn. Địa hình, đường, hai cầu, sông hồ, cây cỏ và nhãn dùng các lớp riêng với phối cảnh giữ đúng tỷ lệ trên màn hình dọc và ngang.
- Gió, dòng nước, mây, ánh đèn, mưa, tuyết và sắc thái bốn mùa dùng thời gian Game. Lớp phong cảnh chỉ tạo lại khi đổi mùa. Vùng khuất và chế độ giảm chuyển động hạn chế hoạt ảnh.
- Kéo ở 100%, zoom đến 250%, hỗ trợ chuột, cảm ứng, hai ngón, bàn phím và nút về trung tâm. Nút địa danh giữ vùng chạm 44 px và phân biệt đang khóa, chưa khám phá và đã khám phá. Quay lại từ ruộng hoặc chợ giữ khung nhìn.
- Kiểm thử Chrome trên chín kích thước mô phỏng, cả trang Game và HTML độc lập. Kiểm tra 16 vùng chạm, bốn mùa, mưa/tuyết, ưu đãi khám phá một lần và dữ liệu của bản lưu cũ. Chưa thử trên thiết bị thật hoặc đo FPS.

# Happy Chill Garden 2.11.20 — Botanical Art Evolution

- Hoàn thiện 2.11.1–2.11.20, đợt 3/3 của chu kỳ phát hành. [Mở game](https://dinhnguyenhenxu2000brt-a11y.github.io/happy-chill-garden/) · [Bản HTML độc lập 2.11.20](happy-chill-garden-v21120.html).
- Chuẩn hóa 156 hồ sơ với 17 kiểu hình thái trong bộ vẽ dùng chung. Kiểm tra tự động 780 lượt dựng hình, gồm 156 ảnh trưởng thành khác nhau. Xem trực quan 15 giống đại diện. Bổ sung 0 tệp ảnh mới.
- Năm trạng thái hình ảnh từ gieo đến trưởng thành dùng tiến trình sẵn có. Tán cây neo ở gốc, lay theo thời tiết khi bật chuyển động. Ruộng có dấu thiếu nước và dấu thu hoạch. Củ nằm dưới đất được minh họa riêng trong Kho và phản hồi khi thu hái.
- Hạt giống có hình gói riêng. Chi tiết Bộ sưu tập xem được cả năm trạng thái. Thư viện đồ họa và thành tựu theo giống dùng sprite trưởng thành chung với ruộng.
- Chrome đạt ở 9 kích thước mô phỏng và 4 mức zoom. Gieo và thu hoạch 30 ô, tải bản lưu cũ, lưu lại cây, xem Kho/Cửa hàng/Bộ sưu tập và chế độ giảm chuyển động đều qua kiểm thử. Bộ đệm giới hạn 96 sprite và 192 ảnh thu nhỏ. Chưa thử trên thiết bị thật hoặc đo FPS.

# Happy Chill Garden 2.10.20 — Garden Experience

- Hoàn thành 20 Small Update từ 2.10.1 đến 2.10.20. [Mở bản HTML 2.10.20](happy-chill-garden-v21020.html). Đây là đợt 2/3 kể từ bản phát hành 2.8.20.
- Giữ các ô còn hợp lệ khi đổi giống hoặc thao tác hàng loạt. Có nhóm chọn nhanh cho ô trống, cần tưới, đã chín và cần bón. Bảng chi tiết ô nêu tài nguyên thiếu và thao tác đang bị chặn.
- Thu gọn hai bảng bên trên desktop, chống chạm nhầm ô khi kết thúc cử chỉ và bổ sung hướng dẫn theo việc cần làm trong Cài đặt. Kho giải thích giá thường, giá theo mùa, đơn lễ hội và khung đấu giá hiện có. Chưa có phiên đấu giá để giao dịch.
- Làm dịu nhịp cây và bước chân cư dân. Hủy di chuyển giữ vật thể trang trí đang chọn. Lọc riêng nhiệm vụ có thể nhận thưởng và giữ tiêu điểm bàn phím khi danh sách cập nhật.
- Kiểm thử Chrome trên chín kích thước với HTML độc lập. Đã kiểm tra gieo 30 ô, giá mua bán, phần thưởng, Nhà/Kho/Bản đồ/Avatar, Camera 100%, bố cục trang trí và chặn ghi đè nếu bản lưu đã thay đổi ở tab khác. Chưa đo FPS hay thử trên thiết bị thật.

# Happy Chill Garden 2.9.20 — Living World Evolution

- Hoàn thành 20 Small Update từ 2.9.1 đến 2.9.20. [Mở bản HTML 2.9.20](happy-chill-garden-v2920.html). Đây là đợt 1/3 kể từ bản phát hành 2.8.20.
- Xác nhận giống cập nhật ngay công cụ gieo. Có thể gieo thủ công đủ 30 ô hợp lệ của ruộng, kể cả ở cấp 1. Bảng xác nhận hiện giống, hạt trong Kho, hạt cần bổ sung, chi phí và số dư. Giới hạn máy giữ nguyên.
- Canvas phủ đầy khung hiển thị bằng tọa độ cảnh quan. Chuột và cảm ứng kéo được ở 100%. Đã thử kéo ở 125%, 150%, 175% và thu phóng hai ngón.
- Thêm nhịp thở, cử chỉ canh tác và chuyển tiếp vào bước đi. Bổ sung gió theo thời tiết, cánh hoa, gợn mưa và ánh đèn. Bản đồ, Avatar, Nhà, Kho, Cửa hàng và các bảng chức năng dùng hoạt ảnh nhẹ khi bật tùy chọn.
- Chrome đã kiểm thử HTML độc lập trên chín kích thước, gồm màn hình siêu rộng, đủ 120 vùng chạm, chuyển giống, tiền/hạt, giảm chuyển động, Nhà/Kho và tải lại bố cục trang trí. Chưa đo FPS hoặc thử trên thiết bị thật.

# Happy Chill Garden 2.8.20 — Garden Decoration

- Hoàn thành 20 Small Update từ 2.8.1 đến 2.8.20. [Mở bản HTML 2.8.20](happy-chill-garden-v2820.html).
- Có 12 vật phẩm thuộc 9 nhóm. Cửa hàng và Kho có mục riêng cho trang trí. Vào Tiện ích → Trang trí ngoại cảnh để chọn vật phẩm và một trong bốn khoảng đất.
- Giữ quyền sở hữu bồn hoa, ghế và đèn đã mua. Các vật thể cũ vẫn ở vị trí cũ cho đến khi người chơi di chuyển hoặc thu hồi. Bố cục dùng ID tài nguyên, tọa độ, hướng, tỷ lệ và ruộng tương ứng.
- Kiểm thử Chrome trên chín kích thước, gồm mua và hủy mua, đặt hợp lệ, chặn chồng lấn, di chuyển, đổi hướng, thu hồi, kéo, vuốt, chụm, Nhà/Kho và tải lại bản lưu cũ. Đã xác minh bỏ vẽ vật thể ngoài khung và tái sử dụng Canvas nền. Chưa đo FPS trên thiết bị thật.
- Đây là đợt thứ ba của chu kỳ phát hành sau 2.5.20.

# Happy Chill Garden 2.7.20 — Visual Asset Library

- Hoàn thành 20 Small Update từ 2.7.1 đến 2.7.20. [Mở bản xem thử 2.7.20](happy-chill-garden-v2720.html). Đây là đợt 2/3 kể từ bản phát hành 2.5.20.
- Chuẩn hóa 184 hồ sơ thuộc 15 nhóm. Thư viện dùng lại 48 ô Atlas, cây vẽ bằng mã và các hình vector hiện có. Không bổ sung hình ảnh mới.

| Nhóm | Số hồ sơ |
| --- | ---: |
| Cây xanh | 3 |
| Bụi cây | 1 |
| Thảm cỏ | 1 |
| Hoa trang trí | 2 |
| Công trình | 3 |
| Hàng rào | 1 |
| Đường đi và đất | 3 |
| Mặt nước | 2 |
| Cầu | 1 |
| Đá trang trí | 1 |
| Đèn | 1 |
| Ghế và vật trang trí | 1 |
| Nhân vật | 1 |
| Cây trồng, gồm 156 giống và 3 hình mầm | 159 |
| Hiệu ứng môi trường | 4 |

- Nhà cấp 1–5 dùng chung hình với biến thể màu và kích thước. Kho dùng chung ô Atlas với Nhà. Bộ hình mới cho từng cấp Nhà và các biến thể ngoại cảnh còn lại thuộc mục tiêu tích lũy dài hạn.
- Mục **Cài đặt → Thư viện đồ họa HCG** xem trước theo nhóm, mùa và cấp Nhà. 2.8 có thể tra mã tài nguyên, điểm chân, vùng chiếm chỗ và quy tắc bố trí.
- Chrome đã kiểm thử chín kích thước, kéo và thu phóng, nhận diện công trình, bản lưu cũ và tình huống Atlas tải lỗi. Khi đổi cấp Nhà, nền vẫn được tái sử dụng và chỉ một ảnh Atlas được dùng để vẽ. Chưa đo FPS trên thiết bị thật.

# Happy Chill Garden 2.6.20 — Landscape Expansion

- Hoàn thành 20 Small Update từ 2.6.1 đến 2.6.20. [Mở bản xem thử 2.6.20](happy-chill-garden-v2620.html).
- Địa hình tăng từ 1.000 × 650 lên 1.520 × 1.100 đơn vị bản đồ, khoảng 2,57 lần về diện tích. Bốn hướng có thêm lối đi, cây cỏ và khoảng đất mở. Suối và vùng nước phía đông nam nối tiếp địa hình cũ.
- Khai báo bốn khoảng đất cho trang trí về sau, cùng ranh giới ruộng, công trình, đường đi, nước và lùm cây. Góc nhìn toàn cảnh tự khớp khung và phím 0 đưa Camera về ruộng.
- Chrome đã kiểm thử chín kích thước, đủ 120 ô, Nhà/Kho, kéo chuột, con lăn, vuốt, chụm hai ngón và bản lưu cũ. Canvas nền có 3.197.142 pixel trong cấu hình kiểm thử và không dựng lại khi đổi góc nhìn. Chưa thử trên thiết bị thật.
- Đây là đợt thứ nhất trong chu kỳ phát hành sau 2.5.20. Bản thử được bàn giao dưới dạng HTML độc lập.

# Happy Chill Garden 2.5.20 — Layered Visual Architecture

- Hoàn thành 20 Small Update từ 2.5.1 đến 2.5.20. Bản thử độc lập có tại [happy-chill-garden-v2520.html](happy-chill-garden-v2520.html).
- Nhà, Kho và bụi hoa lối đi là vật thể độc lập. Tám cụm cây, cỏ và hoa dùng cùng dữ liệu điểm neo, Sprite theo mùa và thứ tự chân vật thể.
- Nhãn, vùng chạm và hình công trình dùng cùng phép chiếu Camera. Giới hạn kéo lấy từ kích thước địa hình hiện có. Vùng chạm ô đất được ưu tiên.
- Kiểm thử Chrome trên chín kích thước, đủ 120 ô, thứ tự vẽ, bỏ vẽ ngoài khung, tái sử dụng lớp nền khi đổi cấp Nhà, chuyển mùa, chuyển động và bản lưu cũ. Chưa đo FPS trên thiết bị thật.

# Happy Chill Garden 2.4.20 — Living Garden & Universal Experience

- Hoàn thành 20 Small Update từ 2.4.1 đến 2.4.20 trên nhánh `feature/living-garden-2420`. [Mở bản thử 2.4.20](happy-chill-garden-v2420.html).
- Lỗi gieo nhanh xuất phát từ báo giá từ chối cả nhóm khi quá giới hạn. Nay báo giá chọn số ô trong giới hạn, tính đúng hạt cần mua và giữ các ô còn lại cho lượt sau.
- Hướng dẫn có bước kiểm tra hạt, chọn ô trước khi gieo và chỉ dẫn cải tạo, Nhà, Kho, nhiệm vụ, thành tựu. Bản đồ có chế độ quan sát tới 80% và nút về giữa.
- Tăng tỷ lệ sprite cư dân 3 lần. Cư dân, cây cỏ, mưa, tuyết và nước dùng chung nhịp vẽ Living World. Chuyển động tắt mặc định, dừng khi khuất hoặc bật giảm chuyển động.
- Chrome đã kiểm thử bản HTML độc lập ở 9 kích thước, cảm ứng mô phỏng, bàn phím, chuột, toàn màn hình, giao dịch và bản lưu cũ. Hai bộ kiểm thử lịch sử còn giả định mỗi lượt hái một nông sản và danh mục 128 giống. Các phép thử 2.4 dùng sản lượng và danh mục hiện hành.

# Happy Chill Garden 2.3.20 — Endless Quests & Achievements

- Hoàn thành 20 Small Update từ 2.3.1 đến 2.3.20 trên nhánh `feature/endless-quests-2320`.
- Thêm 22 nhiệm vụ gồm 17 chuỗi ba tầng, 3 nhiệm vụ ngày và 2 nhiệm vụ tuần. Tổng thưởng mới tối đa 2.000 đ/ngày và 6.000 đ/tuần. Kỳ ngày bắt đầu lúc 00:00 UTC và kỳ tuần bắt đầu vào thứ Hai UTC.
- Sinh 818 thành tựu mới, gồm 780 thành tựu riêng cho 156 giống và 38 thành tựu sưu tầm, khu vực, mùa vụ và tiến trình dài hạn. Thành tựu mới trao điểm.
- Chrome đã kiểm thử [HTML 2.3.20](happy-chill-garden-v2320.html) ở chín kích thước. Đã kiểm tra nhận thưởng từng tầng, giao kỳ và lùi đồng hồ, thu hoạch đơn lẻ và hàng loạt, bộ lọc, phân trang và bản lưu cũ. Lượt thu hoạch riêng theo giống bắt đầu được ghi từ 2.3.

# Happy Chill Garden 2.2.20 — Home Identity & Visual Polish

- Hoàn thành 20 Small Update từ 2.2.1 đến 2.2.20 trên nhánh `feature/home-identity-2220`. Chưa triển khai.
- Nhà lấy tên mặc định từ nhân vật. Người chơi có thể lưu tên riêng trong Nhà & Vườn. Tên dài được rút gọn trên bản đồ.
- Kiểm thử Chrome trên chín kích thước, chế độ toàn màn hình, tên tiếng Việt, năm cấp Nhà, bốn giai đoạn cây, bản lưu cũ và việc tái sử dụng lớp nền. Kết quả áp dụng cho [bản xem thử 2.2.20](happy-chill-garden-v2220.html).

# Happy Chill Garden 2.1.20 — Storage & Home

- Hoàn thành 20 Small Update từ 2.1.1 đến 2.1.20 trên nhánh `feature/storage-home-2120`. Chưa hợp nhất hoặc triển khai.
- Chạm nhà mái xanh bên trái để vào Nhà & Vườn, nhà mái xanh bên phải để vào Kho. Khi công trình ngoài màn hình, mở ☰ Tiện ích rồi chọn Cá nhân hóa hoặc Kinh tế & sản xuất.
- Chrome đã kiểm thử mã nguồn và [HTML độc lập](happy-chill-garden-v2120.html) ở 320×568, 360×800, 390×844, 768×1024, 844×390, 1024×768, 1280×720, 1366×768 và 1920×1080. Kiểm tra chạm, nhấp, kéo, thu phóng, mua hạt, gieo, thu hoạch, bán, nâng nhà, mua nội thất, tải lại và đọc bản lưu Home v1 bằng `test-browser2120.cjs`.
- Giữ khóa lưu, dữ liệu canh tác, giá và điều kiện mở khóa. Dừng ở 2.1.20.

# Happy Chill Garden 2.0.20 — Balanced Harvest Economy

- Hoàn thành 20 mốc. Thu hoạch 1–5 đơn vị với kỳ vọng 1,86 theo bảng đã duyệt. Cây cảnh nguyên chậu cho một sản phẩm. Mã thu hoạch lưu cùng ô, cây cũ dùng kết quả xác định từ ô và chu kỳ.
- Chợ kho đổi giá vào phiên đầu mỗi mùa. Các ngày khác bán theo giá gốc. Đơn chợ làng và hội chợ dùng mức riêng trong giới hạn. Đấu giá có quy tắc giá để tích hợp khi có chức năng.
- Mô phỏng bán thường một vòng đời cho mỗi giống, trừ hạt giống và bỏ qua chăm sóc, thưởng đất và sản xuất, cho lợi nhuận kỳ vọng thấp hơn khoảng 40,4%. Một củ cà rốt vẫn đủ mua hạt kế tiếp ở mức 75% giá gốc.
- Đạt 10 bộ Node.js, Chromium trên ba kích thước và bản HTML độc lập. Giữ bản lưu, tài sản và 156 giống. Bản đang ở nhánh làm việc.
