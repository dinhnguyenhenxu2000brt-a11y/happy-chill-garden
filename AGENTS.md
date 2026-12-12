# Happy Chill Garden — project rules
Bản tổng hợp mới từ các quy tắc người dùng đã nêu, không phải bản AGENTS.md gốc.
- Mobile First; tối ưu – nâng cấp – phát triển; ưu tiên chạm, vuốt và thu phóng tự nhiên.
- Chỉ đọc/chỉnh mã liên quan; tận dụng module hiện có; không tự ý phát triển ngoài yêu cầu, không chỉnh module ổn định khi không cần; không xây lại component đã có; không cài thư viện khi công nghệ hiện tại đáp ứng; không tự nâng dependency.
- 20 patch mỗi đợt (trọn một minor); patch đến .20 trước khi tăng minor. Từ 0.19, mỗi 10 patch thêm 1 Common nông sản, 1 Common hoa, 1 Rare; mỗi minor thêm 1 Heritage hoặc Ultra Rare gắn địa phương. Tổng mỗi 20 patch: 4 Common, 2 Rare, 1 đặc biệt. Áp dụng ngay, không chờ 100 Common. Mỗi Heritage có tiểu sử riêng; Ultra Rare cần đúng đất và khí hậu; không mặc định GPS. Giữ nguyên giống cũ.
- Giữ dữ liệu và kiểm thử hồi quy. Không triển khai online, chăn nuôi, thủy sản, 3D khi chưa được yêu cầu.
- Home: giữ logic nhà ở độc lập UI, dữ liệu có version, không phụ thuộc renderer nông trại; chuẩn bị tái sử dụng cho Chill Home thuộc Veyracosm Social Media. Không tự triển khai đồng bộ liên game hoặc tài khoản.
- Home có đúng 5 cấp: Phổ thông, Nhà + Sân vườn, Nhà nâng cao, Biệt thự, Biệt phủ; mở khóa ở cấp người chơi 10/20/30/40/50. Quyền lợi và giá thử nghiệm có thể chỉnh. Nhà đã sở hữu trong bản v1 được bảo toàn khi chuyển đổi, cấp mới phải đạt mốc mới.
- Cổng phát hành 1.0: 12 minor chỉ là mốc dự trù tối thiểu, không tự động chuyển thế hệ. Tiếp tục 0.x đến khi người dùng kiểm thử trên web triển khai thực tế và trực tiếp chấp thuận Big Update 1.0. Từ 0.15 gộp 20 patch mỗi đợt theo yêu cầu mới.
- CharacterCore độc lập UI và lưu trữ; chỉ ngoại hình, không tăng năng suất; không tự triển khai đồng bộ liên game.
- Đất: 4 loại cơ bản (thịt, sét, cát, đá) đổi từng ô trống; 4 loại đặc biệt (đỏ, ngập mặn, canh tác, phù sa) cố định toàn ruộng, chuyển sang/từ loại đặc biệt phải cải tạo tất cả 25 ô, giá trên 100.000.000 VND ảo/ruộng. Mỗi loại có đặc tính riêng; ưu tiên đất phù hợp để tăng sản lượng và giá trị. Cực hiếm vẫn cần cả khí hậu và đất phù hợp. Mở rộng danh mục cây trồng gồm nông sản, hoa và cây cảnh. Thông số cân bằng tạm thời, không thay đổi số ruộng nếu chưa yêu cầu.


- Công nghệ 0.17: máy móc chỉ xử lý theo lệnh người chơi, dùng chung logic canh tác và bộ đếm thời gian. Không tự chi tiền, không tự chạy nền; xem trước số ô, hạt, phân bón và tiền, xác nhận trước khi tiêu hao. Không vượt giới hạn sinh cảnh hay quy chuẩn đất đặc biệt.
- 0.18: hồ sơ địa phương và giao dịch theo ngày Game, không dùng GPS; không tạo vòng lặp riêng. Giữ nhiệm vụ/đơn hàng cũ; chỉ hoạt động khi đã khám phá, thưởng một lần theo kỳ và bảo vệ chỉnh lùi đồng hồ.
- 0.19: kho dự trữ tùy chọn, không áp giới hạn lên kho cũ; chuyển kho bảo toàn số lượng; bể nước chỉ vận hành theo lệnh. Nâng cấp nhà kính và tưới theo ruộng, không cộng dồn cấp.

- 0.20: ưu tiên đồ họa 2D isometric vẽ tay/2.5D như hai ảnh tham chiếu người dùng gửi, không 3D. Thiết kế đại tu giao diện phải được duyệt trước khi thay thế renderer hoặc UI chính. Giữ Living World độc lập với logic, chuyển động nhẹ tùy chọn mặc định tắt, dừng khi ẩn màn hình hoặc giảm chuyển động. Giữ nguyên hit-test và camera.

- Big Update 1.0 đã được người dùng chấp thuận ngày 11/12/2026 dựa trên hướng đồ họa ảnh tham chiếu số 2: 2D isometric vẽ tay mềm mại, làng quê thư giãn, phóng to vẫn đẹp. Từ 1.0.1 đến 1.0.20 chỉ tối ưu, nâng cấp, hoàn thiện giao diện và trải nghiệm; chưa phát triển thêm tính năng mới nếu chưa có yêu cầu.

