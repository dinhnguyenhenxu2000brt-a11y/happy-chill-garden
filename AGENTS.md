# Happy Chill Garden — project rules
Bản tổng hợp mới từ các quy tắc người dùng đã nêu, không phải bản AGENTS.md gốc.

## Ưu tiên tối ưu token

1. Chỉ đọc và chỉnh sửa mã nguồn liên quan trực tiếp đến bản cập nhật.
2. Tận dụng tối đa các module và chức năng hiện có.
3. Không phân tích lại toàn bộ hệ thống nếu không cần thiết.
4. Không tái cấu trúc các thành phần ngoài phạm vi yêu cầu.
5. Kiểm thử các chức năng bị ảnh hưởng và bảo đảm không gây lỗi dây chuyền.
6. Tập trung triển khai thực tế, hạn chế giải thích dài dòng.
7. Báo cáo ngắn gọn kết quả sau khi hoàn thành.

## Quy tắc phát triển

- Mobile First; tối ưu – nâng cấp – phát triển; ưu tiên chạm, vuốt và thu phóng tự nhiên.
- Chỉ đọc/chỉnh mã liên quan; tận dụng module hiện có; không tự ý phát triển ngoài yêu cầu, không chỉnh module ổn định khi không cần; không xây lại component đã có; không cài thư viện khi công nghệ hiện tại đáp ứng; không tự nâng dependency.
- 20 patch mỗi đợt (trọn một minor); patch đến .20 trước khi tăng minor. Quota được đặt từ 0.19: mỗi 10 patch thêm 1 Common nông sản, 1 Common hoa, 1 Rare; mỗi minor thêm 1 Heritage hoặc Ultra Rare gắn địa phương. Tổng mỗi 20 patch: 4 Common, 2 Rare, 1 đặc biệt. Khi quota có hiệu lực, áp dụng ngay, không chờ 100 Common. Việc tạm dừng quota sau 2.0 áp dụng theo mục Mega Update 2.0. Mỗi Heritage có tiểu sử riêng; Ultra Rare cần đúng đất và khí hậu; không mặc định GPS. Giữ nguyên giống cũ.
- Giữ dữ liệu và kiểm thử hồi quy. Không triển khai online, chăn nuôi, thủy sản, 3D khi chưa được yêu cầu.
- Home: giữ logic nhà ở độc lập UI, dữ liệu có version, không phụ thuộc renderer nông trại; chuẩn bị tái sử dụng cho Chill Home thuộc Veyracosm Social Media. Không tự triển khai đồng bộ liên game hoặc tài khoản.
- Home có đúng 5 cấp: Phổ thông, Nhà + Sân vườn, Nhà nâng cao, Biệt thự, Biệt phủ; mở khóa ở cấp người chơi 10/20/30/40/50. Quyền lợi và giá thử nghiệm có thể chỉnh. Nhà đã sở hữu trong bản v1 được bảo toàn khi chuyển đổi, cấp mới phải đạt mốc mới.
- Cổng phát hành 1.0: 12 minor chỉ là mốc dự trù tối thiểu, không tự động chuyển thế hệ. Tiếp tục 0.x đến khi người dùng kiểm thử trên web triển khai thực tế và trực tiếp chấp thuận Big Update 1.0. Từ 0.15 gộp 20 patch mỗi đợt theo yêu cầu mới.
- CharacterCore độc lập UI và lưu trữ; chỉ ngoại hình, không tăng năng suất; không tự triển khai đồng bộ liên game.
- Đất: 4 loại cơ bản (thịt, sét, cát, đá) đổi từng ô trống; 4 loại đặc biệt (đỏ, ngập mặn, canh tác, phù sa) cố định toàn ruộng. Chuyển sang hoặc từ loại đặc biệt phải cải tạo toàn ruộng, giá trên 100.000.000 VND ảo/ruộng. Phạm vi là 25 ô trước 1.17 và 30 ô từ 1.17 theo điều kiện mở khóa hiện hành. Mỗi loại có đặc tính riêng; ưu tiên đất phù hợp để tăng sản lượng và giá trị. Cực hiếm vẫn cần cả khí hậu và đất phù hợp. Mở rộng danh mục cây trồng gồm nông sản, hoa và cây cảnh. Thông số cân bằng tạm thời, không thay đổi số ruộng nếu chưa yêu cầu.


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

