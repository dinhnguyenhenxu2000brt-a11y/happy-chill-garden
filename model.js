const CROPS={carrot:{name:'Cà rốt',icon:'🥕',cost:10,price:24,seconds:18},corn:{name:'Ngô',icon:'🌽',cost:18,price:42,seconds:35},tomato:{name:'Cà chua',icon:'🍅',cost:25,price:60,seconds:55},lettuce:{name:'Xà lách',icon:'🥬',cost:30,price:72,seconds:70,level:2},pumpkin:{name:'Bí đỏ',icon:'🎃',cost:45,price:108,seconds:95,level:3},strawberry:{name:'Dâu tây',icon:'🍓',cost:60,price:145,seconds:120,level:4}};
Object.assign(CROPS,{potato:{name:'Khoai tây',icon:'🥔',cost:70,price:165,seconds:150,level:5},eggplant:{name:'Cà tím',icon:'🍆',cost:85,price:195,seconds:180,level:6},apple:{name:'Táo',icon:'🍎',cost:120,price:115,seconds:210,level:7,regrow:3},orange:{name:'Cam',icon:'🍊',cost:150,price:140,seconds:260,level:8,regrow:3}});
Object.assign(CROPS,{rice:{name:'Lúa',icon:'🌾',cost:100,price:230,seconds:190,level:6},coffee:{name:'Cà phê',icon:'☕',cost:180,price:155,seconds:300,level:9,regrow:3},tea:{name:'Trà',icon:'🍃',cost:160,price:135,seconds:240,level:8,regrow:3},goldenCarrot:{name:'Cà rốt vàng',icon:'🥕',cost:220,price:510,seconds:330,level:10,rare:true},whiteStrawberry:{name:'Dâu tây trắng',icon:'🍓',cost:300,price:710,seconds:420,level:12,rare:true}});
Object.assign(CROPS,{cucumber:{name:"Dưa leo",icon:"🥒",cost:35,price:85,seconds:80,level:3}});
Object.assign(CROPS,{radish:{name:'Củ cải trắng',icon:'🌱',cost:40,price:98,seconds:90,level:4},purpleCorn:{name:'Ngô tím',icon:'🌽',cost:240,price:560,seconds:350,level:10,rare:true},blackTomato:{name:'Cà chua đen',icon:'🍅',cost:280,price:650,seconds:390,level:11,rare:true},purplePotato:{name:'Khoai tây tím',icon:'🥔',cost:320,price:750,seconds:450,level:12,rare:true},heritageRice:{name:'Lúa di sản Suối Ngọc',icon:'🌾',cost:500,price:1250,seconds:600,level:13,heritage:true,region:'jade'}});
Object.assign(CROPS,{cabbage:{name:"Bắp cải",icon:"🥬",cost:48,price:116,seconds:105,level:5}});
Object.assign(CROPS,{onion:{name:"Hành tây",icon:"🧅",cost:55,price:132,seconds:115,level:5}});
Object.assign(CROPS,{pepper:{name:'Ớt chuông',icon:'🫑',cost:65,price:155,seconds:135,level:6},blueberry:{name:'Việt quất xanh',icon:'🫐',cost:340,price:790,seconds:470,level:13,rare:true},goldenTomato:{name:'Cà chua vàng',icon:'🍅',cost:310,price:730,seconds:430,level:12,rare:true},purpleCabbage:{name:'Bắp cải tím',icon:'🥬',cost:290,price:680,seconds:410,level:11,rare:true},heritageTea:{name:'Trà Di sản Vân Sơn',icon:'🍃',cost:650,price:1650,seconds:720,level:15,heritage:true,region:'cloud'}});
Object.assign(CROPS,{beet:{name:"Củ dền",icon:"🌱",cost:72,price:172,seconds:145,level:6}});
Object.assign(CROPS,{broccoli:{name:"Bông cải xanh",icon:"🥦",cost:78,price:186,seconds:155,level:7}});
Object.assign(CROPS,{cauliflower:{name:"Súp lơ trắng",icon:"🌱",cost:84,price:200,seconds:165,level:7}});
Object.assign(CROPS,{garlic:{name:'Tỏi',icon:'🧄',cost:88,price:210,seconds:175,level:7},sweetPotato:{name:'Khoai lang',icon:'🍠',cost:94,price:225,seconds:185,level:8},blackCarrot:{name:'Cà rốt đen',icon:'🥕',cost:360,price:850,seconds:500,level:14,rare:true},goldenBeet:{name:'Củ dền vàng',icon:'🌱',cost:390,price:920,seconds:530,level:15,rare:true},pinkPumpkin:{name:'Bí đỏ hồng',icon:'🎃',cost:420,price:990,seconds:570,level:16,rare:true},heritageOrange:{name:'Cam Di sản Hải Vân',icon:'🍊',cost:780,price:1950,seconds:840,level:17,heritage:true,region:'coast'}});
Object.assign(CROPS,{spinach:{name:'Cải bó xôi',icon:'🥬',cost:98,price:235,seconds:195,level:8},okra:{name:'Đậu bắp',icon:'🌱',cost:105,price:252,seconds:205,level:9},snowBloom:{name:'Tuyết hoa Cao nguyên Gió',icon:'❄️',cost:900,price:2250,seconds:960,level:18,ultra:true,region:'highland',habitat:{soil:'rocky',climate:'alpine'}}});
Object.assign(CROPS.heritageRice,{biography:'HERITAGE 001 — Tương truyền các gia đình Suối Ngọc tuyển hạt qua nhiều mùa lũ, giữ lại giống lúa vàng trên những thửa ruộng ven suối. Hạt giống được truyền trong lễ mừng nước, tượng trưng cho sự no đủ.'});
Object.assign(CROPS.heritageTea,{biography:'HERITAGE 002 — Những người giữ vườn Vân Sơn truyền nhau cách hái trà khi sương tan. Các búp trà từ vườn cổ được gìn giữ như món quà của núi, dùng trong lễ đón khách đầu xuân.'});
Object.assign(CROPS.heritageOrange,{biography:'HERITAGE 003 — Dân làng Hải Vân kể rằng giống cam được giữ lại từ vườn đầu tiên trên sườn đồi ven biển. Mỗi mùa đông, quả chín được dành tặng người đi xa trở về.'});
Object.assign(CROPS,{celery:{name:'Cần tây',icon:'🌱',cost:112,price:270,seconds:215,level:9},pea:{name:'Đậu Hà Lan',icon:'🫛',cost:120,price:288,seconds:225,level:10},whiteEggplant:{name:'Cà tím trắng',icon:'🍆',cost:450,price:1070,seconds:600,level:17,rare:true},redCorn:{name:'Ngô đỏ',icon:'🌽',cost:480,price:1140,seconds:630,level:18,rare:true},purpleCauliflower:{name:'Súp lơ tím',icon:'🥦',cost:510,price:1210,seconds:660,level:19,rare:true},heritagePear:{name:'Lê Di sản Đồi Mộc',icon:'🍐',cost:950,price:2400,seconds:1020,level:20,heritage:true,region:'woodhill',biography:'HERITAGE 004 — Dân Đồi Mộc giữ giống lê từ vườn chung của làng; mỗi mùa thu họ chia quả đầu vụ cho gia đình mới dựng nhà, tượng trưng cho an cư và tình láng giềng.'}});
Object.assign(CROPS,{leek:{name:'Tỏi tây',icon:'🌱',cost:128,price:307,seconds:235,level:10},zucchini:{name:'Bí ngòi',icon:'🥒',cost:136,price:326,seconds:245,level:11}});
Object.assign(CROPS,{turnip:{name:'Củ cải tròn',icon:'🌱',cost:144,price:345,seconds:255,level:11},greenBean:{name:'Đậu cô ve',icon:'🫛',cost:152,price:365,seconds:265,level:12},purpleCarrot:{name:'Cà rốt tím',icon:'🥕',cost:540,price:1280,seconds:690,level:20,rare:true},whitePumpkin:{name:'Bí trắng',icon:'🎃',cost:570,price:1360,seconds:720,level:21,rare:true},goldenPepper:{name:'Ớt chuông hổ phách',icon:'🫑',cost:600,price:1430,seconds:750,level:22,rare:true},heritageMulberry:{name:'Dâu tằm Di sản Làng Tơ',icon:'🍇',cost:1100,price:2780,seconds:1080,level:23,heritage:true,region:'silk',biography:'HERITAGE 005 — Làng Tơ giữ những gốc dâu tằm bên đường dệt cổ. Các gia đình truyền giống cho người mới học nghề; quả đầu mùa được chia trong ngày hội dệt, tượng trưng cho sự kiên nhẫn và khéo léo.'}});
Object.assign(CROPS,{mint:{name:'Bạc hà',icon:'🌿',cost:160,price:384,seconds:275,level:12},asparagus:{name:'Măng tây',icon:'🌱',cost:168,price:403,seconds:285,level:13}});
Object.assign(CROPS,{basil:{name:'Húng quế',icon:'🌿',cost:176,price:422,seconds:295,level:13},bokChoy:{name:'Cải thìa',icon:'🥬',cost:184,price:442,seconds:305,level:14},stripedEggplant:{name:'Cà tím sọc',icon:'🍆',cost:630,price:1500,seconds:780,level:23,rare:true},bluePotato:{name:'Khoai tây xanh lam',icon:'🥔',cost:660,price:1570,seconds:810,level:24,rare:true},blackPepper:{name:'Ớt chuông đen',icon:'🫑',cost:690,price:1640,seconds:840,level:25,rare:true},silverBloom:{name:'Hoa bạc Đỉnh Sương',icon:'✦',cost:1250,price:3150,seconds:1200,level:26,ultra:true,region:'silverpeak',habitat:{soil:'rocky',climate:'alpine'}}});
Object.assign(CROPS,{rose:{name:'Hoa hồng',icon:'🌹',cost:192,price:462,seconds:315,level:14,category:'flower'},bonsai:{name:'Tùng bonsai',icon:'🪴',cost:200,price:480,seconds:325,level:15,category:'ornamental'}});
Object.assign(CROPS,{sugarcane:{name:'Mía',icon:'🌱',cost:208,price:500,seconds:335,level:15},sunflower:{name:'Hướng dương',icon:'🌻',cost:216,price:520,seconds:345,level:16,category:'flower'},lavender:{name:'Oải hương',icon:'🪻',cost:224,price:540,seconds:355,level:16,category:'flower'},rosemary:{name:'Hương thảo',icon:'🌿',cost:232,price:560,seconds:365,level:17,category:'ornamental'},blackTulip:{name:'Tulip đen',icon:'🌷',cost:720,price:1720,seconds:870,level:26,rare:true,category:'flower'},blueRose:{name:'Hồng lam',icon:'🌹',cost:750,price:1790,seconds:900,level:27,rare:true,category:'flower'},whiteSunflower:{name:'Hướng dương trắng',icon:'🌻',cost:780,price:1860,seconds:930,level:28,rare:true,category:'flower'},heritageChrysanthemum:{name:'Cúc Di sản Làng Hoa',icon:'🌼',cost:1400,price:3500,seconds:1320,level:29,heritage:true,region:'flowerhamlet',category:'flower',biography:'HERITAGE 006 — Người Làng Hoa gìn giữ giống cúc vàng từ vườn chung bên giếng cổ. Những người thợ kết hoa truyền giống qua nhiều thế hệ; mỗi dịp hội thu, họ đặt hoa trước cửa nhà để chúc bình an và nhớ người vun trồng.'}});
Object.assign(CROPS,{"watermelon":{"name":"Dưa hấu","icon":"🍉","cost":240,"price":580,"seconds":375,"level":17,"category":"food","preferredSoils":["sandy"],"botanicalArt":{"color":"#438c54","form":"melon"}},"pineapple":{"name":"Dứa","icon":"🍍","cost":248,"price":600,"seconds":385,"level":17,"category":"food","preferredSoils":["red"],"botanicalArt":{"color":"#ddb94e","form":"pineapple"}},"daisy":{"name":"Cúc họa mi","icon":"🌼","cost":256,"price":620,"seconds":395,"level":17,"category":"flower","preferredSoils":["cultivated"],"botanicalArt":{"color":"#fff4d9","form":"daisy"}},"tulip":{"name":"Tulip đỏ","icon":"🌷","cost":264,"price":640,"seconds":405,"level":18,"category":"flower","preferredSoils":["cultivated"],"botanicalArt":{"color":"#e15362","form":"cup"}},"marigold":{"name":"Vạn thọ","icon":"🌼","cost":272,"price":660,"seconds":415,"level":18,"category":"flower","preferredSoils":["cultivated"],"botanicalArt":{"color":"#efa526","form":"daisy"}},"lotus":{"name":"Hoa sen","icon":"🪷","cost":280,"price":680,"seconds":425,"level":18,"category":"flower","preferredSoils":["clay"],"botanicalArt":{"color":"#e99cbb","form":"lotus"}},"jasmine":{"name":"Hoa nhài","icon":"🌼","cost":288,"price":700,"seconds":435,"level":19,"category":"flower","preferredSoils":["loam"],"botanicalArt":{"color":"#fff8ed","form":"daisy"}},"orchid":{"name":"Lan hồ điệp","icon":"🌸","cost":296,"price":720,"seconds":445,"level":19,"category":"flower","preferredSoils":["rocky"],"botanicalArt":{"color":"#b47bc9","form":"orchid"}},"hydrangea":{"name":"Cẩm tú cầu","icon":"🌸","cost":304,"price":740,"seconds":455,"level":19,"category":"flower","preferredSoils":["red"],"botanicalArt":{"color":"#83a8de","form":"cluster"}},"cactus":{"name":"Xương rồng","icon":"🌵","cost":312,"price":760,"seconds":465,"level":20,"category":"ornamental","preferredSoils":["sandy"],"botanicalArt":{"color":"#578f62","form":"cactus"}},"succulent":{"name":"Sen đá","icon":"🪴","cost":320,"price":780,"seconds":475,"level":20,"category":"ornamental","preferredSoils":["rocky"],"botanicalArt":{"color":"#8eae9f","form":"rosette"}},"fern":{"name":"Dương xỉ","icon":"🌿","cost":328,"price":800,"seconds":485,"level":20,"category":"ornamental","preferredSoils":["loam"],"botanicalArt":{"color":"#73a65e","form":"fern"}},"blackOrchid":{"name":"Lan tím đen","icon":"🌸","cost":810,"price":1930,"seconds":960,"level":29,"category":"flower","preferredSoils":["rocky"],"botanicalArt":{"color":"#553859","form":"orchid"},"rare":true},"heritageApricot":{"name":"Mai Di sản Bến Xuân","icon":"🌼","cost":1550,"price":3900,"seconds":1440,"level":30,"category":"flower","preferredSoils":["alluvial"],"botanicalArt":{"color":"#eec54c","form":"tree"},"heritage":true,"region":"springwharf","biography":"HERITAGE 007 — Người Bến Xuân truyền giống mai từ khu vườn cạnh bến đò cổ. Mỗi dịp đầu năm, cành mai đầu tiên được dành để chào đón người đi xa trở về, tượng trưng cho hy vọng và đoàn tụ. (Tiểu sử hư cấu trong Game.)"}});
Object.assign(CROPS,{"mango":{"name":"Xoài","icon":"🥭","cost":336,"price":813,"seconds":495,"level":21,"category":"food","preferredSoils":["red"],"botanicalArt":{"color":"#e8b74b","form":"fruitTree"},"family":"fruit"},"papaya":{"name":"Đu đủ","icon":"🌱","cost":344,"price":832,"seconds":505,"level":21,"category":"food","preferredSoils":["loam"],"botanicalArt":{"color":"#e6a04b","form":"fruitTree"},"family":"fruit"},"guava":{"name":"Ổi","icon":"🍐","cost":352,"price":852,"seconds":515,"level":21,"category":"food","preferredSoils":["alluvial"],"botanicalArt":{"color":"#b6cf75","form":"fruitTree"},"family":"fruit"},"dragonfruit":{"name":"Thanh long","icon":"🌵","cost":360,"price":871,"seconds":525,"level":22,"category":"food","preferredSoils":["sandy"],"botanicalArt":{"color":"#d94c86","form":"fruitCactus"},"family":"fruit"},"grape":{"name":"Nho","icon":"🍇","cost":368,"price":891,"seconds":535,"level":22,"category":"food","preferredSoils":["loam"],"botanicalArt":{"color":"#8755a3","form":"fruitCluster"},"family":"fruit"},"pear":{"name":"Lê","icon":"🍐","cost":376,"price":910,"seconds":545,"level":22,"category":"food","preferredSoils":["red"],"botanicalArt":{"color":"#c9d46d","form":"fruitTree"},"family":"fruit"},"ginger":{"name":"Gừng","icon":"🌱","cost":384,"price":929,"seconds":555,"level":23,"category":"food","preferredSoils":["sandy"],"botanicalArt":{"color":"#d8b27c","form":"root"},"family":"root"},"turmeric":{"name":"Nghệ","icon":"🌱","cost":392,"price":949,"seconds":565,"level":23,"category":"food","preferredSoils":["sandy"],"botanicalArt":{"color":"#e7aa42","form":"root"},"family":"root"},"soybean":{"name":"Đậu tương","icon":"🫛","cost":400,"price":968,"seconds":575,"level":23,"category":"food","preferredSoils":["alluvial"],"botanicalArt":{"color":"#95ae58","form":"pod"},"family":"legume"},"hibiscus":{"name":"Dâm bụt","icon":"🌺","cost":408,"price":987,"seconds":585,"level":24,"category":"flower","preferredSoils":["loam"],"botanicalArt":{"color":"#df5965","form":"cup"},"family":"flower"},"carnation":{"name":"Cẩm chướng","icon":"🌸","cost":416,"price":1007,"seconds":595,"level":24,"category":"flower","preferredSoils":["cultivated"],"botanicalArt":{"color":"#ed94af","form":"cluster"},"family":"flower"},"snakePlant":{"name":"Lưỡi hổ","icon":"🪴","cost":424,"price":1026,"seconds":605,"level":24,"category":"ornamental","preferredSoils":["sandy"],"botanicalArt":{"color":"#6c9c63","form":"spear"},"family":"flower"},"purpleAsparagus":{"name":"Măng tây tím","icon":"🌱","cost":840,"price":2010,"seconds":990,"level":30,"rare":true,"category":"food","preferredSoils":["sandy"],"botanicalArt":{"color":"#875aa5","form":"spear"},"family":"leaf"},"saltCrystal":{"name":"Cỏ pha lê Đầm Muối","icon":"✦","cost":1700,"price":4250,"seconds":1560,"level":31,"ultra":true,"region":"saltmarsh","habitat":{"soil":"saline","climate":"temperate"},"category":"ornamental","preferredSoils":["saline"],"botanicalArt":{"color":"#a3d9d8","form":"rosette"},"family":"flower"}});
Object.assign(CROPS,{"banana":{"name":"Chuối","icon":"🍌","cost":432,"price":1045,"seconds":615,"level":25,"category":"food","preferredSoils":["alluvial"],"botanicalArt":{"color":"#e9cb55","form":"fruitTree"},"family":"fruit"},"pomelo":{"name":"Bưởi","icon":"🍊","cost":440,"price":1065,"seconds":625,"level":25,"category":"food","preferredSoils":["red"],"botanicalArt":{"color":"#cbdc70","form":"fruitTree"},"family":"fruit"},"lychee":{"name":"Vải","icon":"🍒","cost":448,"price":1084,"seconds":635,"level":25,"category":"food","preferredSoils":["red"],"botanicalArt":{"color":"#c95c55","form":"fruitCluster"},"family":"fruit"},"longan":{"name":"Nhãn","icon":"🌱","cost":456,"price":1104,"seconds":645,"level":26,"category":"food","preferredSoils":["loam"],"botanicalArt":{"color":"#c9a36b","form":"fruitCluster"},"family":"fruit"},"jackfruit":{"name":"Mít","icon":"🌱","cost":464,"price":1123,"seconds":655,"level":26,"category":"food","preferredSoils":["red"],"botanicalArt":{"color":"#b4a34b","form":"fruitTree"},"family":"fruit"},"coconut":{"name":"Dừa","icon":"🥥","cost":472,"price":1142,"seconds":665,"level":26,"category":"food","preferredSoils":["sandy"],"botanicalArt":{"color":"#9d794c","form":"fruitTree"},"family":"fruit"},"passionfruit":{"name":"Chanh dây","icon":"🌱","cost":480,"price":1162,"seconds":675,"level":27,"category":"food","preferredSoils":["loam"],"botanicalArt":{"color":"#775590","form":"fruitCluster"},"family":"fruit"},"bitterMelon":{"name":"Khổ qua","icon":"🥒","cost":488,"price":1181,"seconds":685,"level":27,"category":"food","preferredSoils":["loam"],"botanicalArt":{"color":"#71a65b","form":"pod"},"family":"fruit"},"lily":{"name":"Hoa ly","icon":"🌸","cost":496,"price":1200,"seconds":695,"level":27,"category":"flower","preferredSoils":["cultivated"],"botanicalArt":{"color":"#f3b7be","form":"cup"},"family":"flower"},"bougainvillea":{"name":"Hoa giấy","icon":"🌺","cost":504,"price":1220,"seconds":705,"level":28,"category":"flower","preferredSoils":["sandy"],"botanicalArt":{"color":"#da5e9c","form":"cluster"},"family":"flower"},"monstera":{"name":"Trầu bà lá xẻ","icon":"🪴","cost":512,"price":1239,"seconds":715,"level":28,"category":"ornamental","preferredSoils":["loam"],"botanicalArt":{"color":"#39875b","form":"spear"},"family":"flower"},"ficus":{"name":"Đa bonsai","icon":"🪴","cost":520,"price":1258,"seconds":725,"level":28,"category":"ornamental","preferredSoils":["rocky"],"botanicalArt":{"color":"#659954","form":"fruitTree"},"family":"flower"},"whiteLotus":{"name":"Sen trắng","icon":"🪷","cost":870,"price":2080,"seconds":1020,"level":32,"rare":true,"category":"flower","preferredSoils":["clay"],"botanicalArt":{"color":"#fff5e0","form":"lotus"},"family":"flower"},"heritagePomelo":{"name":"Bưởi Di sản Bến Trăng","icon":"🍊","cost":1850,"price":4650,"seconds":1680,"level":33,"heritage":true,"region":"moonwharf","category":"food","preferredSoils":["alluvial"],"botanicalArt":{"color":"#e2d875","form":"fruitTree"},"family":"fruit","biography":"HERITAGE 008 — Người Bến Trăng gìn giữ giống bưởi từ vườn bên bến sông. Vào hội trăng thu, các nhà chia quả đầu vụ cho trẻ nhỏ và khách đường xa, tượng trưng cho sự sum vầy và lòng hiếu khách."}});
// Mega Update 2.0. Prices use the same thousands-of-đ units as the existing catalogue.
const FLOURISHING_CROPS = {
 waterSpinach:{name:'Rau muống', icon:'🌿', cost:20, price:48, seconds:48, level:2, category:'food', family:'leaf', preferredSoils:['clay'], season:1, botanicalArt:{form:'leaf',color:'#528849'}},
 amaranth:{name:'Rau dền', icon:'🌿', cost:28, price:67, seconds:63, level:3, category:'food', family:'leaf', preferredSoils:['loam'], season:1, botanicalArt:{form:'leaf',color:'#a04e67'}},
 swissChard:{name:'Cải cầu vồng', icon:'🥬', cost:44, price:105, seconds:96, level:5, category:'food', family:'leaf', preferredSoils:['loam'], season:0, botanicalArt:{form:'leaf',color:'#b84d56'}},
 chicory:{name:'Rau diếp xoăn', icon:'🥬', cost:53, price:127, seconds:111, level:6, category:'food', family:'leaf', preferredSoils:['sandy'], season:3, botanicalArt:{form:'leaf',color:'#83a654'}},
 kohlrabi:{name:'Su hào', icon:'🥬', cost:62, price:149, seconds:126, level:7, category:'food', family:'root', preferredSoils:['loam'], season:3, botanicalArt:{form:'root',color:'#b1c579'}},
 jicama:{name:'Củ đậu', icon:'🌱', cost:83, price:200, seconds:174, level:8, category:'food', family:'root', preferredSoils:['sandy'], season:2, botanicalArt:{form:'root',color:'#e4ceaa'}},
 taro:{name:'Khoai môn', icon:'🌱', cost:102, price:246, seconds:204, level:9, category:'food', family:'root', preferredSoils:['clay'], season:2, botanicalArt:{form:'root',color:'#a48c99'}},
 chayote:{name:'Su su', icon:'🌱', cost:119, price:286, seconds:225, level:10, category:'food', family:'fruit', preferredSoils:['loam'], season:2, botanicalArt:{form:'vine',color:'#87ad5e'}},
 luffa:{name:'Mướp hương', icon:'🌱', cost:134, price:322, seconds:249, level:11, category:'food', family:'fruit', preferredSoils:['loam'], season:1, botanicalArt:{form:'vine',color:'#609547'}},
 starfruit:{name:'Khế', icon:'⭐', cost:168, price:404, seconds:285, level:13, category:'food', family:'fruit', preferredSoils:['alluvial'], season:1, botanicalArt:{form:'tree',color:'#ecc657'}},
 persimmon:{name:'Hồng giòn', icon:'🍊', cost:214, price:515, seconds:343, level:16, category:'food', family:'fruit', preferredSoils:['red'], season:2, botanicalArt:{form:'tree',color:'#e87937'}},
 jujube:{name:'Táo tàu', icon:'🌿', cost:253, price:610, seconds:393, level:17, category:'food', family:'fruit', preferredSoils:['sandy'], season:2, botanicalArt:{form:'tree',color:'#974c39'}},
 pansy:{name:'Hoa păng xê', icon:'🌸', cost:145, price:350, seconds:264, level:12, category:'flower', family:'flower', preferredSoils:['cultivated'], season:0, botanicalArt:{form:'flower',color:'#7853a8'}},
 snapdragon:{name:'Hoa mõm sói', icon:'🌸', cost:174, price:420, seconds:294, level:13, category:'flower', family:'flower', preferredSoils:['loam'], season:0, botanicalArt:{form:'spike',color:'#df7e9a'}},
 calendula:{name:'Cúc kim tiền', icon:'🌼', cost:199, price:480, seconds:323, level:15, category:'flower', family:'flower', preferredSoils:['sandy'], season:3, botanicalArt:{form:'flower',color:'#e39232'}},
 bluebell:{name:'Hoa chuông rừng', icon:'🪻', cost:219, price:530, seconds:347, level:16, category:'flower', family:'flower', preferredSoils:['loam'], season:0, botanicalArt:{form:'spike',color:'#596fc3'}},
 celosia:{name:'Hoa mào gà', icon:'🌺', cost:246, price:594, seconds:380, level:17, category:'flower', family:'flower', preferredSoils:['cultivated'], season:1, botanicalArt:{form:'spike',color:'#c44553'}},
 petunia:{name:'Dạ yến thảo', icon:'🌸', cost:270, price:653, seconds:414, level:18, category:'flower', family:'flower', preferredSoils:['cultivated'], season:1, botanicalArt:{form:'flower',color:'#c75a9e'}},
 californiaPoppy:{name:'Anh túc California', icon:'🌼', cost:298, price:720, seconds:449, level:19, category:'flower', family:'flower', preferredSoils:['sandy'], season:0, botanicalArt:{form:'flower',color:'#efaa42'}},
 nasturtium:{name:'Sen cạn', icon:'🌺', cost:324, price:782, seconds:483, level:20, category:'flower', family:'flower', preferredSoils:['sandy'], season:2, botanicalArt:{form:'flower',color:'#d8543e'}},
 mangosteen:{name:'Măng cụt', icon:'🟣', cost:485, price:1150, seconds:635, level:18, category:'food', family:'fruit', preferredSoils:['red'], season:1, botanicalArt:{form:'tree',color:'#67415f'}, rare:true},
 rambutan:{name:'Chôm chôm', icon:'🔴', cost:560, price:1330, seconds:714, level:21, category:'food', family:'fruit', preferredSoils:['alluvial'], season:1, botanicalArt:{form:'tree',color:'#c34e4b'}, rare:true},
 durian:{name:'Sầu riêng', icon:'🌰', cost:675, price:1605, seconds:826, level:24, category:'food', family:'fruit', preferredSoils:['red'], season:1, botanicalArt:{form:'tree',color:'#93914c'}, rare:true},
 wasabi:{name:'Cải ngựa Nhật', icon:'🌿', cost:765, price:1820, seconds:919, level:27, category:'food', family:'root', preferredSoils:['rocky'], season:0, botanicalArt:{form:'root',color:'#779660'}, rare:true},
 artichoke:{name:'Atisô', icon:'🌱', cost:835, price:1990, seconds:1000, level:30, category:'food', family:'leaf', preferredSoils:['cultivated'], season:3, botanicalArt:{form:'crown',color:'#608a62'}, rare:true},
 edelweiss:{name:'Hoa nhung tuyết', icon:'❄️', cost:1320, price:3310, seconds:1240, level:27, category:'flower', family:'flower', preferredSoils:['rocky'], season:3, botanicalArt:{form:'flower',color:'#e5e2c7'}, ultra:true, region:'highland', habitat:{soil:'rocky',climate:'alpine'}},
 alpineGentian:{name:'Long đởm núi', icon:'🪻', cost:1600, price:4010, seconds:1430, level:30, category:'flower', family:'flower', preferredSoils:['rocky'], season:3, botanicalArt:{form:'flower',color:'#3f59ad'}, ultra:true, region:'silverpeak', habitat:{soil:'rocky',climate:'alpine'}},
 heritageSapodilla:{name:'Hồng xiêm Di sản Bến Trăng', icon:'🌰', cost:1980, price:4970, seconds:1700, level:33, category:'food', family:'fruit', preferredSoils:['alluvial'], season:2, botanicalArt:{form:'tree',color:'#ac8054'}, heritage:true, region:'moonwharf', biography:'HERITAGE — Trong truyện Thung Lũng Xanh, người giữ vườn Bến Trăng dành hạt từ vụ hồng xiêm chín bên bến để trao cho các nhà vườn trong hội trăng thu.'},
};
Object.assign(CROPS,FLOURISHING_CROPS);