- 1.1.x: bắt đầu chỉnh từng khu riêng. Đợt 1.1.20 chỉ tập trung Khu trồng cây (farm core): khung world, ruộng, đất, lối đi, bảng thao tác và thông tin liên quan. Không mở thêm tính năng mới; chỉ polish giao diện, bố cục và cảm giác thao tác.

- 1.x giai đoạn hoàn thiện giao diện: tạm dừng mọi quota giống mới và tính năng mới cho đến khi người dùng yêu cầu. 1.2.20 chỉ chỉnh làng, chợ và bản đồ địa phương; giữ 128 giống, 16 khu vực, các quy tắc canh tác và bản lưu. HTML độc lập phải nhúng toàn bộ CSS/JS.

- 1.3.20: chỉ hoàn thiện Home: minh họa ngoại thất 5 cấp và 6 cảnh phòng phản ánh dữ liệu HomeCore hiện có. Giữ lưới chạm để thao tác chính xác; không thêm gameplay, không thay đổi quyền lợi, giá, điều kiện, cấu trúc lưu hoặc HomeCore. Tạm dừng quota cây mới trong giai đoạn polish 1.x.

- 1.4.20: chỉ hoàn thiện đồ họa CharacterArt, ảnh tủ đồ và chân dung ba NPC hiện hữu; giữ CharacterCore, HomeCore, giá, cấp độ, hội thoại, dữ liệu và gameplay. Không thêm vòng lặp, không 3D, không bổ sung giống cây hoặc tính năng mới.

- 1.5.20: chỉ nâng cấp đồ họa sáu xưởng, 3 cấp xưởng, kho dự trữ, bể nước, nhà kính, tưới tiêu và công nghệ. Tiến độ/mức đầy lấy từ trạng thái sẵn có; không thêm vòng lặp, không đổi giá, công thức, dữ liệu lưu hay hành vi.

- 1.6.20: chỉ nâng cấp đồ họa 128 giống hiện hữu, 4 trạng thái sinh trưởng; giữ nguyên Model, Camera, dữ liệu, cấp độ, giá và cơ chế. Sprite 192×192, vẽ ở kích thước logic 96×96; LRU tối đa 96 sprite; thumbnail dùng chung. Không thêm giống, vòng lặp hay dependency.

- 1.7.20: chỉ polish mùa, ánh sáng và thời tiết; tuyết mùa đông là minh họa của mưa, giữ nguyên lịch và hiệu quả tưới; không thêm timer, không đổi camera, save hoặc dữ liệu gameplay.

- Từ 1.9.20: dùng một bộ panel cho cả điện thoại đứng/ngang, tablet và desktop. Bản đồ là trung tâm, thanh khu vực và công cụ chính luôn dễ tới. Danh sách dài cuộn riêng, tải từng phần và dùng metadata hiển thị tách khỏi quy tắc giống. Giữ vùng chạm ít nhất 44 CSS px, vùng an toàn màn hình, điều hướng bàn phím và tùy chọn giảm chuyển động. Cuộn con lăn chỉ zoom khi trỏ bản đồ. Đổi kích thước hoặc khu vực giữ camera, ô chọn và tiến độ trong phiên. Chạy ma trận chín kích thước và giữ HTML độc lập đầy đủ CSS/JS.

- Từ 1.10.20: tập trung điều kiện hiển thị trong FeatureUnlock, dựa trên cấp XP và quyền đã sở hữu. Giữ chức năng hướng dẫn, hồi phục, nhiệm vụ và thưởng Bộ sưu tập từ cấp 1. Ẩn mục chưa mở khỏi hai thanh điều hướng và gom thông báo chỉ khi có quyền mới trong phiên. Gieo hàng loạt dùng cùng kiểm tra và hành động gieo từng ô, xem trước tài nguyên rồi xác nhận. Giữ cấp công nghệ và phạm vi 100 ô. Nhấp, kéo và phóng to dùng chung hệ tọa độ hit-test.

- Từ 1.11.20: trạng thái ô và bảng chi tiết dùng dữ liệu canh tác hiện có. Các thao tác hàng loạt dùng chung lựa chọn, xem trước, xác nhận và lưu một lần. Giữ tưới và thu hoạch tay cả ruộng, áp dụng giới hạn công nghệ cho máy và giữ phạm vi 100 ô. Chặn nhấn lặp theo ô và công cụ. Hiệu ứng chỉ dùng để phản hồi, giới hạn số lượng và tắt khi ẩn tab hoặc giảm chuyển động.

- Phát hành sau mỗi bản cập nhật: khi kiểm thử đạt, tự động hợp nhất vào `main` và triển khai GitHub Pages theo quy trình hiện có. Xác minh đúng commit trên `main` và lần triển khai thành công trước khi báo hoàn tất. Giữ nguyên URL và không force push. Nếu kiểm thử, quyền GitHub hoặc triển khai bị chặn, báo rõ trạng thái.