- Từ 1.10.20: tập trung điều kiện hiển thị trong FeatureUnlock, dựa trên cấp XP và quyền đã sở hữu. Giữ chức năng hướng dẫn, hồi phục, nhiệm vụ và thưởng Bộ sưu tập từ cấp 1. Ẩn mục chưa mở khỏi hai thanh điều hướng và gom thông báo chỉ khi có quyền mới trong phiên. Gieo hàng loạt dùng cùng kiểm tra và hành động gieo từng ô, xem trước tài nguyên rồi xác nhận. Giữ cấp công nghệ. Phạm vi nông trại là 100 ô trước 1.17 và 120 ô từ 1.17. Nhấp, kéo và phóng to dùng chung hệ tọa độ hit-test.

- Từ 1.11.20: trạng thái ô và bảng chi tiết dùng dữ liệu canh tác hiện có. Các thao tác hàng loạt dùng chung lựa chọn, xem trước, xác nhận và lưu một lần. Giữ tưới và thu hoạch tay cả ruộng, áp dụng giới hạn công nghệ cho máy và dùng phạm vi nông trại của phiên bản hiện hành. Chặn nhấn lặp theo ô và công cụ. Hiệu ứng chỉ dùng để phản hồi, giới hạn số lượng và tắt khi ẩn tab hoặc giảm chuyển động.

- Sau mỗi 3 bản cập nhật Game do người dùng yêu cầu đã hoàn thành và kiểm thử đạt, tự động hợp nhất vào `main` và triển khai lên GitHub Pages theo quy trình hiện có. Tính mỗi bản bàn giao là một bản cập nhật. Các Small Update trong cùng đợt và các lượt chỉ sửa tài liệu không tính vào chu kỳ. Nếu yêu cầu của đợt quy định phải chờ xác nhận, vẫn chờ người dùng xác nhận trước khi hợp nhất hoặc triển khai. Nếu kiểm thử không đạt, thiếu quyền hoặc triển khai bị chặn, dừng quy trình và báo rõ trạng thái. Xác minh đúng commit trên `main` và lần triển khai thành công trước khi báo hoàn tất. Giữ nguyên URL và không force push.
- Cuối mỗi đợt cập nhật Game, báo cáo bàn giao phải có link mở Game để người dùng test đúng phiên bản vừa cập nhật. Ghi rõ phiên bản và trạng thái của link. Nếu đã triển khai, dùng URL Game đã xác minh. Nếu chưa triển khai, dùng link bản xem thử hoặc tệp HTML độc lập của phiên bản đó.

- Từ 2.9, xác nhận chọn trồng phải cập nhật ngay giống đang dùng cho gieo từng ô và gieo hàng loạt. Xem trước giống không đổi lựa chọn đã xác nhận. Không tự quay lại giống vừa gieo. Gieo thủ công không bị giới hạn 3 ô, cấp độ hoặc cấp công nghệ. Người chơi có thể chọn tất cả ô hợp lệ của ruộng đang canh tác nếu đủ tài nguyên. Giữ điều kiện ô đất, giống và giới hạn riêng của máy. Giữ Balanced Harvest Economy.
- Tiêu chuẩn hình ảnh lâu dài của Game là **LIVING 2.5D ISOMETRIC HAND-PAINTED HD**. Dùng tài nguyên 2D vẽ tay có độ phân giải gốc phù hợp, phối cảnh Isometric và lớp sáng, bóng, chiều sâu để tạo cảm giác không gian. Chỉ dùng hình ảnh và phép dựng 2D, tận dụng Atlas, Renderer, Camera và Game Engine hiện có.
- Nâng cấp theo từng nhóm tài nguyên. Phân tách các vật thể hoặc bộ phận cần chuyển động độc lập, giữ tài nguyên tĩnh gộp khi vẫn đáp ứng thiết kế. Đồng bộ điểm neo, điểm chân, vùng tương tác và thứ tự chiều sâu. Ưu tiên chất lượng tài nguyên gốc khi cần bản HD.
- Giữ tính ổn định gameplay và bản lưu trong quá trình chuyển tiếp. Giữ tùy chọn giảm chuyển động và dừng hiệu ứng khi khuất. Trình bản xem trước để người dùng phê duyệt trước mọi thay đổi lớn về phong cách.