// Agriculture: sparse soil history; legacy plots begin at 80 fertility.
Object.assign(CROPS,{"lime":{"name":"Chanh","icon":"🍋","cost":528,"price":1278,"seconds":735,"level":29,"category":"food","preferredSoils":["loam"],"botanicalArt":{"color":"#a7c84b","form":"fruit"}},"gerbera":{"name":"Hoa đồng tiền","icon":"🌼","cost":536,"price":1297,"seconds":745,"level":29,"category":"flower","preferredSoils":["cultivated"],"botanicalArt":{"color":"#ed7e43","form":"daisy"}},"stripedTomato":{"name":"Cà chua sọc","icon":"🍅","cost":900,"price":2150,"seconds":1050,"level":34,"category":"food","preferredSoils":["loam"],"botanicalArt":{"color":"#d38e39","form":"fruit"},"rare":true},"cantaloupe":{"name":"Dưa lưới","icon":"🍈","cost":544,"price":1316,"seconds":755,"level":30,"category":"food","preferredSoils":["sandy"],"botanicalArt":{"color":"#d7b97f","form":"melon"}},"peony":{"name":"Hoa mẫu đơn","icon":"🌸","cost":552,"price":1336,"seconds":765,"level":30,"category":"flower","preferredSoils":["cultivated"],"botanicalArt":{"color":"#d88caf","form":"lotus"}},"goldOrchid":{"name":"Lan vàng","icon":"🌼","cost":930,"price":2220,"seconds":1080,"level":35,"category":"flower","preferredSoils":["rocky"],"botanicalArt":{"color":"#e6b942","form":"orchid"},"rare":true},"heritagePomegranate":{"name":"Lựu Di sản Bãi Bồi","icon":"🍎","cost":2000,"price":5000,"seconds":1800,"level":36,"category":"food","preferredSoils":["alluvial"],"botanicalArt":{"color":"#b8484f","form":"fruit"},"heritage":true,"region":"riverbank","biography":"HERITAGE 009 — Người Bãi Bồi giữ giống lựu từ vườn chung ven đê. Sau mùa nước lớn, các gia đình trao hạt giống để dựng lại vườn; quả lựu đầu vụ tượng trưng cho sự bền bỉ và sẻ chia."}});
Object.assign(CROPS,{"avocado":{"name":"Bơ","icon":"🥑","cost":560,"price":1355,"seconds":775,"level":31,"category":"food","preferredSoils":["red"],"botanicalArt":{"color":"#6d9c4b","form":"fruitTree"}},"zinnia":{"name":"Hoa cúc ngũ sắc","icon":"🌼","cost":568,"price":1375,"seconds":785,"level":31,"category":"flower","preferredSoils":["cultivated"],"botanicalArt":{"color":"#df805c","form":"daisy"}},"purpleBasil":{"name":"Húng quế tím","icon":"🌿","cost":960,"price":2290,"seconds":1110,"level":36,"category":"food","preferredSoils":["loam"],"botanicalArt":{"color":"#775589","form":"leaf"},"rare":true},"soursop":{"name":"Mãng cầu xiêm","icon":"🍐","cost":576,"price":1394,"seconds":795,"level":32,"category":"food","preferredSoils":["loam"],"botanicalArt":{"color":"#8eb15b","form":"fruitTree"}},"cosmos":{"name":"Hoa sao nhái","icon":"🌸","cost":584,"price":1413,"seconds":805,"level":32,"category":"flower","preferredSoils":["cultivated"],"botanicalArt":{"color":"#d88fa8","form":"daisy"}},"blackLily":{"name":"Ly tím sẫm","icon":"🌺","cost":990,"price":2360,"seconds":1140,"level":37,"category":"flower","preferredSoils":["cultivated"],"botanicalArt":{"color":"#593d70","form":"cup"},"rare":true},"heritagePeach":{"name":"Đào Di sản Đồi Đào","icon":"🍑","cost":2150,"price":5400,"seconds":1920,"level":38,"category":"food","preferredSoils":["red"],"botanicalArt":{"color":"#e69b84","form":"fruitTree"},"heritage":true,"region":"peachhill","biography":"HERITAGE 010 — Người Đồi Đào gìn giữ giống đào từ vườn chung trên sườn đồi. Cành đào đầu xuân được trao cho những người dựng nhà mới, gửi lời chúc bình an và mùa màng thuận lợi."}});
const SOIL_TYPES=[{name:'Đất thịt',soil:'loam',climate:'temperate',base:40,retention:180},{name:'Đất sét',soil:'clay',climate:'temperate',base:50,retention:240},{name:'Đất cát',soil:'sandy',climate:'temperate',base:25,retention:120},{name:'Đất đá',soil:'rocky',climate:'alpine',base:30,retention:150},{name:'Đất đỏ',soil:'red',base:35,retention:210},{name:'Đất ngập mặn',soil:'saline',base:60,retention:300},{name:'Đất canh tác',soil:'cultivated',base:45,retention:200},{name:'Đất phù sa',soil:'alluvial',base:55,retention:260}];
const BASIC_SOILS=SOIL_TYPES.slice(0,4).map(d=>d.soil),SOIL_BY_ID=Object.fromEntries(SOIL_TYPES.map(d=>[d.soil,d]));
const SOIL_REBUILD_COST={loam:110000000,clay:110000000,sandy:110000000,rocky:110000000,red:120000000,saline:150000000,cultivated:130000000,alluvial:140000000};
const SOIL_TRAITS={loam:'Cân bằng, phù hợp rau và cây quả',clay:'Giữ nước, phù hợp lúa',sandy:'Thoát nước nhanh, phù hợp cây củ',rocky:'Thoát nước, phù hợp cây cảnh và cây núi cao',red:'Mô phỏng đất đỏ giàu khoáng, phù hợp cây công nghiệp và cây lâu năm',saline:'Độ mặn cao, chỉ giống chịu mặn mới trồng được',cultivated:'Đất đã chuẩn bị, phù hợp rau và hoa màu',alluvial:'Giàu phù sa, phù hợp lúa, rau và cây quả'};
const SOIL_FAVORITES={sandy:'carrot goldenCarrot blackCarrot purpleCarrot radish turnip beet goldenBeet potato purplePotato bluePotato sweetPotato onion garlic leek asparagus',clay:'rice heritageRice',loam:'tomato blackTomato goldenTomato eggplant whiteEggplant stripedEggplant pepper goldenPepper blackPepper cucumber zucchini pumpkin pinkPumpkin whitePumpkin strawberry whiteStrawberry okra pea greenBean',red:'coffee tea heritageTea apple orange heritageOrange heritagePear heritageMulberry blueberry',cultivated:'lettuce cabbage purpleCabbage broccoli cauliflower purpleCauliflower spinach celery bokChoy mint basil rose sunflower lavender blackTulip blueRose whiteSunflower heritageChrysanthemum',alluvial:'corn purpleCorn redCorn rice heritageRice cucumber tomato pepper apple sugarcane',rocky:'snowBloom silverBloom bonsai rosemary',saline:''};
const SALT_TOLERANT=new Set(['asparagus','beet','goldenBeet','saltCrystal']);
for(const [id,keys] of Object.entries(SOIL_FAVORITES))for(const k of keys.split(' ').filter(Boolean)){(CROPS[k].preferredSoils||(CROPS[k].preferredSoils=[])).push(id);}
for(const k of SALT_TOLERANT)(CROPS[k].preferredSoils||(CROPS[k].preferredSoils=[])).push('saline');
for(const c of Object.values(CROPS)){if(!c.preferredSoils)c.preferredSoils=['loam'];if(!c.category)c.category=c.habitat?'flower':'food';}
const CROP_CATEGORIES={food:'Nông sản',flower:'Hoa',ornamental:'Cây cảnh'};
const EMPTY_SOIL_PLAN=Object.freeze({fields:Object.freeze({}),plots:Object.freeze({}),yield:Object.freeze({}),extra:0,bonus:0});
function soilConfig(s){return s.agriculture?.soilPlan||EMPTY_SOIL_PLAN;}
function soilConfigWrite(s){const a=agricultureGet(s);return a.soilPlan||(a.soilPlan={fields:{},plots:{},yield:{},extra:0,bonus:0});}
function fieldSoilId(s,f){return soilConfig(s).fields[f]||SOIL_TYPES[f]?.soil||'loam';}
function soilFit(s,k,i){return CROPS[k].preferredSoils.includes(soilAt(s,i).soil);}
function plantingAllowed(s,k,i){return habitatAllowed(s,k,i)&&(soilAt(s,i).soil!=='saline'||SALT_TOLERANT.has(k));}
function soilChangeCost(s,i,target){if(!plotLive(s,i)||!BASIC_SOILS.includes(target)||!BASIC_SOILS.includes(soilAt(s,i).soil)||!BASIC_SOILS.includes(fieldSoilId(s,Math.floor(i/farmSlots(s))))||soilAt(s,i).soil===target||s.tiles[i])return null;return 50000;}
function changePlotSoil(s,i,target){const cost=soilChangeCost(s,i,target);if(cost===null||s.coins<cost)return false;const p=soilConfigWrite(s);if(target===fieldSoilId(s,Math.floor(i/farmSlots(s))))delete p.plots[i];else p.plots[i]=target;s.coins-=cost;if(typeof recordFarmProgress==='function')recordFarmProgress(s,'soil');return true;}
function fieldRebuildCost(s,f,target){if(!Number.isInteger(f)||f<0||f>=s.tiles.length/farmSlots(s)||!Object.hasOwn(SOIL_BY_ID,target)||s.tiles.slice(f*farmSlots(s),(f+1)*farmSlots(s)).some(Boolean))return null;if(Array.from({length:farmSlots(s)},(_,i)=>f*farmSlots(s)+i).some(i=>!plotLive(s,i)))return null;const current=fieldSoilId(s,f);if(BASIC_SOILS.includes(current)&&BASIC_SOILS.includes(target)||current===target)return null;return SOIL_REBUILD_COST[target];}
function rebuildFieldSoil(s,f,target){const cost=fieldRebuildCost(s,f,target);if(cost===null||s.coins<cost)return false;const p=soilConfigWrite(s);p.fields[f]=target;for(let i=f*farmSlots(s);i<(f+1)*farmSlots(s);i++){delete p.plots[i];soilWrite(s,i,{fertility:80,last:null});}s.coins-=cost;return true;}
function soilYield(s,k,i){
 if(!soilFit(s,k,i))return {extra:0,bonus:0};
 const p=soilConfigWrite(s);
 p.yield[k]=((p.yield[k]||0)+1)%4;
 const bonus=Math.floor(CROPS[k].price*.15);
 const paid=Number.isSafeInteger(s.coins+bonus)&&Number.isSafeInteger(p.bonus+bonus)?bonus:0;
 s.coins+=paid;p.bonus+=paid;
 return {extra:0,bonus:paid};
}
function soilPlanValid(s){const p=s.agriculture?.soilPlan;if(p===undefined)return true;const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),num=n=>Number.isSafeInteger(n)&&n>=0,idx=(k,n)=>/^(0|[1-9]\d*)$/.test(k)&&Number(k)<n;if(!p||!obj(p.fields)||!obj(p.plots)||!obj(p.yield)||!num(p.extra)||!num(p.bonus))return false;return Object.entries(p.fields).every(([k,v])=>idx(k,s.tiles.length/farmSlots(s))&&Object.hasOwn(SOIL_BY_ID,v))&&Object.entries(p.plots).every(([k,v])=>idx(k,s.tiles.length)&&BASIC_SOILS.includes(v)&&BASIC_SOILS.includes(fieldSoilId(s,Math.floor(Number(k)/farmSlots(s)))))&&Object.entries(p.yield).every(([k,v])=>Object.hasOwn(CROPS,k)&&num(v)&&v<4)&&s.tiles.every((t,i)=>!t||plantingAllowed(s,t.kind,i));}
const CROP_FAMILIES={root:'carrot goldenCarrot blackCarrot purpleCarrot radish beet goldenBeet turnip potato purplePotato bluePotato sweetPotato onion garlic leek',leaf:'lettuce cabbage purpleCabbage spinach celery broccoli cauliflower purpleCauliflower bokChoy mint basil asparagus tea heritageTea',fruit:'tomato blackTomato goldenTomato pepper goldenPepper blackPepper eggplant whiteEggplant stripedEggplant cucumber zucchini pumpkin pinkPumpkin whitePumpkin strawberry whiteStrawberry blueberry apple orange heritageOrange heritagePear heritageMulberry coffee okra',grain:'corn purpleCorn redCorn rice heritageRice',legume:'pea greenBean',flower:'snowBloom silverBloom rose bonsai'};
function cropFamily(k){if(CROPS[k]?.family)return CROPS[k].family;if(CROPS[k]?.botanicalArt&&CROPS[k].category!=='food')return 'flower';return Object.keys(CROP_FAMILIES).find(f=>CROP_FAMILIES[f].split(' ').includes(k))||'fruit';}
function soilAt(s,i){const f=Math.floor(i/farmSlots(s)),id=soilConfig(s).plots[i]||fieldSoilId(s,f);return {...SOIL_BY_ID[id],climate:f===3&&s.exploration?.highland?'alpine':'temperate'};}
function soilRecord(s,i){return s.agriculture?.plots?.[i]||{fertility:80,last:null};}
function agricultureGet(s){return s.agriculture||(s.agriculture={version:1,plots:{},greenhouses:[],quality:{standard:0,basic:0,premium:0,bonus:0}});}
function soilWrite(s,i,patch){const a=agricultureGet(s);return a.plots[i]={...soilRecord(s,i),...patch};}
function soilMoisture(s,i,now=Date.now()){const t=s.tiles[i],d=soilAt(s,i);if(!t?.watered)return d.base;const wet=t.wetAt;if(!Number.isFinite(wet))return Math.min(100,d.base+40);const elapsed=Math.max(0,now-wet)/1000;return Math.round(d.base+40*Math.max(0,1-elapsed/d.retention));}
function soilCompost(s,i){if(!plotLive(s,i)||s.tiles[i]||soilRecord(s,i).fertility>=100||s.coins<20000)return false;soilWrite(s,i,{fertility:Math.min(100,soilRecord(s,i).fertility+25)});s.coins-=20000;return true;}
function soilRefreshWater(s,i,now=Date.now()){const t=s.tiles[i];if(!t?.watered||soilMoisture(s,i,now)>=45)return false;t.wetAt=now;return true;}
function soilFeed(s,i){soilWrite(s,i,{fertility:Math.min(100,soilRecord(s,i).fertility+12)});}
function soilCycle(s,i,now){const t=s.tiles[i],r=soilRecord(s,i);if(t.watered)t.wetAt=now;const bonus=r.fertility>=95?.05:r.fertility<40?-.05:0;t.start=Math.max(0,t.start-CROPS[t.kind].seconds*1000*bonus);}
function soilHarvest(s,i,t,now){const r=soilRecord(s,i),a=agricultureGet(s),family=cropFamily(t.kind),rotated=r.last!==null&&r.last!==family;let grade=r.fertility>=90&&soilMoisture(s,i,now)>=45?'premium':r.fertility<40?'basic':'standard';const bonus=grade==='premium'?Math.floor(CROPS[t.kind].price*.1):0;const paid=Number.isSafeInteger(s.coins+bonus)&&Number.isSafeInteger(a.quality.bonus+bonus)?bonus:0;s.coins+=paid;a.quality.bonus+=paid;if(Number.isSafeInteger(a.quality[grade]+1))a.quality[grade]++;soilWrite(s,i,{fertility:Math.max(0,Math.min(100,r.fertility+(family==='legume'?6:-8)+(rotated?8:0))),last:family});return paid;}
function greenhouse3(s,f){return !!s.agriculture?.greenhouses?.includes(f);}
function buyGreenhouse3(s,f){if(!Number.isInteger(f)||f<0||f>=s.tiles.length/farmSlots(s)||s.xp<1100||!gardenOwned(s,'buildUp',f,'greenhouse')||greenhouse3(s,f)||s.coins<1200000)return false;agricultureGet(s).greenhouses.push(f);s.coins-=1200000;return true;}
function agricultureValid(s){const a=s.agriculture,num=n=>Number.isSafeInteger(n)&&n>=0;if(!s.tiles.every(t=>!t||t.wetAt===undefined||(t.watered&&num(t.wetAt))))return false;if(a===undefined)return true;if(!a||a.version!==1||!a.plots||typeof a.plots!=='object'||Array.isArray(a.plots)||!Array.isArray(a.greenhouses)||new Set(a.greenhouses).size!==a.greenhouses.length||!a.quality||!['standard','basic','premium','bonus'].every(k=>num(a.quality[k])))return false;return Object.entries(a.plots).every(([k,r])=>/^(0|[1-9]\d*)$/.test(k)&&Number(k)<s.tiles.length&&r&&num(r.fertility)&&r.fertility<=100&&(r.last===null||Object.hasOwn(CROP_FAMILIES,r.last)))&&a.greenhouses.every(f=>num(f)&&f<s.tiles.length/farmSlots(s)&&s.xp>=1100&&gardenOwned(s,'buildUp',f,'greenhouse'));}
function rarity(k){const c=CROPS[k];return c?.heritage?'heritage':c?.ultra?'ultra':c?.rare?'rare':'common';}
function localCrop(k){return !!(CROPS[k]?.heritage||CROPS[k]?.ultra);}
function habitatAt(s,index){const d=soilAt(s,index);return index>=3*farmSlots(s)&&!s.exploration?.highland?{soil:'loam',climate:'temperate'}:{soil:d.soil,climate:d.climate};}
function habitatAllowed(s,k,index){const h=CROPS[k]?.habitat;if(!h)return true;const a=habitatAt(s,index);return a.soil===h.soil&&a.climate===h.climate;}
function ultraSaveValid(s){return s.tiles.every((t,i)=>!t||!CROPS[t.kind].ultra||(unlocked(s,t.kind)&&habitatAllowed(s,t.kind,i)))&&Object.keys(CROPS).filter(k=>CROPS[k].ultra).every(k=>!(s.inventory[k]>0||s.supplies?.[k]>0)||unlocked(s,k));}
function discoveryValid(s){return s.discovered===undefined||(Array.isArray(s.discovered)&&new Set(s.discovered).size===s.discovered.length&&s.discovered.every(k=>CROPS[k]?.heritage===true&&s.xp>=((CROPS[k].level-1)*100)&&s.exploration?.[CROPS[k].region]===true));}
const HARVEST_ECONOMY = Object.freeze({
 weights:Object.freeze([45,30,20,4,1]),
 standard:Object.freeze([100,120]),
 seasonal:Object.freeze([50,75]),
 offSeason:Object.freeze([75,100]),
 festival:Object.freeze([100,150]),
 auction:Object.freeze([101,200]),
 ceiling:200,
 rates:Object.freeze({offSeason:95,regionalTrade:115,regionalFestival:125}),
 marginRetention:.55
});
const meanCropYield=HARVEST_ECONOMY.weights.reduce((sum,weight,i)=>sum+(i+1)*weight,0)/100;
const expectedHarvest=crop=>crop.category==='ornamental'?1:meanCropYield;
for(const [key,crop] of Object.entries(CROPS)){
 crop.cost*=1000;
 const priorRevenue=crop.price*1000*(crop.regrow||1), harvests=crop.regrow||1;
 const target=crop.cost+(priorRevenue-crop.cost)*HARVEST_ECONOMY.marginRetention;
 // A single ordinary sale per cycle can finance the seeds. Carrot can do so even on a seasonal day.
 const floor=Math.ceil(crop.cost*100/(harvests*(key==='carrot'?HARVEST_ECONOMY.seasonal[1]:100)));
 crop.price=Math.max(floor,Math.floor(target/(expectedHarvest(crop)*harvests)));
}
function harvestQuantity(draw){
 let bound=0;
 for(const [i,weight] of HARVEST_ECONOMY.weights.entries()){
  bound+=weight;
  if(draw<bound)return i+1;
 }
 return HARVEST_ECONOMY.weights.length;
}
function cropPriceOffer(key,standard=100,special={}){
 const crop=CROPS[key],limits=HARVEST_ECONOMY;
 let mode='standard',percent=0;
 for(const name of ['seasonal','offSeason','festival','auction']){
  const candidate=special[name], [min,max]=limits[name];
  if(!Number.isFinite(candidate)||candidate<min)continue;
  const allowed=Math.min(candidate,max);
  if(allowed>percent){
   mode=name;percent=allowed;
  }
 }
 if(!Number.isFinite(standard))standard=limits.standard[0];
 if(mode==='standard')percent=Math.min(limits.standard[1],Math.max(limits.standard[0],standard));
 percent=Math.min(limits.ceiling,percent);
 return {base:crop.price,unit:Math.floor(crop.price*percent/100),percent,mode};
}
function marketCropOffer(key,now=Date.now()){
 const world=typeof worldAt==='function'?worldAt(now):null;
 // First day of each season has a seasonal market. Other days use the standard rate.
 if(world&&world.day%SEASON_DAYS===0&&SEASONS.some(season=>season.crops.includes(key))){
  const mode=SEASONS[world.season].crops.includes(key)?'seasonal':'offSeason';
  return cropPriceOffer(key,100,{[mode]:mode==='seasonal'?HARVEST_ECONOMY.seasonal[1]:HARVEST_ECONOMY.rates.offSeason});
 }
 return cropPriceOffer(key);
}
const marketPriceNames={standard:'Thông thường',seasonal:'Ưu đãi mùa vụ',offSeason:'Trái mùa',festival:'Lễ hội',auction:'Đấu giá'};

