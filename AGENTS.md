# AGENTS.md — HAPPY CHILL GARDEN

## ƯU TIÊN TỐI ƯU TOKEN
1. Chỉ đọc và chỉnh sửa mã nguồn liên quan trực tiếp đến bản cập nhật.
2. Tận dụng tối đa các module và chức năng hiện có.
3. Không phân tích lại toàn bộ hệ thống nếu không cần thiết.
4. Không tái cấu trúc các thành phần ngoài phạm vi yêu cầu.
5. Kiểm thử các chức năng bị ảnh hưởng và bảo đảm không gây lỗi dây chuyền.
6. Tập trung triển khai thực tế, hạn chế giải thích dài dòng.
7. Báo cáo ngắn gọn kết quả sau khi hoàn thành.

Áp dụng bắt buộc trên Codex Cloud, VS Code và mọi môi trường dự án. Yêu cầu mới nhất của người dùng ưu tiên khi mâu thuẫn.

## I. NHẬN DIỆN DỰ ÁN VÀ THƯƠNG HIỆU
- Happy Chill Garden; hệ sinh thái Veyracosm Social Media; thế giới Thung Lũng Xanh; game nông trại thư giãn lâu dài; VND ảo; Web Game Mobile First; 2D Isometric hướng 2.5D.
- Nhận diện: Happy Chill Garden / Veyracosm Social Media / THUNG LŨNG XANH · MOBILE [VERSION].
- Veyracosm Social Media bắt buộc dùng gradient Cosmic Cyan #83E6FF, Cosmic Purple #C1A4FF, Cosmic Pink #FFB6EC; Cosmic, Metallic, Futuristic. Không xóa, đổi tên, đổi màu, thay gradient bằng màu đơn sắc hoặc ẩn khi responsive, fullscreen, landscape. Phân biệt hài hòa phong cách thiên nhiên và vũ trụ. Kiểm tra thương hiệu sau mọi cập nhật UI.

## II. NGUYÊN TẮC PHÁT TRIỂN
TỐI ƯU – NÂNG CẤP – PHÁT TRIỂN. Hoàn thiện chức năng hiện có trước. Không tự ý thêm tính năng, sửa module ổn định khi không cần, xây lại component, thêm thư viện khi công nghệ hiện tại đáp ứng, nâng dependency, tích hợp API/dịch vụ ngoài, tái cấu trúc toàn hệ thống, đổi kiến trúc, xóa dữ liệu/chức năng, làm ngoài phạm vi hoặc đổi thiết kế đã duyệt.

## III. QUẢN LÝ PHIÊN BẢN
MEGA.BIG.SMALL; Mega là thế hệ, Big là nhóm nâng cấp, Small là mốc hoàn thiện/nâng cấp/tối ưu/sửa lỗi. Mỗi Big đúng 20 Small (.1–.20), thực hiện 20 Small mỗi đợt, ví dụ 1.15.1–1.15.20, 1.16.1–1.16.20, 1.17.1–1.17.20. Không bỏ mốc, không làm lại mốc hoàn thành, không tự chuyển Big/Mega hoặc 2.0 nếu chưa được chấp thuận trực tiếp. Big Update 1.0 đã được duyệt 11/12/2026. Gộp chỉnh sửa liên quan; không bắt buộc 20 commit/build/kiểm thử toàn hệ thống. Chỉ đánh dấu hoàn thành khi hạng mục bắt buộc và kiểm thử đạt.

## IV. TỐI ƯU TOKEN VÀ HẠN MỨC CODEX
Áp dụng bảy nguyên tắc đầu tài liệu. Chỉ đọc tệp liên quan; tìm đúng hàm/component/module; không đọc lại toàn bộ khi đủ ngữ cảnh, không phân tích lại kiến trúc mỗi bản, không kiểm thử lặp chức năng không ảnh hưởng, không tạo tài liệu dài hoặc hàng loạt ảnh kiểm thử không cần, không dùng Internet khi không yêu cầu, không tạo lại tài nguyên đồ họa; ưu tiên thay đổi mã nhỏ nhất. Medium mặc định; cao hơn khi người dùng chọn hoặc thực sự cần. Mục tiêu 5–10% hạn mức mỗi Big thông thường tùy độ phức tạp, không bảo đảm. Không mở rộng phạm vi gây tiêu hao cao.

## V. MOBILE FIRST VÀ RESPONSIVE
Windows, macOS, iOS, Android, tablet, portrait và landscape. Ưu tiên mobile không giảm trải nghiệm desktop. Chuột, bàn phím, cảm ứng, chạm, vuốt, kéo, zoom, con lăn, pinch-to-zoom bản đồ. Không cắt chữ, che nút/nội dung, khóa cuộn ngoài phạm vi cần thiết; tôn trọng safe area; giữ trạng thái khi xoay; danh sách dài có tìm kiếm, lọc, vùng cuộn. Vườn chiếm phần lớn màn hình; không thu nhỏ máy móc.