## Nhận diện thương hiệu Veyracosm

- Giữ nguyên tên **Veyracosm Social Media** và luôn dùng gradient ba màu ánh kim đặc trưng đã được phê duyệt cho phần nhận diện thương hiệu.
- Khi thiết kế lại giao diện, chỉ đổi tên, đổi màu hoặc gỡ nhận diện Veyracosm khi người dùng phê duyệt rõ ràng.
- Giữ nhận diện Veyracosm tách biệt với phong cách đồ họa riêng của từng Game. Tối ưu bố cục và trải nghiệm đồng thời bảo toàn nhận diện thương hiệu trên các kích thước màn hình.

## 1.17 — Hồi sinh Thung Lũng Xanh

- Chỉ bắt đầu gameplay 1.17 sau khi đã hoàn thành 1.16.20 và người dùng xác nhận cho phép bắt đầu. Giữ URL Game và giao diện đã duyệt. Sau khi hoàn thành và kiểm thử đạt, áp dụng quy trình tự động hợp nhất và triển khai như các bản cập nhật khác.
- Duy trì 4 ruộng, tối đa 30 ô mỗi ruộng và 120 ô toàn nông trại. Ưu tiên bố trí isometric 5 × 6. Giữ điều kiện mở từng ruộng, hỗ trợ thao tác hàng loạt từ 1–30 ô hợp lệ và cập nhật các giới hạn sức chứa liên quan. Giữ Renderer, phong cách đồ họa và thao tác camera.
- Trong các đợt sau, ưu tiên xử lý lỗi lớp cảnh chồng sai, ảnh lẫn vào nhau hoặc ảnh bị mờ khi phóng to hay thu nhỏ. Giữ Mobile First, gradient Veyracosm và các yêu cầu kiểm thử hiện có.
- Mỗi ruộng đã mở có 6 ô sống miễn phí cho người chơi mới. Các cấp 6, 11, 16 và 21 cho phép cải tạo thêm từng nhóm 6 ô, kể cả khi người chơi lên nhiều cấp cùng lúc. Đạt cấp chỉ cấp quyền cải tạo. Người chơi trả phí từng ô, chỉ đổi trạng thái khi giao dịch thành công và không được trừ tiền hai lần.
- Phân biệt đất chết chưa đủ cấp, đất chết đủ điều kiện cải tạo và đất sống. Đất chết có tông đen nhạt hoặc xám than, khô và nứt nhẹ, kèm chỉ báo khóa hoặc cải tạo gọn. Hiển thị cấp yêu cầu, phí và số dư khi xem ô. Chặn gieo, tưới, bón, thu hoạch, đổi loại đất và bỏ qua đất chết trong thao tác hàng loạt.
- Dùng thu nhập thực, giá hạt, lợi nhuận và tốc độ lên cấp để xác định bốn nhóm phí cải tạo tăng dần. Công bố bảng giá và căn cứ, tránh chặn tiến trình vì thiếu vốn. Mọi thay đổi giá, thưởng hoặc cơ chế kinh tế cũ cần người dùng phê duyệt trước.
- Giữ tám loại đất và đặc tính, chi phí đất đặc biệt hiện có. Từ 1.17, cải tạo toàn ruộng liên quan đất đặc biệt hỗ trợ đủ 30 ô mỗi ruộng theo điều kiện mở khóa hiện hành, không cấp quyền hoặc chuyển đất chết thành đất sống. Nếu quy tắc xung đột, báo phương án trước khi thay đổi cơ chế kinh tế cũ.
- Giữ ID, quyền sở hữu và dữ liệu của 100 ô cũ, gồm cây đang lớn và thời gian sinh trưởng. Cấp ID riêng cho 20 ô mới, áp dụng quy tắc cải tạo cho ô mới. Migration phải chạy lại an toàn, không thu phí hồi tố, không tước ô đã sở hữu và giữ tiền, XP, vật phẩm, tiến độ. Giữ khóa lưu trữ nếu không có lý do kỹ thuật cần đổi.
- Mở rộng hệ nhiệm vụ hiện có theo nhóm gieo trồng, chăm sóc, thu hoạch, kinh doanh, cải tạo, thổ nhưỡng, sưu tầm, khám phá, sản xuất, nhà cửa, nhân vật và tiến trình ruộng. Phân nhóm hằng ngày, hằng tuần, hành trình, mùa vụ, dân làng và đặc biệt theo cơ chế sẵn có. Chỉ giao nhiệm vụ khả thi với cấp, tài nguyên và chức năng đã mở. Hiện mục tiêu, tiến độ, phần thưởng, trạng thái đang thực hiện, hoàn thành hoặc đã nhận.
- Thành tựu có tên, mô tả, điều kiện, tiến độ, thưởng và bộ lọc nhóm/trạng thái. Dùng Đồng, Bạc, Vàng, Bạch Kim và Kim Cương cho các thành tựu tích lũy phù hợp. Giữ thành tựu cũ và dùng lại lịch sử xác thực. Chặn tính đúp tiến độ và nhận đúp phần thưởng. Dùng panel hiện có để giữ diện tích vườn.
- Chỉ cập nhật khu vực bị ảnh hưởng, không vẽ lại cả 120 ô và không tạo bộ hẹn giờ riêng từng ô. Kiểm thử hồi quy và migration trước khi xác nhận 1.17.20, gồm 1366×768, 390×844 và 844×390.
- Bảo toàn tên và gradient ba màu ánh kim **Veyracosm Social Media** trên mọi bố cục. Dùng Cosmic Cyan `#83E6FF`, Cosmic Purple `#C1A4FF` và Cosmic Pink `#FFB6EC`. Giữ riêng bảng màu và phong cách đồ họa của Game.
- Tạm dừng quota bổ sung giống trong suốt 1.17. Không mở rộng sang Animal Farm, Aqua Farm, Multiplayer, backend, Supabase, tài khoản, đồng bộ liên thiết bị hoặc liên Game, 3D hay thanh toán tiền thật. Không tự chuyển sang 1.18.