const money=n=>Number(n).toLocaleString('vi-VN')+' đ';
const FIELD_SLOTS=30,LEGACY_SLOTS=25;
const LAND_RESTORATION=[{level:1,cost:0},{level:6,cost:35000},{level:11,cost:60000},{level:16,cost:90000},{level:21,cost:120000}];
function farmSlots(s){return s.landVersion===1?FIELD_SLOTS:LEGACY_SLOTS;}
function plotId(index,slots=FIELD_SLOTS){
 const field=Math.floor(index/slots),local=index%slots;
 return local<LEGACY_SLOTS?field*LEGACY_SLOTS+local:100+field*5+local-LEGACY_SLOTS;
}
function plotLive(s,index){
 return Number.isInteger(index)&&index>=0&&index<s.tiles.length&&
  (s.landVersion!==1||index%FIELD_SLOTS<6||s.reclaimed.includes(plotId(index)));
}
function restorationQuote(s,index){
 if(!Number.isInteger(index)||index<0||index>=s.tiles.length||plotLive(s,index))return null;
 const {level,cost}=LAND_RESTORATION[Math.floor((index%FIELD_SLOTS)/6)];
 return {level,cost,eligible:s.xp>=(level-1)*100,affordable:s.coins>=cost};
}
function restorePlot(s,index){
 const q=restorationQuote(s,index);
 if(!q?.eligible||!q.affordable||s.tiles[index])return false;
 s.coins-=q.cost;s.reclaimed.push(plotId(index));
 if(typeof recordFarmProgress==='function'){recordFarmProgress(s,'restore');recordFarmProgress(s,'restorationCost',q.cost);}
 return true;
}
function landLayoutValid(s){
 if(!Array.isArray(s.tiles))return false;
 if(s.landVersion===undefined)return [25,50,75,100].includes(s.tiles.length)&&s.reclaimed===undefined;
 if(s.landVersion!==1||![30,60,90,120].includes(s.tiles.length)||!Array.isArray(s.reclaimed))return false;
 const allowed=new Set(s.tiles.map((_,index)=>index).filter(index=>index%FIELD_SLOTS>=6).map(index=>plotId(index)));
 return new Set(s.reclaimed).size===s.reclaimed.length&&s.reclaimed.every(id=>allowed.has(id))&&
  s.tiles.every((tile,index)=>!tile||plotLive(s,index));
}
function migrateLand(s){
 if(s.landVersion===1)return s;
 const expandedIndex=i=>Math.floor(i/LEGACY_SLOTS)*FIELD_SLOTS+i%LEGACY_SLOTS;
 const count=s.tiles.length/LEGACY_SLOTS;
 const tiles=Array(count*FIELD_SLOTS).fill(null),reclaimed=[];
 s.tiles.forEach((tile,index)=>{
  tiles[expandedIndex(index)]=tile;
  if(index%LEGACY_SLOTS>=6)reclaimed.push(index);
 });
 const remap=map=>Object.fromEntries(Object.entries(map).map(([i,value])=>[expandedIndex(Number(i)),value]));
 if(s.agriculture?.plots)s.agriculture.plots=remap(s.agriculture.plots);
 if(s.agriculture?.soilPlan?.plots)s.agriculture.soilPlan.plots=remap(s.agriculture.soilPlan.plots);
 if(Number.isInteger(s.guide?.plot))s.guide.plot=expandedIndex(s.guide.plot);
 return Object.assign(s,{landVersion:1,tiles,reclaimed});
}
const SIZE=5;
function unlocked(s,k){return Object.prototype.hasOwnProperty.call(CROPS,k)&&1+Math.floor(s.xp/100)>=(CROPS[k].level||1)&&(!CROPS[k].heritage||(s.discovered||[]).includes(k))&&(!CROPS[k].ultra||s.exploration?.[CROPS[k].region]===true)}
function fresh(expanded=false){return {...(expanded?{landVersion:1,reclaimed:[]}:{}),coins:200000,currencyVersion:1,xp:0,tiles:Array.from({length:expanded?FIELD_SLOTS:LEGACY_SLOTS},()=>null),inventory:Object.fromEntries(Object.keys(CROPS).map(k=>[k,0]))}}
function progress(tile,now=Date.now()){return tile?Math.max(0,Math.min(1,(now-tile.start)/(CROPS[tile.kind].seconds*1000))):0}
// Plant eligibility is shared by a single tap, the selected field batch and machinery.
function plantPlotIssue(state,index,kind){if(!unlocked(state,kind))return 'Chưa mở khóa hạt giống.';if(!Number.isInteger(index)||index<0||index>=state.tiles.length)return 'Ô đất không hợp lệ.';if(!plotLive(state,index))return 'Đất chết cần cải tạo.';if(state.tiles[index])return 'Ô đất đã có cây.';if(!habitatAllowed(state,kind,index))return 'Cần đúng sinh cảnh: '+SOIL_BY_ID[CROPS[kind].habitat.soil].name+' · '+(CROPS[kind].habitat.climate==='alpine'?'núi cao lạnh':'ôn hòa')+'.';if(!plantingAllowed(state,kind,index))return 'Giống này không chịu được đất ngập mặn.';return ''; }
function act(state,index,tool,kind,now=Date.now()){const tile=state.tiles[index];if(!plotLive(state,index))return 'Đất chưa thể canh tác.';if(tool==='plant'){const issue=plantPlotIssue(state,index,kind);if(issue)return issue;if(state.supplies&&state.supplies[kind]>0){state.supplies[kind]--;}else{if(localCrop(kind))return 'Thiếu hạt giống. Hãy mua tại '+REGIONS.find(r=>r.id===CROPS[kind].region).name+'.';if(state.coins<CROPS[kind].cost)return 'Không đủ tiền.';state.coins-=CROPS[kind].cost;if(typeof recordFarmProgress==='function')recordFarmProgress(state,'sowCost',CROPS[kind].cost,'',now);}state.tiles[index]={kind,start:now,watered:false,harvestSeed:Math.floor(Math.random()*0x100000000)};prepareCycle(state,index,now);if(typeof recordFarmProgress==='function')recordFarmProgress(state,'plant',1,kind,now);return 'Đã gieo '+CROPS[kind].name;}if(!tile)return 'Ô đất chưa có cây.';if(tool==='water'){if(tile.watered)return 'Cây đã được tưới.';if(progress(tile,now)>=1)return 'Cây đã chín, hãy thu hoạch!';tile.watered=true;tile.wetAt=now;tile.start-=CROPS[tile.kind].seconds*(250+50*((state.toolLevel||1)-1));if(typeof recordFarmProgress==='function')recordFarmProgress(state,'water',1,'',now);return 'Đã tưới! Cây lớn nhanh hơn.'}if(tool!=='harvest')return 'Thao tác không hợp lệ.';if(progress(tile,now)<1)return 'Cây chưa chín.';if(!Number.isSafeInteger(state.xp+10)||!Number.isSafeInteger(state.inventory[tile.kind]+harvestUnits(state,index)))return 'Kho hoặc XP đã đạt giới hạn.';const units=harvestUnits(state,index);state.inventory[tile.kind]+=units;const qualityBonus=soilHarvest(state,index,tile,now);const fit=soilYield(state,tile.kind,index);const remaining=tile.remaining??CROPS[tile.kind].regrow??1;state.tiles[index]=remaining>1?{kind:tile.kind,start:now,watered:false,remaining:remaining-1,...(tile.harvestSeed===undefined?{}:{harvestSeed:tile.harvestSeed})}:null;if(state.tiles[index])prepareCycle(state,index,now);recordSeasonHarvest(state,tile.kind,now);state.xp+=10;if(typeof recordFarmProgress==='function')recordFarmProgress(state,'harvest',1,tile.kind,now);if(CROPS[tile.kind].category==='flower'){if(typeof recordFarmProgress==='function')recordFarmProgress(state,'flower',1,'',now);}return 'Đã thu '+units+' '+CROPS[tile.kind].name+' · Kho '+state.inventory[tile.kind]+' · +10 XP'+(qualityBonus?' · chất lượng cao +'+money(qualityBonus):'')+(fit.bonus?' · đúng đất +'+money(fit.bonus):'')}