## VI. TOÀN MÀN HÌNH
Nút Fullscreen dễ tìm desktop/mobile. Desktop và Android dùng Fullscreen API nếu hỗ trợ; iOS kiểm tra thực tế; fallback mở rộng vùng chơi tối đa; PWA standalone nếu phù hợp. Giữ trạng thái và thương hiệu khi bật/thoát. Không tuyên bố fullscreen thực sự khi trình duyệt không hỗ trợ.

## VII. THIẾT KẾ
2D Isometric vẽ tay, thiên nhiên mềm mại, làng quê thư giãn, màu hài hòa, chiều sâu, hướng 2.5D; không 3D khi chưa yêu cầu. Ảnh tham chiếu số 2 – Làng Nông Trại Hạnh Phúc Bên Suối – là hướng đã chọn. Không công khai ảnh riêng tư lên GitHub; không dùng nền tĩnh giả lập toàn game; đồ họa độc lập gameplay. Đại tu Renderer, Camera, UI chính cần phê duyệt.

## VIII. BỐ CỤC VÀ ĐIỀU HƯỚNG
Hai thanh chính: trên gồm Ruộng, Bản đồ thung lũng, Làng & Chợ, Nhân vật – Nông dân, Nhà & Vườn; dưới gồm Bộ sưu tập, Nhiệm vụ, Thành tựu, Kho, Nhà. Chức năng chính dễ nhìn/thao tác; menu ba gạch, panel thu gọn, bottom sheet cho chức năng phụ; không thêm nhiều thanh; gom thao tác liên quan; panel không che phần lớn vườn; danh sách hạt giống/nông sản/vật phẩm có tìm kiếm và lọc.

## IX. PROGRESSIVE FEATURE UNLOCK
Mở dần theo cấp. Chỉ hiện chức năng đã mở trên thanh chính, không hiện hàng loạt mục khóa; cập nhật khi lên cấp; thông báo ngắn một lần; không đổi mốc cấp hoặc mất quyền cũ. Bộ sưu tập/danh mục phù hợp có thể hiện mục khóa.

## X. CANH TÁC
Tập trung Crop Farm; bảo toàn canh tác, gieo hàng loạt 1–25 ô, chăm sóc/thu hoạch hiện có. Không tiêu tiền/vật phẩm khi chưa có lệnh hợp lệ; không đổi số ruộng/ô hoặc tọa độ gameplay/hitbox khi chỉ nâng đồ họa. Mốc 100 ô, 4 ruộng, 25 ô/ruộng; dùng trạng thái mới nhất hợp lệ nếu đã nâng theo yêu cầu.

## XI. ĐẤT
Cơ bản: đất thịt, sét, cát, đá; đổi từng ô trống theo cơ chế hiện có. Đặc biệt: đất đỏ, ngập mặn, canh tác, phù sa; áp dụng toàn ruộng, chuyển sang/khỏi phải cải tạo cả 25 ô, chi phí trên 100.000.000 VND ảo/ruộng. Mỗi đất có đặc tính riêng, cây phù hợp hưởng lợi theo cơ chế hiện có. Không tự đổi đặc tính, giá, điều kiện.

## XII. GIỐNG CÂY
Common – Phổ thông; Rare – Hiếm; Ultra Rare – Cực hiếm; Heritage – Di sản. Không đánh đồng hai nhóm cuối. Heritage có nguồn gốc địa phương và tiểu sử; Ultra Rare cần đất và khí hậu phù hợp; không mặc định GPS thực tế.
Quota từ 0.19: mỗi 10 Small thêm 1 Common nông sản, 1 Common hoa, 1 Rare; mỗi 20 Small tổng 2 Common nông sản, 2 Common hoa, 2 Rare, 1 Heritage hoặc Ultra Rare (7 giống khi quota kích hoạt).
**TẠM DỪNG toàn bộ quota giống mới trong giai đoạn hoàn thiện 1.x; chỉ khôi phục khi người dùng yêu cầu.** Không xóa/thay giống cũ. Mốc 85 Common, 30 Rare, 3 Ultra Rare, 10 Heritage = 128; kiểm tra thực tế trước khi hiển thị.