## 1.18 — Thung Lũng Tràn Đầy Sức Sống

- Giữ giao diện đã duyệt, 4 ruộng × 30 ô, điều kiện cải tạo, nhiệm vụ và thành tựu 1.17. Cải thiện các module sẵn có, dùng khóa lưu hiện tại và chỉ thống kê dữ liệu có thể xác minh.
- Riêng 1.18, chờ người dùng xác nhận trước khi hợp nhất hoặc triển khai. Tạm dừng bổ sung giống và địa phương trong chu kỳ này.

## Mega Update 2.0 — The Flourishing Garden

- Ngoại lệ quota áp dụng riêng cho 2.0. Bản 2.0 đã thêm đúng 28 giống, gồm 12 nông sản thường, 8 hoa thường, 5 Rare, 2 Ultra Rare và 1 Heritage. Sau 2.0, tạm dừng quota và không tự thêm giống cho đến khi người dùng yêu cầu mở lại.
- Lộ trình ưu tiên cho giai đoạn 2.x gồm Balanced Harvest Economy (2.0.1–2.0.20), Storage & Home (2.1.1–2.1.20), Home Identity & Visual Polish (2.2.1–2.2.20) và Endless Quests & Achievements (2.3.1–2.3.20), Living Garden & Universal Experience (2.4.1–2.4.20) và Layered Visual Architecture (2.5.1–2.5.20), Landscape Expansion (2.6.1–2.6.20), Visual Asset Library (2.7.1–2.7.20), Garden Decoration (2.8.1–2.8.20), Living World Evolution (2.9.1–2.9.20) và Garden Experience (2.10.1–2.10.20). Mỗi Big Update có 20 Small Update.
- Trước mỗi đợt, xác minh `main` mới nhất và dùng làm chuẩn cho các mốc đã triển khai. Kết hợp yêu cầu mới nhất của người dùng cho phần việc hiện tại. Chỉ thay quy định cũ khi trùng phạm vi và mâu thuẫn, đồng thời giữ lịch sử và các quy định không xung đột. Mỗi giai đoạn bắt đầu theo yêu cầu riêng của người dùng. Không làm lại phần đã hoàn thành hoặc tự chuyển sang mốc 2.x tiếp theo.