function explorationValid(s){if(Object.entries(CROPS).some(([k,c])=>c.heritage&&s.exploration?.[c.region]&&!(s.discovered||[]).includes(k)))return false;if(s.highlandEvent!==undefined&&(s.highlandEvent!==true||!s.exploration?.highland))return false;return s.exploration===undefined||(s.exploration&&typeof s.exploration==='object'&&!Array.isArray(s.exploration)&&Object.keys(s.exploration).every(k=>['village','forest','jade','highland','cloud','coast','woodhill','silk','silverpeak','flowerhamlet','springwharf','saltmarsh','moonwharf','riverbank','peachhill'].includes(k)&&s.exploration[k]===true&&s.xp>=({village:100,forest:300,jade:1200,highland:700,cloud:1400,coast:1600,woodhill:1900,silk:2200,silverpeak:2500,flowerhamlet:2800,springwharf:2900,saltmarsh:3000,moonwharf:3200,riverbank:3500,peachhill:3700}[k])));}

// Farm technology: player-triggered machinery, no background automation.
const TECH_TIERS=[{level:8,cost:750000,limit:5,name:'Dụng cụ bán tự động'},{level:16,cost:2400000,limit:10,name:'Máy canh tác'},{level:24,cost:6800000,limit:25,name:'Máy canh tác nâng cao'},{level:35,cost:18000000,limit:100,name:'Trạm quản lý toàn nông trại'}];
const TECH_ACTIONS=['plant','water','fertilize','harvest','compost'];
function techTier(s){return s.technology?.tier||0;}
function techCapacity(s){
 const tier=techTier(s);
 return tier>=3?farmSlots(s)*(tier===4?4:1):(TECH_TIERS[tier-1]?.limit||0);
}
function technologyValid(s){const t=s.technology;if(t===undefined)return true;return !!t&&t.version===1&&Number.isInteger(t.tier)&&t.tier>=1&&t.tier<=TECH_TIERS.length&&s.xp>=(TECH_TIERS[t.tier-1].level-1)*100&&t.counts&&Object.keys(t.counts).length===TECH_ACTIONS.length&&TECH_ACTIONS.every(k=>Number.isSafeInteger(t.counts[k])&&t.counts[k]>=0);}
function upgradeTech(s){const tier=techTier(s),d=TECH_TIERS[tier];if(!d||s.xp<(d.level-1)*100||s.coins<d.cost)return false;if(!s.technology)s.technology={version:1,tier:0,counts:Object.fromEntries(TECH_ACTIONS.map(k=>[k,0]))};s.coins-=d.cost;s.technology.tier++;return true;}
// Manual sowing is bounded by the active field. Other tool and machine limits remain separate.
const HAND_CARE_LEVEL=5;
function fieldPlantLimit(s){return farmSlots(s);}
function fieldCareLimit(s){
 const tier=techTier(s);
 return tier?Math.min(farmSlots(s),techCapacity(s)):s.xp>=(HAND_CARE_LEVEL-1)*100?3:0;
}
function plantBatchQuote(s,k,ids,limit,machine=true){
 const crop=CROPS[k];
 const checked=[...new Set(ids)];
 const available=crop?stock(s,k):0;
 const seeds=Math.min(available,checked.length),needed=checked.length-seeds;
 const cost=crop&&!localCrop(k)?needed*crop.cost:0;
 let issue='';
 if(!crop)issue='Chưa chọn hạt giống.';
 else if(!unlocked(s,k))issue='Chưa mở khóa hạt giống.';
 else if(!checked.length)issue='Chọn ít nhất một ô hợp lệ.';
 else if(checked.length>limit)issue='Công nghệ hiện tại chỉ xử lý '+limit+' ô/lượt.';
 else {
  for(const i of checked){issue=plantPlotIssue(s,i,k);if(issue)break;}
  if(!issue&&needed&&localCrop(k))issue='Thiếu hạt giống. Mua tại '+REGIONS.find(r=>r.id===crop.region).name+'.';
  if(!issue&&cost>s.coins)issue='Không đủ tiền.';
  if(!issue&&machine&&techTier(s)&&!Number.isSafeInteger(s.technology.counts.plant+checked.length))issue='Đã đạt giới hạn bộ đếm.';
 }
 return {ids:checked,available,seeds,needed,cost,issue};
}
function executePlantBatch(s,k,ids,limit,now=Date.now(),machine=true){
 const quote=plantBatchQuote(s,k,ids,limit,machine);
 if(quote.issue)return 0;
 // Everything is checked before any resource is spent. The command is synchronous.
 for(const i of quote.ids)act(s,i,'plant',k,now);
 if(machine&&techTier(s))s.technology.counts.plant+=quote.ids.length;
 return quote.ids.length;
}
function techPlan(s,action,k,f,fitOnly=false,now=Date.now()){
 const tier=techTier(s),empty={ids:[],cost:0,seeds:0,fertilizer:0};if(!tier||!TECH_ACTIONS.includes(action)||!Number.isInteger(f)||f< -1||f>=s.tiles.length/farmSlots(s)||(f===-1&&tier<4))return empty;
 const start=f<0?0:f*farmSlots(s),end=f<0?s.tiles.length:start+farmSlots(s),limit=techCapacity(s),ids=[];
 if(action==='plant'){
  if(!unlocked(s,k))return empty;
  const available=stock(s,k),cash=s.coins;
  for(let i=start;i<end&&ids.length<limit;i++){
   if(plantPlotIssue(s,i,k)||(fitOnly&&!soilFit(s,k,i)))continue;
   const buy=Math.max(0,ids.length+1-available);
   if(buy&&(localCrop(k)||buy*CROPS[k].cost>cash))break;
   ids.push(i);
  }
  if(!ids.length)return empty;
  const {seeds,cost,issue}=plantBatchQuote(s,k,ids,limit);
  return issue?empty:{ids,cost,seeds,fertilizer:0};
 }
 let cost=0,fertilizer=0;const cash=s.coins,stockFert=stock(s,'fertilizer');
 const accept=action==='harvest'?harvestAccumulator(s):null;
 for(let i=start;i<end&&ids.length<limit;i++){
  if(farmActionIssue(s,action,k,i,now,true))continue;
  if(action==='fertilize'){if(fertilizer>=stockFert)break;fertilizer++;}
  if(action==='compost'){if(cost+20000>cash)break;cost+=20000;}
  if(accept&&!accept(i))continue;
  ids.push(i);
 }
 return {ids,cost,seeds:0,fertilizer};
}
function techExecute(s,action,k,f,fitOnly=false,now=Date.now()){
 const plan=techPlan(s,action,k,f,fitOnly,now);
 if(!plan.ids.length)return 0;
 return executeFarmBatch(s,action,k,plan.ids,techCapacity(s),now,true);
}