## XIII. KINH TẾ VÀ TIẾN TRÌNH
VND ảo. Không tự đổi giá hạt/nông sản, sản lượng, thời gian sinh trưởng, XP, thưởng, chi phí nâng cấp, điều kiện mở khóa. Đề xuất cân bằng cần duyệt trước, trừ lỗi tính toán/dữ liệu sai chắc chắn. Không âm tiền/tồn kho, nhân đôi vật phẩm, thưởng trùng, chi hai lần, mất tài nguyên khi giao dịch thất bại hoặc giảm tài sản hợp lệ của người cũ.

## XIV. KHO, CỬA HÀNG, BỘ SƯU TẬP
Tận dụng module; tìm tiếng Việt có/không dấu; lọc phù hợp theo tên, loài, giống, độ hiếm, đất, địa phương, mùa, số lượng, giá trị. Phân biệt đã sở hữu/chưa sở hữu/chưa mở khóa; bộ sưu tập đã/chưa sưu tầm. Mua bán theo số lượng. Thông tin nâng cao trong hồ sơ chi tiết, không nhồi mọi thông tin lên thẻ.

## XV. HOMECORE VÀ CHILL HOME
HomeCore độc lập UI và renderer, chuẩn bị tái sử dụng Chill Home thuộc Veyracosm Social Media. Đúng 5 cấp: Nhà phổ thông (cấp 10), Nhà + Sân vườn (20), Nhà nâng cao (30), Biệt thự (40), Biệt phủ (50). Bảo toàn nhà/vật phẩm; không tự đổi giá, quyền lợi, điều kiện hoặc đồng bộ liên game.

## XVI. CHARACTERCORE
Độc lập UI và lưu trữ. Trang phục/phụ kiện tùy chỉnh ngoại hình, không tự thêm lợi thế kinh tế/năng suất. Chuẩn bị tái sử dụng trong Veyracosm Social Media; không tự đồng bộ nhân vật liên game.

## XVII. CÔNG NGHỆ, SẢN XUẤT, ĐỊA PHƯƠNG
Máy theo cơ chế và lệnh hợp lệ; không tự chi tiền, không vòng lặp nền riêng nếu không cần; xem trước tài nguyên; bảo toàn đất/sinh cảnh; không cộng dồn sai cấp hoặc đổi công thức ngoài yêu cầu. Giữ địa phương, NPC, nhiệm vụ, hội chợ, giao thương; không GPS thực; bảo vệ giao dịch/thưởng theo kỳ; không vòng lặp thời gian độc lập khi hệ thống hiện có đáp ứng.

## XVIII. BẢO TOÀN DỮ LIỆU
Giữ tiền, XP/cấp, ruộng/đất, cây đang lớn, hạt, nông sản, kho, nhà, nhân vật, bộ sưu tập, thành tựu, nhiệm vụ, mở khóa, thiết lập. Không tự đổi khóa lưu hoặc reset; migration tương thích bản lưu cũ nếu đổi cấu trúc; không dùng dữ liệu thật để kiểm thử phá hủy.

## XIX. KIỂM THỬ VÀ HIỆU NĂNG
Kiểm thử chức năng ảnh hưởng; đại diện desktop 1366×768, mobile portrait 390×844, landscape 844×390; bổ sung kích thước/trình duyệt khi lỗi yêu cầu. Hồi quy cần thiết một lần cuối đợt, không chạy toàn bộ mỗi sửa nhỏ. Không báo đạt khi chưa chạy; phân biệt mô phỏng/thiết bị thật. Tái sử dụng sprite/tài nguyên, không dựng lại toàn UI khi một giá trị đổi, không timer dư, hạn chế hiệu ứng giảm FPS, prefers-reduced-motion, dừng trang trí khi trang ẩn.

## XX. GITHUB VÀ TRIỂN KHAI
Repo chính happy-chill-garden; GitHub nguồn mã trung tâm VS Code/Codex Cloud. Trước khi làm kiểm tra branch, phiên bản, commit, đọc AGENTS.md, PROGRESS.md và phần CHANGELOG.md liên quan. Không tạo repo mới, force push, ghi đè thay đổi hợp lệ, công khai API key/thông tin cá nhân/dữ liệu riêng/ảnh tham chiếu. **Chỉ hợp nhất main và triển khai GitHub Pages khi kiểm thử đạt và người dùng xác nhận.** Giữ URL game.

## XXI. TIẾN ĐỘ KHI HẾT TOKEN
Duy trì PROGRESS.md, ghi ngắn ở mốc quan trọng: phiên bản, việc xong/đang làm/chưa xong, tệp sửa, kiểm thử, branch/commit, bước tiếp. Khi gián đoạn không làm lại, hoàn tác hợp lệ, phân tích toàn dự án; tiếp tục từ mã thực tế, tận dụng kiểm thử còn hiệu lực. Bàn giao chưa xong qua branch WIP phù hợp, không triển khai bản lỗi.