### UNIVERSAL IN-GAME DIALOG STANDARD

- Dùng `GameDialog` cho mọi hộp thoại của Happy Chill Garden. Các tác vụ nội bộ dùng Dialog của Game và để trình duyệt tự quản lý yêu cầu quyền truy cập bắt buộc. Cấm gọi `window.alert()`, `window.confirm()`, `window.prompt()` và các dạng gọi trực tiếp tương ứng từ mã Game.
- Xác nhận canh tác, mua bán, nâng cấp, dùng vật phẩm và thay đổi dữ liệu qua Dialog dùng chung. Gộp mỗi thao tác hàng loạt vào một bảng. Đối chiếu giá, số dư, vật phẩm và điều kiện lúc xác nhận. Hiển thị báo giá mới và yêu cầu xác nhận lại khi điều kiện đổi.
- Dùng hộp thoại nhập liệu, thông tin, cảnh báo, lỗi và phần thưởng theo đúng ngữ cảnh. Dùng Toast hoặc phản hồi hình ảnh sau khi tác vụ thành công. Giữ nút dễ chạm, hỗ trợ Escape, phục hồi focus và để đồng hồ Game tiếp tục chạy.

### Lộ trình đồ họa từ 2.15

Mỗi Big Update gồm 20 Small Update. Có thể điều chỉnh lộ trình theo kết quả và yêu cầu của người dùng. Chỉ bắt đầu từng phiên bản khi có yêu cầu riêng.

- 2.15 — Garden Stabilization.
- 2.16 — 2.5D Graphic Foundation.
- 2.17 — Advanced Sprite Separation.
- 2.18 — Botanical Layer System.
- 2.19 — Character Layer System.
- 2.20 — Architecture Layer System.
- 2.21 — Environmental Layer System.
- 2.22 — Dynamic Lighting & Shadows.
- 2.23 — Isometric Depth Evolution.
- 2.24 — Advanced 2D Animation.
- 2.25 — HD Visual Asset Evolution.
- 2.26 — Living 2.5D Integration.
- 2.27 — Graphic Performance.
- 2.28 — Garden Masterpiece.

## QUY TRÌNH 6 BƯỚC CHO TÁC VỤ LẬP TRÌNH

1. Làm rõ mục tiêu. Nếu các cách hiểu dẫn đến kết quả khác nhau đáng kể, nêu ngắn gọn các phương án và hỏi một câu để chốt. Với việc nhỏ, dễ hoàn tác, nêu giả định rồi tiếp tục.
2. Thu gọn phạm vi. Dùng lại mã hiện có. Chỉ tái cấu trúc phần trực tiếp giúp hoàn thành yêu cầu hoặc giảm rủi ro; không chạy theo số dòng code.
3. Sửa ít nhất có thể nhưng đủ giải quyết vấn đề. Mỗi thay đổi phải phục vụ yêu cầu hoặc bài kiểm thử liên quan. Không sửa lan sang phần đang hoạt động tốt.
4. Chỉ dọn mã thừa do chính lượt này tạo ra. Nếu phát hiện mã cũ có vấn đề ngoài phạm vi, ghi chú, không tự xóa.
5. Đặt tiêu chí đạt/không đạt trước khi sửa. Với lỗi, thử tái hiện và kiểm tra lại sau khi sửa. Với tính năng, kiểm tra thao tác thực tế của người dùng và các luồng có thể bị ảnh hưởng.
6. Sửa → kiểm thử → sửa tiếp nếu chưa đạt. Nếu bị chặn, báo rõ bài nào chưa chạy hoặc chưa đạt. Khi đạt, báo ngắn gọn những gì đã sửa và kiểm chứng. Chỉ commit, push, hợp nhất hoặc triển khai theo quyền đã chốt cho tác vụ và quy tắc của dự án.