function fieldBatchLimit(s,action){
 // These two hand operations could already handle a whole field in one command.
 return action==='plant'?fieldPlantLimit(s):['water','harvest'].includes(action)?farmSlots(s):fieldCareLimit(s);
}
function harvestUnits(s,i){
 const tile=s.tiles[i];
 if(!tile||CROPS[tile.kind].category==='ornamental')return 1;
 // The phase and saved planting seed determine all harvests, independent of clock and care.
 let hash=tile.harvestSeed??Math.imul(i+1,0x9e3779b1);
 for(const ch of tile.kind)hash=Math.imul(hash^ch.charCodeAt(0),0x01000193);
 hash^=Math.imul(tile.remaining??CROPS[tile.kind].regrow??1,0x85ebca6b);
 hash=Math.imul(hash^(hash>>>16),0x7feb352d);
 hash=Math.imul(hash^(hash>>>15),0x846ca68b);
 return harvestQuantity(Math.floor(((hash^(hash>>>16))>>>0)*100/0x100000000));
}
function harvestAccumulator(s){
 const quantities=new Map();
 let accepted=0;
 return i=>{
  const kind=s.tiles[i].kind,total=(quantities.get(kind)||0)+harvestUnits(s,i);
  if(!Number.isSafeInteger(s.inventory[kind]+total)||!Number.isSafeInteger(s.xp+10*(accepted+1)))return false;
  quantities.set(kind,total);accepted++;
  return true;
 };
}
function farmActionIssue(s,action,k,i,now,refresh=false){
 if(action==='plant')return plantPlotIssue(s,i,k);
 if(!Number.isInteger(i)||i<0||i>=s.tiles.length)return 'Ô đất không hợp lệ.';
 const tile=s.tiles[i];
 if(!plotLive(s,i))return 'Đất chết cần cải tạo.';
 if(action==='compost'){
  if(tile)return 'Ô đất đã có cây.';
  return soilRecord(s,i).fertility>=100?'Đất đã đủ màu mỡ.':'';
 }
 if(!tile)return 'Ô đất chưa có cây.';
 const ripe=progress(tile,now)>=1;
 if(action==='harvest')return ripe?'':'Cây chưa chín.';
 if(ripe)return 'Cây đã chín.';
 if(action==='water')return tile.watered&&(!refresh||soilMoisture(s,i,now)>=45)?'Cây đã được tưới.':'';
 if(action==='fertilize')return tile.fertilized?'Cây đã được bón phân.':'';
 return 'Thao tác không hợp lệ.';
}
function farmBatchQuote(s,action,k,selection,limit,now=Date.now(),machine=false){
 const ids=[],skipped=[];
 for(const i of new Set(selection)){
  const reason=farmActionIssue(s,action,k,i,now,machine);
  if(reason)skipped.push({i,reason});else ids.push(i);
 }
 if(action==='plant'){
  if(!machine)limit=fieldPlantLimit(s);
  if(!machine&&ids.length){
   const slots=farmSlots(s),f=Math.floor(ids[0]/slots);
   for(let i=ids.length-1;i>=1;i--)if(Math.floor(ids[i]/slots)!==f)skipped.push({i:ids.splice(i,1)[0],reason:'Chỉ gieo trong ruộng đang mở.'});
  }
  const eligible=ids.length;
  if(!machine&&ids.length&&limit>0){
   const crop=CROPS[k],available=stock(s,k);
   const local=localCrop(k);
   const affordable=available+(local?0:Math.floor(s.coins/crop.cost));
   if(affordable>0){
    const shortage=local?'Cần mua thêm hạt giống địa phương.':'Không đủ tiền bổ sung hạt.';
    for(const i of ids.splice(affordable))skipped.push({i,reason:shortage});
   }
  }
  const quote=plantBatchQuote(s,k,ids,limit,machine);
  return {...quote,eligible,issue:!ids.length&&skipped.length?skipped[0].reason:quote.issue,skipped,fertilizer:0};
 }
 const cost=action==='compost'?ids.length*20000:0,fertilizer=action==='fertilize'?ids.length:0;
 let issue='';
 if(!ids.length)issue=skipped[0]?.reason||'Chọn ít nhất một ô hợp lệ.';
 else if(ids.length>limit)issue='Giới hạn '+limit+' ô/lượt.';
 else if(cost>s.coins)issue='Không đủ tiền bồi dưỡng đất.';
 else if(fertilizer>stock(s,'fertilizer'))issue='Không đủ phân bón.';
 else if(machine&&!Number.isSafeInteger(s.technology?.counts[action]+ids.length))issue='Đã đạt giới hạn bộ đếm.';
 else if(action==='harvest'&&!ids.every(harvestAccumulator(s)))issue='Kho hoặc XP đã đạt giới hạn.';
 return {ids,skipped,cost,fertilizer,seeds:0,needed:0,issue};
}
function executeFarmBatch(s,action,k,ids,limit,now=Date.now(),machine=false){
 const quote=farmBatchQuote(s,action,k,ids,limit,now,machine);
 if(quote.issue)return 0;
 if(action==='plant')return executePlantBatch(s,k,quote.ids,machine?limit:fieldPlantLimit(s),now,machine);
 for(const i of quote.ids){
  if(action==='compost')soilCompost(s,i);
  else if(action==='water'&&s.tiles[i].watered){if(soilRefreshWater(s,i,now)&&typeof recordFarmProgress==='function')recordFarmProgress(s,'water',1,'',now);}
  else if(action==='fertilize')fertilize(s,i,now);
  else act(s,i,action,k,now);
 }
 if(machine)s.technology.counts[action]+=quote.ids.length;
 return quote.ids.length;
}