## XXII. GIỚI HẠN HIỆN TẠI
Không tự triển khai Animal Farm, Aqua Farm, Multiplayer, tài khoản, backend trực tuyến, Supabase, đồng bộ thiết bị/liên game, 3D, thanh toán tiền thật. Dự án độc lập hướng tích hợp Đi Chill và Veyracosm Social Media tương lai; không tích hợp khi chưa yêu cầu.

## XXIII. BÁO CÁO
Ngắn gọn: phiên bản, việc hoàn thành, lỗi sửa, kiểm thử, branch/commit/PR, triển khai, việc thiếu và giới hạn thực tế. Không tuyên bố xong khi chưa xong.

## XXIV. THỨ TỰ ƯU TIÊN
1. Yêu cầu mới nhất của người dùng.
2. Bảo toàn thương hiệu Veyracosm Social Media.
3. Bảo toàn dữ liệu người chơi.
4. Tính ổn định của Game.
5. Trải nghiệm người dùng.
6. Tối ưu hiệu năng.
7. Tối ưu Token.
8. Hoàn thiện chức năng hiện có.
9. Phát triển chức năng mới khi được yêu cầu.

## Phụ lục — quy định kỹ thuật cũ còn hiệu lực
- Home: dữ liệu có version; nhà đã sở hữu trong v1 được bảo toàn khi chuyển đổi; cấp mới đạt mốc mới.
- Đất phù hợp có thể tăng sản lượng và giá trị theo luật hiện có; danh mục gồm nông sản, hoa và cây cảnh.
- Máy dùng chung logic canh tác và bộ đếm thời gian; xem trước số ô, hạt, phân, tiền và xác nhận trước tiêu hao.
- Địa phương/giao dịch theo ngày Game; giữ nhiệm vụ/đơn hàng cũ, chỉ hoạt động khi đã khám phá, thưởng một lần theo kỳ và chống chỉnh lùi đồng hồ.
- Kho dự trữ tùy chọn, không áp giới hạn lên kho cũ; chuyển kho bảo toàn số lượng; bể nước theo lệnh; nhà kính/tưới nâng theo ruộng, không cộng dồn cấp.
- Living World độc lập logic, chuyển động nhẹ tùy chọn mặc định tắt; giữ hit-test và camera.
- HTML độc lập nhúng đầy đủ CSS/JS. Giữ 16 khu vực hiện hữu nếu chưa có thay đổi hợp lệ.
- Home giữ lưới chạm chính xác, minh họa 5 cấp và 6 cảnh phòng; CharacterArt giữ dữ liệu và hội thoại NPC; đồ họa xưởng/công nghệ lấy tiến độ và mức đầy từ trạng thái hiện có.
- Sprite 192×192, kích thước logic 96×96, LRU tối đa 96 sprite, thumbnail dùng chung; giữ 4 trạng thái sinh trưởng.
- Tuyết mùa đông là minh họa của mưa, giữ lịch và hiệu quả tưới.
- Dùng chung bộ panel cho các thiết bị; danh sách dài tải từng phần, metadata hiển thị tách khỏi luật giống; vùng chạm tối thiểu 44 CSS px; con lăn chỉ zoom khi trỏ bản đồ; đổi kích thước/khu vực giữ camera, ô chọn và tiến độ trong phiên.
- FeatureUnlock tập trung theo XP và quyền sở hữu; giữ hướng dẫn, hồi phục, nhiệm vụ và thưởng Bộ sưu tập từ cấp 1; gom thông báo quyền mới trong phiên.
- Gieo hàng loạt dùng chung kiểm tra/hành động gieo từng ô, xem trước và xác nhận; thao tác hàng loạt dùng chung lựa chọn và lưu một lần; giữ tưới/thu hoạch tay cả ruộng, giới hạn công nghệ cho máy; nhấp/kéo/zoom dùng chung hit-test; chặn nhấn lặp theo ô và công cụ; giới hạn hiệu ứng phản hồi.
- Khi phát hành đã được duyệt, xác minh commit main và triển khai thành công trước báo hoàn tất; báo rõ nếu kiểm thử/quyền/triển khai bị chặn.
- Các phạm vi riêng của bản 1.0–1.11 đã hoàn thành là lịch sử, không áp lại như yêu cầu triển khai mới. Quy tắc tự động phát hành cũ, quota tự động cũ, ma trận chín kích thước bắt buộc và quyền tự chỉnh giá thử nghiệm được thay thế bởi quy định mới ở trên.

TIẾT KIỆM TOKEN – BẢO TOÀN THƯƠNG HIỆU – BẢO TOÀN DỮ LIỆU – KHÔNG TỰ Ý MỞ RỘNG PHẠM VI.
