"use strict";
/* 港澳日報 v2 資料：行程、地點座標、買票、購物清單、出發檢查
   座標來源：OpenStreetMap Nominatim 查詢（2026-11-28）。approx:true 代表只是區域位置，不是店門口。
   「官方」代表我在 2026-11-28 實際打開確認過；其他來源（旅遊網站、新聞、搜尋結果）會標明。 */

const NAMES = { pp: "旅伴 A", py: "旅伴 B" };

/* c: hk 香港 / mo 澳門；q: 丟給 Google 地圖搜尋的字 */
const PLACES = {
  hkg:        { n: "香港國際機場", c: "hk", ll: [22.3126, 113.9173], q: "Hong Kong International Airport" },
  pravo:      { n: "香港寶御酒店", c: "hk", ll: [22.2965, 114.1707], q: "Hotel Pravo Hong Kong Tsim Sha Tsui" },
  hygge:      { n: "品柔居 Hygge Residence", c: "hk", ll: [22.29802, 114.17229], q: "Hygge Residence Tsim Sha Tsui Hong Kong", approx: true },
  promenade:  { n: "尖沙咀海旁與星光大道", c: "hk", ll: [22.2994, 114.1856], q: "Tsim Sha Tsui Promenade" },
  yatlok:     { n: "一樂燒鵝（中環士丹利街）", c: "hk", ll: [22.28252, 114.15532], q: "Yat Lok Restaurant Stanley Street Central" },
  milkfill:   { n: "Milkfill 拿破崙泡芙（嘉蘭中心 G21 號舖）", c: "hk", ll: [22.29922, 114.17345], q: "Milkfill Carnarvon Plaza 20 Carnarvon Road Tsim Sha Tsui", approx: true },
  disney:     { n: "香港迪士尼樂園", c: "hk", ll: [22.3131, 114.0410], q: "Hong Kong Disneyland" },
  cwb:        { n: "銅鑼灣（崇光一帶）", c: "hk", ll: [22.2805, 114.1844], q: "SOGO Causeway Bay", approx: true },
  starferry:  { n: "天星小輪 尖沙咀碼頭", c: "hk", ll: [22.2935, 114.1680], q: "Star Ferry Tsim Sha Tsui Pier" },
  harbourcity:{ n: "海港城", c: "hk", ll: [22.2970, 114.1684], q: "Harbour City Tsim Sha Tsui" },
  chinaferry: { n: "中港城碼頭（尖沙咀）", c: "hk", ll: [22.2996, 114.1672], q: "China Ferry Terminal Tsim Sha Tsui" },
  sheungwan:  { n: "港澳碼頭（上環）", c: "hk", ll: [22.2887, 114.1524], q: "Hong Kong Macau Ferry Terminal Sheung Wan" },
  peak:       { n: "太平山頂 凌霄閣", c: "hk", ll: [22.2713, 114.1500], q: "Peak Tower Hong Kong" },
  taikwun:    { n: "大館（荷李活道 10 號）", c: "hk", ll: [22.28194, 114.15426], q: "Tai Kwun Central" },
  escalator:  { n: "中環至半山自動扶梯", c: "hk", ll: [22.2798, 114.1508], q: "Central Mid-Levels escalator" },
  lanfong:    { n: "蘭芳園 中環總店（結志街 2 號）", c: "hk", ll: [22.28264, 114.15380], q: "Lan Fong Yuen Gage Street Central" },
  temple:     { n: "廟街夜市", c: "hk", ll: [22.3064, 114.1700], q: "Temple Street Night Market" },
  ladies:     { n: "女人街（旺角）", c: "hk", ll: [22.3177, 114.1709], q: "Ladies Market Mong Kok" },
  manmo:      { n: "文武廟", c: "hk", ll: [22.2839, 114.1502], q: "Man Mo Temple Hollywood Road" },
  wts:        { n: "黃大仙祠", c: "hk", ll: [22.3428, 114.1936], q: "Wong Tai Sin Temple" },
  buddha:     { n: "天壇大佛（大嶼山昂坪）", c: "hk", ll: [22.2540, 113.9050], q: "Tian Tan Buddha Ngong Ping" },
  owls:       { n: "Owl's Choux（麼地道 32 號）", c: "hk", ll: [22.29710, 114.17472], q: "Owl's Choux Mody Road Tsim Sha Tsui" },
  sigei:      { n: "四季煲仔飯（鴉打街 50 號）", c: "hk", ll: [22.31145, 114.17053], q: "Four Season Claypot Rice Arthur Street Yau Ma Tei" },
  ausdairy:   { n: "澳洲牛奶公司（白加士街 47 號）", c: "hk", ll: [22.30461, 114.17059], q: "Australia Dairy Company Parkes Street" },
  kaikai:     { n: "佳佳甜品（白加士街 113 號）", c: "hk", ll: [22.30665, 114.17086], q: "Kai Kai Dessert Parkes Street Jordan" },
  hohung:     { n: "何洪記（希慎廣場 12 樓）", c: "hk", ll: [22.2780, 114.1830], q: "Ho Hung Kee Hysan Place Causeway Bay", approx: true },
  taicheong:  { n: "泰昌餅家（擺花街 35 號）", c: "hk", ll: [22.28262, 114.15357], q: "Tai Cheong Bakery Lyndhurst Terrace" },
  barluxe:    { n: "Bar De Luxe（H Code 7 樓，砵典乍街 45 號）", c: "hk", ll: [22.2836, 114.1546], q: "Bar De Luxe H Code 45 Pottinger Street Central", approx: true },
  linheungtst:{ n: "蓮香樓 尖沙咀（金巴利道 25 號）", c: "hk", ll: [22.30092, 114.17317], q: "Lin Heung Tea House Kimberley Road Tsim Sha Tsui", approx: true },
  tailoi:     { n: "大利來記（告利雅施利華街 35 號）", c: "mo", ll: [22.15245, 113.55591], q: "Tai Lei Loi Kei Taipa Macau" },
  fongkei:    { n: "晃記餅家（官也街 14 號）", c: "mo", ll: [22.15348, 113.55699], q: "Fong Kei Rua do Cunha Taipa" },
  cafeleon:   { n: "利安咖啡屋（地堡街）", c: "mo", ll: [22.15174, 113.55492], q: "Cafe Leon Rua do Regedor Taipa Macau", approx: true },
  litoral:    { n: "海灣餐廳（地堡街偉展閣）", c: "mo", ll: [22.15163, 113.55491], q: "Restaurante Litoral Taipa Macau", approx: true },
  manuel:     { n: "阿曼諾葡國餐廳（飛能便度街 90 號）", c: "mo", ll: [22.15633, 113.55958], q: "Manuel Cozinha Portuguesa Taipa Macau", approx: true },
  wongchikei: { n: "黃枝記（議事亭前地 17 號）", c: "mo", ll: [22.19414, 113.54018], q: "Wong Chi Kei Largo do Senado Macau" },
  yishun:     { n: "義順鮮奶（新馬路 381 號）", c: "mo", ll: [22.19468, 113.53822], q: "Yee Shun Milk Company Avenida de Almeida Ribeiro Macau", approx: true },
  lordstow:   { n: "安德魯餅店 Lord Stow's（路環）", c: "mo", ll: [22.11820, 113.55133], q: "Lord Stow's Bakery Coloane Macau" },
  clocktower: { n: "前九廣鐵路鐘樓", c: "hk", ll: [22.2945, 114.1695], q: "Former Kowloon-Canton Railway Clock Tower", approx: true },
  h1881:      { n: "1881 Heritage（廣東道 2A 號）", c: "hk", ll: [22.2961, 114.1696], q: "1881 Heritage Tsim Sha Tsui", approx: true },
  avenue:     { n: "星光大道", c: "hk", ll: [22.2934, 114.1745], q: "Avenue of Stars Tsim Sha Tsui", approx: true },
  tinhau:     { n: "油麻地天后廟", c: "hk", ll: [22.30991, 114.17069], q: "Yau Ma Tei Tin Hau Temple" },
  peaktram:   { n: "山頂纜車花園道站", c: "hk", ll: [22.2787, 114.1588], q: "Peak Tram Garden Road Terminus", approx: true },
  lugard:     { n: "盧吉道", c: "hk", ll: [22.27709, 114.14808], q: "Lugard Road Peak Hong Kong" },
  gokan:      { n: "Gokan（雪廠街 30 號）", c: "hk", ll: [22.28034, 114.15644], q: "Gokan Ice House Street Central" },
  carmo:      { n: "嘉模聖母堂", c: "mo", ll: [22.15350, 113.55877], q: "Igreja de Nossa Senhora do Carmo Taipa" },
  taipahouses:{ n: "龍環葡韻住宅式博物館", c: "mo", ll: [22.15394, 113.55973], q: "Taipa Houses Museum Macau" },
  nezha:      { n: "哪吒廟（大三巴旁）", c: "mo", ll: [22.19770, 113.54066], q: "Na Tcha Temple Macau" },
  monte:      { n: "大炮台與澳門博物館", c: "mo", ll: [22.19706, 113.54224], q: "Fortaleza do Monte Macau" },
  sanfran:    { n: "聖方濟各堂（路環）", c: "mo", ll: [22.1176, 113.5566], q: "Chapel of St Francis Xavier Coloane", approx: true },
  oct5:       { n: "十月初五馬路（路環）", c: "mo", ll: [22.11514, 113.55038], q: "Avenida de Cinco de Outubro Coloane" },
  coloanelib: { n: "路環圖書館", c: "mo", ll: [22.11666, 113.55103], q: "Biblioteca de Coloane" },
  tamkung:    { n: "路環譚公廟", c: "mo", ll: [22.11443, 113.55024], q: "Tam Kung Temple Coloane" },
  pinyue:     { n: "品粵軒（威尼斯人 1 樓 1016 號舖）", c: "mo", ll: [22.1467, 113.5602], q: "Pin Yue Xuan The Venetian Macao", approx: true },
  fello:      { n: "Fello（雲咸街 43–55 號）", c: "hk", ll: [22.2815, 114.1550], q: "Fello bar Wyndham Street Central Hong Kong", approx: true },
  kinsman:    { n: "Kinsman（卑利街 65 號）", c: "hk", ll: [22.2832, 114.1530], q: "Kinsman bar Peel Street Central Hong Kong", approx: true },
  ragtag:     { n: "RAGTAG（希慎廣場）", c: "hk", ll: [22.2780, 114.1830], q: "RAGTAG Hysan Place Causeway Bay", approx: true },
  paksikat:   { n: "百事吉（灣仔石水渠街 15 號）", c: "hk", ll: [22.2745, 114.1735], q: "Pak Sik Kat Bakery Stone Nullah Lane Wan Chai", approx: true },
  celeste:    { n: "天羽 Céleste Artisan（氹仔舊城飛能便度街 21 號）", c: "mo", ll: [22.1527, 113.5548], q: "Celeste Artisan Taipa Macau", approx: true },
  justgao:    { n: "Just 糕（關前後街 39 號）", c: "mo", ll: [22.1950, 113.5405], q: "Just Gao gelato Macau Rua dos Ervanarios", approx: true },
  sephora:    { n: "Sephora（告士打道 311 號 Windsor House 地下）", c: "hk", ll: [22.2799, 114.1857], q: "Sephora Windsor House 311 Gloucester Road Causeway Bay", approx: true },
  stussy:     { n: "Stüssy 香港（白沙道 9 號地下）", c: "hk", ll: [22.2791, 114.1846], q: "Stussy Chapter Store 9 Pak Sha Road Causeway Bay", approx: true },
  subdued:    { n: "Subdued（啟超道 6 號）", c: "hk", ll: [22.2778, 114.1838], q: "Subdued 6 Kai Chiu Road Causeway Bay", approx: true },
  bape:       { n: "BAPE STORE（希慎道 1 號地下）", c: "hk", ll: [22.2785, 114.1832], q: "BAPE STORE 1 Hysan Avenue Causeway Bay", approx: true },
  polska:     { n: "THE POLSKA TRAVELLER（銅鑼灣道 19-23 號）", c: "hk", ll: [22.2812, 114.1893], q: "The Polska Traveller 19-23 Tung Lo Wan Road Causeway Bay", approx: true },
  wings:      { n: "Cotton On 中環（皇后大道中 110-116 號 The Wings）", c: "hk", ll: [22.2818, 114.1535], q: "Cotton On The Wings Building 110 Queen's Road Central", approx: true },
  fishwharf:  { n: "澳門漁人碼頭", c: "mo", ll: [22.1985, 113.5600], q: "Macau Fisherman's Wharf", approx: true },
  fengtang:   { n: "瘋堂街（瘋堂斜巷一帶）", c: "mo", ll: [22.1978, 113.5438], q: "Rua de Sao Lazaro Macau", approx: true },
  athome:     { n: "At home living store（瘋堂一帶巷內）", c: "mo", ll: [22.1976, 113.5436], q: "At home living store Macau", approx: true },
  lilau:      { n: "亞婆井前地", c: "mo", ll: [22.1899, 113.5339], q: "Lilau Square Macau", approx: true },
  livraria:   { n: "葡文書局（板樟街 16-18 號）", c: "mo", ll: [22.1946, 113.5404], q: "Livraria Portuguesa Macau", approx: true },
  adulto:     { n: "Adulto&Joven（白沙道 15 號 4 樓，地址有出入）", c: "hk", ll: [22.2789, 114.1849], q: "Adulto Joven Pak Sha Road Causeway Bay", approx: true },
  laforet:    { n: "Laforet 東角（東角道 1 樓 150 號舖，photo juice）", c: "hk", ll: [22.2800, 114.1890], q: "Laforet Causeway Bay East Point Road photo juice", approx: true },
  loukau:     { n: "鄭家大屋（Moomhouse 在屋內）", c: "mo", ll: [22.1897, 113.5336], q: "Mandarin's House Macau", approx: true },
  eighth:     { n: "八分之一文房（雅廉訪大馬路 54C 號）", c: "mo", ll: [22.1982, 113.5428], q: "八分之一文房 One Eighth Store 雅廉訪大馬路54C 東方花園", approx: true },
  paku:       { n: "Paku Paku Bakery 百食堂（荷蘭園和隆街 2A 號）", c: "mo", ll: [22.1980, 113.5432], q: "Paku Paku Bakery Macau Hung Fok Building", approx: true },
  barbie:     { n: "Barbie Love 氹仔店（木鐸街 80-88 號）", c: "mo", ll: [22.1537, 113.5571], q: "Barbie Love Rua dos Clerigos Taipa Macau", approx: true },
  lkf:        { n: "蘭桂坊（中環酒吧區）", c: "hk", ll: [22.2808, 114.1554], q: "Lan Kwai Fong Central Hong Kong" },
  parisian:   { n: "澳門巴黎人", c: "mo", ll: [22.1436, 113.5617], q: "The Parisian Macao" },
  cod:        { n: "新濠天地 水舞間劇院", c: "mo", ll: [22.14979, 113.56787], q: "City of Dreams Macau House of Dancing Water" },
  venetian:   { n: "澳門威尼斯人", c: "mo", ll: [22.1467, 113.5602], q: "The Venetian Macao" },
  ruins:      { n: "大三巴牌坊", c: "mo", ll: [22.1975, 113.5413], q: "Ruins of St. Paul's Macau" },
  senado:     { n: "議事亭前地", c: "mo", ll: [22.1938, 113.5400], q: "Senado Square Macau" },
  rua:        { n: "官也街（氹仔舊城）", c: "mo", ll: [22.1536, 113.5570], q: "Rua do Cunha Taipa Macau" },
  taipaterm:  { n: "氹仔客運碼頭", c: "mo", ll: [22.1631, 113.5736], q: "Taipa Ferry Terminal Macau" },
  mfm:        { n: "澳門國際機場", c: "mo", ll: [22.1499, 113.5894], q: "Macau International Airport" },
  mgm:        { n: "MGM 路氹（Bar Patuá）", c: "mo", ll: [22.1459, 113.5680], q: "MGM Cotai Bar Patua" },
  stregis:    { n: "澳門瑞吉酒店（The St. Regis Bar）", c: "mo", ll: [22.1475, 113.5656], q: "The St. Regis Macao Bar" },
  ritz:       { n: "澳門麗思卡爾頓（51 樓酒吧）", c: "mo", ll: [22.1464, 113.5544], q: "The Ritz-Carlton Macau Bar & Lounge" },
  galaxy:     { n: "澳門銀河（Macallan 威士忌吧）", c: "mo", ll: [22.1474, 113.5546], q: "Galaxy Macau Macallan Whisky Bar" }
};

/* 你提供的銅鑼灣與尖沙咀購物名單（名稱照你的原文，不確定的標在 note） */
const SHOP = [
  { g: "女裝服飾", items: [["Hollister"]] },
  { g: "潮牌與運動品牌", items: [["Patagonia", "Stüssy 對面，香港限定二店"], ["Nike Lab"], ["Carhartt"]] },
  { g: "選物店", items: [["supremewhite", "名稱照原文，出發前請確認"], ["whale&co.", "二手復古軍工裝"]] },
  { g: "韓國品牌", items: [["OSOI", "韓國小包"], ["Matin Kim"], ["Hertas", "韓國香氛"]] },
  { g: "香水", items: [["Le Labo"], ["Aesop"]] }
];

/* 每日作息：10:00 到 10:30 出門，22:00 到 23:30 回飯店；酒吧夜 2 次（1/16 香港、1/18 澳門） */
const RHYTHM = "每天 10:00 到 10:30 出門、22:00 到 23:30 回飯店；1/15 約 07:55 出門吃早餐、09:00 搭車去迪士尼（10:00 開園）。酒吧夜 2 次：1/16 香港、1/18 澳門。每天吃不同的東西，美食在行程裡標「美食」。";

/* 六天行程。p 對應 PLACES；待定＝時間還沒查證，不編造。tags 含「新手必去」的是第一次去一定要排的 */
const DAYS = [
  { date: "2027-01-14", w: "四", city: "香港", title: "抵達香港，油麻地夜晚", sub: "HB703 13:40 抵達，下午入住後逛海旁、吃煲仔飯",
    route: "寶御（北京道 10 號）到尖沙咀海旁步行約 10 分鐘（估計）。晚上搭港鐵荃灣線尖沙咀到油麻地 2 站，四季煲仔飯在油麻地站旁，星光大道過去含走路約 18 分鐘；四季走到廟街夜市約 9 分鐘（Google 地圖 12/12 查）。",
    items: [
    { time: "11:35", title: "HB703 桃園機場 T1 → 香港機場 T1（13:40 抵達）", note: "建議 09:00 前到桃園 T1 報到。", tags: ["飛機"], p: "hkg" },
    { time: "約 14:00", title: "香港入境檢查", note: "出示：護照、列印簽名的預辦入境通知書（兩人各一）、回程機票證明。", tags: ["入境"], p: "hkg" },
    { time: "約 15:30", title: "香港寶御酒店 Hotel Pravo 入住", note: "地址：尖沙咀北京道 10 號（Trip.com 資料，第三方）。帶著大行李：機場快線到九龍站（HK$105）後，改搭計程車短程到酒店，不要拖著行李轉乘；車資沒查到。標準房 1 張雙人床。訂單：1/14 15:00 後入住、1/16 11:00 前退房。", tags: ["港鐵", "住宿"], p: "pravo" },
    { time: "16:30", title: "Milkfill 拿破崙泡芙（嘉蘭中心 G21 號舖，嘉連威老道 20 號）", note: "美食：法式千層酥皮拿破崙泡芙，招牌有開心果、朱古力爆餡；2025 年 7 月開業、常排隊，約 HK$42 到 46 一個（Weekend HK 報導）。Google 地圖寫每天 11:00 到 22:00；寶御走過去約 9 分鐘。想吃第二間可換成 Owl's Choux。", tags: ["美食"], p: "milkfill" },
    { time: "17:15", title: "尖沙咀海旁與星光大道", note: "優：免費、維港夜景。缺：風大。幻彩詠香江 2026/11/18 已結束。Milkfill 走到星光大道約 12 分鐘；1/14 日落 17:59（timeanddate）。", tags: ["步行", "新手必去"], p: "promenade" },
    { time: "18:45", title: "四季煲仔飯（油麻地鴉打街 50 號）", note: "美食：炭爐煲仔飯，推薦白鱔排骨、窩蛋牛肉、北菇滑雞。營業時間來源不一：Google 地圖寫每天 12:00 到 23:00，HK01 寫 18:00 到 01:00；18:45 到兩邊都有開。搭到油麻地站（不是佐敦），出站走 2 分鐘。煲仔飯要等 20 到 30 分鐘。", tags: ["美食"], p: "sigei" },
    { time: "20:15", title: "廟街夜市（旁邊的興記菜館 廟街 19 號可買蠔餅）", note: "優：小吃、雜貨、算命。缺：人多、要講價。興記以鹹魚煲仔飯與蠔餅出名（HK01）。", tags: ["步行", "新手必去"], p: "temple" },
    { time: "21:15", title: "旺角女人街（通菜街）", note: "雜貨與紀念品。廟街走到佐敦站搭荃灣線到旺角，含走路約 15 分鐘；沿彌敦道直接走約 21 分鐘（Google 地圖 12/12 查）。營業時間 Google 地圖沒列。", tags: ["購物", "步行"], p: "ladies" },
    { time: "22:15", title: "搭港鐵回尖沙咀", note: "旺角站搭荃灣線到尖沙咀約 3 站，含走路約 14 分鐘（Google 地圖 12/12 查）。", tags: ["港鐵"], p: "pravo" }],
    alts: [{ t: "替換：Milkfill 拿破崙泡芙", why: "你 Google 地圖收藏的店。查不到它的地址，請把收藏匯入「地圖」分頁（支援 KML 與 Google 網址）。要換掉 Owl's Choux 就改去那邊。" },
           { t: "替換：旺角女人街", why: "優：離廟街只 2 站。缺：和廟街性質重疊，二選一。" }] },
  { date: "2027-01-15", w: "五", city: "香港", title: "香港迪士尼樂園", sub: "整天在園區，早餐與宵夜都在佐敦的白加士街",
    route: "寶御到佐敦站 1 站，澳洲牛奶公司在白加士街 47 號，佳佳甜品在同一條街 113 號，所以早上和深夜兩餐都在同一條街。寶御走到澳洲牛奶公司約 17 分鐘；佐敦到迪士尼約 55 分鐘：荃灣線→荔景轉東涌線→欣澳轉迪士尼線；迪士尼回佐敦約 1 小時（Google 地圖 12/12 查）。",
    items: [
    { time: "08:15", title: "澳洲牛奶公司（佐敦白加士街 47-49 號地下）", note: "美食：炒蛋多士、火腿通粉。營業時間來源不一：2022 食評寫週一到五 06:45 到 20:00、週六到 18:00、週日休；較新攻略寫 07:30 到 22:00。週五早上都有開；Google 地圖寫 07:30 開門、只收現金。常排隊，但翻桌快。寶御走過去約 17 分鐘，07:55 出門。", tags: ["美食"], p: "ausdairy" },
    { time: "09:00", title: "搭港鐵去迪士尼", note: "八達通直接刷。佐敦站到迪士尼約 55 分鐘（Google 地圖 12/12 查），約 09:55 到，趕 10:00 開園。", tags: ["港鐵"], p: "pravo" },
    { time: "10:00", title: "香港迪士尼樂園", note: "官網樂園開放時間（12/12 查）：1/15 週五 10:00 到 20:30，出發前一週再看一次。需入園預約。園內餐飲自理，沒有逐店查價。優：平日人少。缺：花一整天。", tags: ["門票"], p: "disney", t: "disney" },
    { time: "20:30", title: "閉園後搭港鐵到佐敦", note: "20:30 閉園，出園加等車；迪士尼到佐敦約 1 小時（Google 地圖 12/12 查），約 21:35 到。", tags: ["港鐵"], p: "pravo" },
    { time: "21:45", title: "佳佳甜品（佐敦白加士街 113-115 號地下）", note: "美食：芝麻糊、核桃露、杏仁露。每天 12:00 到 01:00（多個來源一致），電話 2384 3862；Google 地圖也寫 12:00 到 01:00。晚上約排 10 到 15 分鐘。走回寶御約 19 分鐘。", tags: ["美食"], p: "kaikai" }],
    alts: [{ t: "替換：昂坪 360 纜車＋天壇大佛", why: "優：山海景色、省門票。缺：纜車遇強風會停駛；沒查到 2027/1 纜車價格。" },
           { t: "替換：旺角女人街＋黃大仙祠", why: "優：市區、天氣差也能去。缺：景點感強、沒有樂園的新鮮感。" }] },
  { date: "2027-01-16", w: "六", city: "香港", title: "銅鑼灣購物、換飯店、山頂夜景、酒吧夜", sub: "這天最滿，第 1 個酒吧夜",
    route: "寶御與品柔居（彌敦道 72 號祥興大廈 8 樓 801）相隔 350 公尺，走路 6 分鐘。品柔居到銅鑼灣搭港鐵約 20 分鐘；Sephora→Stüssy→Subdued→希慎廣場→POLSKA 全程走路約 19 分鐘；銅鑼灣→蘭芳園港鐵加走路約 24 分鐘；大館走到花園道纜車站約 13 分鐘（上坡）（Google 地圖 12/12 查）；蘭芳園、泰昌、大館、一樂與酒吧都在中環、上環、蘇豪一帶，彼此步行 5 到 10 分鐘（估計）。",
    items: [
    { time: "10:00", title: "寶御退房，計程車把行李送到品柔居寄放", note: "寶御訂單 1/16 11:00 前退房。兩間相隔 350 公尺（走路 6 分鐘），但行李重，建議搭計程車短程過去。品柔居訂單：1/16 15:00 到 24:00 入住、1/17 12:00 前退房，所以早上先把行李放品柔居，晚上再入住。豪華雙床房；訂房網站顯示自助入住機、櫃檯 09:00 到 23:00（第三方），先打電話確認早上能寄放行李。", tags: ["住宿"], p: "hygge" },
    { time: "11:00", title: "銅鑼灣購物①（Sephora、Stüssy、Subdued）", note: "週六人多，先逛最想要的。點下面「必去店家」展開順序、地址、營業時間。重要：16:00 前要打電話給金光飛航預約 1/17 的行李託運（+852 2859 1640），先設手機鬧鐘；週六客服是否上班沒查到，最好 1/15 上午先打。", tags: ["購物", "港鐵"], p: "cwb", shop: true },
    { time: "12:15", title: "何洪記（軒尼詩道 500 號希慎廣場 12 樓）", note: "美食：雲吞麵、粥。米芝蓮官網列為價格相宜的星級餐廳，建議提早，輪候可能久。Google 地圖寫每天 11:00 到 22:00。", tags: ["美食"], p: "hohung" },
    { time: "13:30", title: "銅鑼灣購物②（BAPE、THE POLSKA TRAVELLER、其他想找的店）", note: "從希慎廣場出來就是 BAPE（希慎道），再走到銅鑼灣道。BM、Adulto&Joven、photo juice 地址沒查到，見「必去店家」的怎麼查；找到就順路逛，找不到就跳過，14:30 一定要離開，搭港鐵去中環（港鐵加步行約 25 分鐘，估計）。", tags: ["購物"], p: "bape", shop: true },
    { time: "15:00", title: "蘭芳園 中環總店（結志街 2 號）", note: "美食：絲襪奶茶、豬扒包。Google 地圖寫週六 08:30 到 18:00、週日休。從銅鑼灣搭港鐵到中環再走到店，約 24 分鐘（Google 地圖 12/12 查）。", tags: ["美食", "休息"], p: "lanfong" },
    { time: "15:40", title: "泰昌餅家（擺花街 35 號）", note: "美食：港式蛋撻（酥皮或曲奇皮），蘭芳園走路約 1 分鐘（OSM 地址）。Google 地圖也寫每天 09:30 到 19:30。", tags: ["美食"], p: "taicheong" },
    { time: "16:10", title: "大館（荷李活道 10 號）", note: "前中區警署古蹟群，免費入場。Klook 寫大館 8:00 到 23:00、訪客中心 10:00 到 20:00（第三方，可能已變）。逛 20 分鐘，累了可坐下休息；時間不夠就只看外觀。16:35 前出發，走到花園道纜車站約 13 分鐘（上坡（Google 地圖 12/12 查））。", tags: ["景點"], p: "taikwun" },
    { time: "17:00", title: "太平山頂（花園道纜車站上山）", note: "官方：纜車從 HK$82 起，Sky Terrace 428 HK$80，套票 HK$146／155。看日落到夜景，1/16 日落 18:00（timeanddate）。週六下午排纜車可能很久，所以 16:35 前離開大館。下山不要排纜車：凌霄閣下層的山頂廣場搭 1 號小巴到中環，約 19 分鐘（Google 地圖 12/12 查），19:00 上車、19:20 左右到一樂。優：經典視野。缺：週六排隊久、霧天看不到。", tags: ["景點", "新手必去"], p: "peak", t: "peak" },
    { time: "19:30", title: "一樂燒鵝（中環士丹利街 34-38 號）", note: "美食：燒鵝飯。米芝蓮一星，Google 地圖寫每天 10:00 到 20:30，不能太晚到。", tags: ["美食"], p: "yatlok" },
    { time: "20:45", title: "Bar De Luxe（砵典乍街 45 號 H Code 7 樓）", note: "Tatler 2026 香港最佳 20 酒吧之一。營業：週一到四 17:00 到 24:00、週五六 17:00 到 02:00、週日休（SCMP 100 Top Tables 2026、OpenRice），電話 +852 3706 5716；1/16 是週六有開。帶護照正本，店家可能查年齡。品柔居自助入住到 24:00，所以 22:30 就要離開。", tags: ["酒吧", "新手必去"], p: "barluxe" },
    { time: "22:30", title: "離開酒吧，搭港鐵回尖沙咀，24:00 前用自助入住機入住品柔居", note: "品柔居訂單：入住時間 15:00 到 24:00。H Code 到品柔居搭荃灣線含走路約 15 分鐘（Google 地圖 12/12 查），所以不要超過 22:45 才出發；港鐵末班車各線介於 23:54 到 01:12。", tags: ["住宿", "港鐵"], p: "hygge" }],
    alts: [{ t: "替換：白天加文武廟、大館或半山扶梯", why: "都在中環上環、走路可到。缺：這天太滿，只在購物縮短時才加。" },
           { t: "替換：酒吧換成 Gokan", why: "同一份 Tatler 名單，位置在砵典乍街，離 Bar De Luxe 步行約 5 分鐘（估計）。" },
           { t: "替換：何洪記改甘牌燒鵝（灣仔軒尼詩道 226 號）", why: "同樣是米芝蓮價格相宜名單；缺點是和晚餐的燒鵝重複，所以只在何洪記排太久時用。" }] },
  { date: "2027-01-17", w: "日", city: "香港 → 澳門", title: "帶著行李搭船去澳門：先安頓，再玩", sub: "到了澳門先放行李，下午只留威尼斯人這種走路可到的，晚上水舞間",
    route: "原則：行李不上街。香港這邊用計程車點到點（不碰港鐵轉乘樓梯），澳門這邊先到巴黎人櫃檯寄行李，之後才逛。船公司規定：免費只有一件 56×36×23 公分以內的手提行李，大行李要先預約託運（見下面）。巴黎人與威尼斯人、新濠天地都在路氹，計程車約 5 到 10 分鐘（估計）。",
    items: [
    { time: "10:00", title: "品柔居退房（帶著行李）", note: "訂單 1/17 12:00 前退房，10:00 退房很充裕。不用急著趕路：蓮香樓走路約 6 分鐘（Google 地圖 12/12 查）。", tags: ["住宿"], p: "hygge" },
    { time: "10:10", title: "蓮香樓 尖沙咀分店（金巴利道 25 號）", note: "美食：推車點心、豬肝燒賣、雞球大包。選靠門口的位置放行李。Google 地圖寫尖沙咀店 24 小時營業；中環老店已因重建搬到上環，新店是否開了沒查到。", tags: ["美食"], p: "linheungtst" },
    { time: "10:45", title: "計程車直接到上環港澳碼頭（信德中心 3 樓，干諾道中 200 號）", note: "沒查到車資，請用手機的計程車 App 或 Google 地圖估價。Google 地圖週日 10:45 出發預估 10 到 24 分鐘、約 7.5 公里。要省錢可搭港鐵，但佐敦到上環要在金鐘換線，沒查到上環站有沒有方便拉行李的出口。", tags: ["交通"], p: "sheungwan" },
    { time: "11:30", title: "碼頭 303B 窗口：換票、託運行李", note: "託運行李要在 1/16 16:00 前打 +852 2859 1640 預約（官方規定，名額有限）。官方費率每件：20 公斤以下 HK$25、20 到 30 公斤 HK$35、30 到 40 公斤 HK$45、40 到 50 公斤 HK$65；尺寸超過 76×23×56 公分的另收 HK$65；只收現金（香港出發要港幣）。託運要在開船前 30 到 45 分鐘辦完，遲到不收。", tags: ["票", "行李"], p: "sheungwan", t: "ferry" },
    { time: "12:00", title: "辦離境與登船", note: "護照、預辦入境通知書、入境標籤放隨身。", tags: ["渡輪", "入境"], p: "sheungwan", t: "ferry" },
    { time: "12:30", title: "Cotai Water Jet 上環 → 氹仔（約 1 小時）", note: "金光飛航官網（12/12 再查）：上環→氹仔 11:30、12:30、13:30（12:00 那班只在 12 月指定日期）。週末與假日 Cotai Class HK$209。", tags: ["渡輪", "票"], p: "taipaterm", t: "ferry",
      cmp: { pros: "官方班次明確、到氹仔、有行李託運服務", cons: "行李要預約並付費、要在上環碼頭辦手續", cost: "HK$209＋託運每件 HK$25 到 65", getting: "上環碼頭（計程車）" },
      swap: [{ id: "eebus", title: "永東直通巴士（香港市區 → 威尼斯人，走港珠澳大橋）", p: "venetian", note: "KKday 商品頁寫：香港市區永東站點經港珠澳大橋往澳門上葡京、威尼斯人、新葡京，單程價值 HK$180。老資料列出的香港站點有尖沙咀中港城、旺角油麻地。選這個，上面的「計程車到上環」「換票託運」可以跳過。", pros: "不用託運行李，直接到威尼斯人（離巴黎人走路可到，估計）", cons: "目前站點、班次、行李規定都沒查到（官網要選站才顯示）；要過港珠澳大橋口岸出入境", cost: "原價 HK$180（KKday 頁面）", getting: "站點離品柔居的距離沒查到" }] },
    { time: "13:30", title: "氹仔碼頭出關、領行李，搭計程車到巴黎人", note: "出關加領行李預留 30 分鐘。氹仔碼頭出關後，有酒店免費穿梭巴士去威尼斯人、倫敦人、銀河、美高梅等（uptogo、星島 2026-03 整理）；巴黎人不在這些例子裡，班次沒查到，所以直接計程車；Google 地圖預估 7 到 16 分鐘，車資沒查到。",
      tags: ["交通", "入境"], p: "taipaterm",
      cmp: { pros: "計程車點到點、行李不用拉", cons: "車資沒查到、澳門計程車通常只收現金", cost: "沒查到（半島與路氹之間的計程車約 MOP 65 到 85，來源 trvlogue）", getting: "氹仔碼頭排班計程車" },
      swap: [{ id: "shuttle", title: "搭威尼斯人免費穿梭巴士，再走到巴黎人", p: "venetian", note: "免費。2026 年 9 月有人實際搭乘，不用車票、到酒店門口排隊即可。", pros: "免費", cons: "班次與上車位置沒查到；下車後還要拉行李走一段（巴黎人與威尼斯人相鄰，估計走路 5 到 10 分鐘）", cost: "免費", getting: "氹仔碼頭穿梭巴士上車點" }] },
    { time: "14:30", title: "澳門巴黎人：櫃檯寄放行李，能入住就直接入住", note: "訂單：1/17 15:00 後入住、1/19 11:00 前退房。14:30 先到櫃檯寄放行李（訂房網站寫行李寄存免費，第三方），出發前傳訊息問能不能提早入住。注意：未滿 21 歲不能進賭場區，櫃檯、電梯、商場走一般通道。", tags: ["住宿"], p: "parisian" },
    { time: "15:00", title: "威尼斯人：室內運河與商場", note: "優：室內不怕雨、巴黎人走過去約 14 分鐘（Google 地圖 12/12 查）。缺：商場很大容易走累，所以只逛 1 小時。", tags: ["景點", "新手必去"], p: "venetian",
      kids: [
        { t: "Claypot King（3 樓 712 號舖）", n: "威尼斯人官網：8:00 到凌晨 2:00，煲仔菜；1/14 吃過煲仔飯，所以不選。" },
        { t: "大行 Tai Hing（1 樓 1041 號舖）", n: "威尼斯人官網：香港菜，11:00 到凌晨 2:00；香港已吃過燒味，不選。" },
        { t: "Beef #1（706B 號舖）", n: "台式牛肉麵，週日到週四 10:00 到 23:00。台灣很常見，不必在澳門吃。" },
        { t: "輕食建議", n: "已吃過早茶，下午只吃一點點心；威尼斯人商場店家多，沒指定。" }] },
    { time: "16:00", title: "回巴黎人入住、休息", note: "洗澡換衣、休息 1 小時，才有力氣看水舞間。", tags: ["休息", "住宿"], p: "parisian" },
    { time: "18:00", title: "品粵軒（威尼斯人 1 樓 1016 號舖）", note: "美食：粵菜。威尼斯人官網與 Google 地圖：11:00 到 15:00、18:00 到 23:00，每週三休（1/17 是週日有開）；17:45 從巴黎人走過去約 14 分鐘；SCMP 100 Top Tables 2026 收錄。看秀前吃，18:00 開門就進。", tags: ["美食"], p: "pinyue",
      cmp: { pros: "步行可到、粵菜、營業時間有官方來源", cons: "價格沒查到；要在 18:50 前離開", cost: "沒查到", getting: "巴黎人走路約 14 分鐘（Google 地圖 12/12 查）" },
      swap: [{ id: "paris", title: "巴黎軒（巴黎人鐵塔 6 樓）", p: "parisian", note: "精緻粵菜，看路氹夜景。11:00 到 15:00、18:00 到 22:30（官網搜尋結果）。", pros: "就在酒店內、夜景好", cons: "價位偏高（Trip.com 標高價）", cost: "高價（Trip.com 標示）", getting: "巴黎人內，不用出門" }] },
    { time: "19:30", title: "水舞間（新濠天地，19:15 前入座）", note: "約 90 分鐘。官方票價澳門幣 698 到 1,598；KKday 頁面場次 16:30／19:30，你在 KKday 看到 1/17 19:30。18:50 離開品粵軒：威尼斯人走到水舞間劇院約 12 分鐘，加上商場內走到出口，抓 20 分鐘；計程車 6 到 9 分鐘，但週日晚上可能要排車（Google 地圖 12/12 查）。", tags: ["門票", "新手必去"], p: "cod", t: "hodw" },
    { time: "約 21:15", title: "散場，走路或計程車回巴黎人", note: "走回巴黎人約 18 分鐘（Google 地圖 12/12 查），計程車要排就用走的。在巴黎人鐵塔前拍照再上樓。", tags: ["休息"], p: "parisian" }],
    alts: [] },
  { date: "2027-01-18", w: "一", city: "澳門", title: "澳門老城、氹仔舊城、酒吧夜", sub: "上午到下午走老城、傍晚去氹仔（嘉模聖母堂週一開）、晚上酒吧；這天不回酒店休息",
    route: "巴黎人到大三巴搭計程車約 18 到 28 分鐘，公車 26A 約 50 分鐘、MOP 6；老城全程走路、不叫車：大三巴→瘋堂斜巷 6 分鐘→黃枝記 11 分鐘→義順 4 分鐘→亞婆井前地 15 分鐘（Google 地圖 12/12 查）。10:00 離開巴黎人；中午前走瘋堂街，午餐後吃甜點再走到亞婆井前地，不回酒店；15:15 從亞婆井搭計程車到氹仔舊城（10 到 16 分鐘），嘉模聖母堂、大利來記、官也街、利安咖啡屋全程走路約 12 分鐘；晚上計程車到路氹 MGM。",
    items: [
    { time: "10:30", title: "大三巴牌坊", note: "免費。優：澳門最具代表性。缺：中午人最多，早去舒服。", tags: ["景點", "新手必去"], p: "ruins" },
    { time: "11:15", title: "瘋堂街與瘋堂斜巷（聖老楞佐堂一帶）", note: "從大三巴走路約 6 分鐘（Google 地圖 12/12 查）。八分之一文房 11:00 開、週一到四中午休息，所以先逛；老城裡文青小店集中的一帶，店單在下面「必去店家」。", tags: ["景點", "購物"], p: "fengtang" },
    { time: "12:45", title: "黃枝記（議事亭前地 17 號）", note: "美食：鮮蝦雲吞麵、竹昇麵（澳門手工麵，和 1/16 的香港雲吞麵做法不同）。Google 地圖寫每天 09:30 到 21:00，電話 2833 1313。瘋堂斜巷走過來約 11 分鐘（Google 地圖 12/12 查）。", tags: ["美食", "新手必去"], p: "wongchikei" },
    { time: "13:45", title: "義順鮮奶（新馬路 381 號）", note: "美食：雙皮奶、炒鮮奶。Google 地圖：新馬路 381 號（靠內港那一側，黃枝記往西走 4 分鐘），每天 11:00 到 21:00。午餐後吃甜點。", tags: ["美食"], p: "yishun" },
    { time: "14:30", title: "亞婆井前地（鄭家大屋對面）", note: "從義順走路約 15 分鐘、1 公里（上坡，Google 地圖 12/12 查），不用叫車；議事亭前地一帶是行人區本來就不好叫車。免費的戶外小廣場，旁邊是鄭家大屋，順著斜坡可走到媽閣廟。", tags: ["景點"], p: "lilau" },
    { time: "15:15", title: "計程車到氹仔舊城", note: "亞婆井到嘉模聖母堂約 10 到 16 分鐘（Google 地圖 12/12 查）。這天不回酒店休息，在車上休息。", tags: ["交通"], p: "carmo" },
    { time: "16:00", title: "嘉模聖母堂（氹仔舊城）", note: "週一開放：10:00 到 12:30、14:30 到 17:30，週二與週日休（HK01，Google 地圖相同）；最晚 17:30 前進去。嘉模聖母堂→大利來記→晃記→利安全程走路約 12 分鐘（Google 地圖 12/12 查）。", tags: ["景點"], p: "carmo",
      kids: [
        { t: "龍環葡韻住宅式博物館", p: "taipahouses", n: "HK01 把它列為氹仔推介景點；開放時間沒查到，在嘉模聖母堂附近。" },
        { t: "氹仔舊城區藝術空間", n: "12:00 到 20:00，週日到 20:30（HK01）；離嘉模聖母堂步行 3 到 4 分鐘。" }] },
    { time: "17:15", title: "大利來記（告利雅施利華街 35 號）", note: "美食：豬扒包。Google 地圖寫每天 09:00 到 18:30（另一來源寫 07:00 到 18:00），豬扒包下午限量出爐（出爐時間 14:00 或 15:00 起，說法不一），所以 17:15 去最保險。", tags: ["美食", "新手必去"], p: "tailoi" },
    { time: "17:40", title: "官也街：晃記餅家（官也街 14 號）", note: "美食：杏仁餅、蛋卷，當手信。米芝蓮列出每天 11:00 到 21:30，Google 地圖寫 09:00 到 20:00、週三休（1/18 週一有開）。1/19 沒有採買時間，手信今天一次買好。官也街全長約 115 公尺、全是步行街（HK01）。", tags: ["美食", "步行"], p: "fongkei" },
    { time: "18:15", title: "利安咖啡屋（氹仔地堡街 79 號泉福新邨第二期偉大閣第三座地下 Q 座）", note: "美食：紅豆豬手、燒雞釀飯。18:00 到 22:30、週三休（Trip.com 與 Google 地圖相同；1/18 是週一有開）。", tags: ["美食"], p: "cafeleon",
      cmp: { pros: "氹仔老字號葡國家常菜，吃的是紅豆豬手", cons: "營業時間只有一個來源", cost: "沒查到", getting: "晃記餅家走路約 5 分鐘（估計）" },
      swap: [{ id: "litoral", title: "海灣餐廳（地堡街偉展閣 53-57 號）", p: "litoral", note: "米芝蓮必比登。豬肉粒炒蜆是招牌。11:30 到 15:00、18:00 到 21:30（米芝蓮）。", pros: "米芝蓮官方資料、營業時間明確", cons: "主打蜆肉與豬肉，和紅豆豬手口味不同", cost: "沒查到", getting: "利安咖啡屋同一條街，走路約 1 分鐘（估計）" }] },
    { time: "19:45", title: "Bar Patuá（MGM 路氹）", note: "MGM 官方頁面：每天 18:00 到 01:00，主打中式茶調酒，週五有現場音樂。帶護照正本；你們未滿 21 歲，不要穿過 MGM 的賭場區，先問服務台怎麼走。利安咖啡屋搭計程車到 MGM 路氹約 7 到 12 分鐘（Google 地圖 12/12 查）。", tags: ["酒吧"], p: "mgm" },
    { time: "23:30 前", title: "回巴黎人", note: "MGM 走回巴黎人約 19 分鐘，計程車約 5 到 10 分鐘（Google 地圖 12/12 查）。", tags: ["休息"], p: "parisian" }],
    alts: [] },
  { date: "2027-01-19", w: "二", city: "澳門 → 台北", title: "漁人碼頭、氹仔午餐、路環蛋撻、返回台北", sub: "BR806 20:15 起飛；上午漁人碼頭、下午路環，17:00 前回巴黎人拿行李",
    route: "巴黎人退房後行李寄放櫃檯，不拖行李。全程計程車（Google 地圖 12/12 查，依當天時段）：巴黎人→漁人碼頭 12 到 20 分鐘→阿曼諾 12 到 20 分鐘→路環安德魯 12 到 20 分鐘→巴黎人 8 到 14 分鐘；車資沒查到。17:00 離開巴黎人，到澳門機場 6 到 12 分鐘，18:00 前到機場。",
    items: [
    { time: "10:30", title: "巴黎人退房，行李寄放櫃檯", note: "訂單：11:00 前退房。請問櫃檯能否寄放行李到 17:00。", tags: ["住宿"], p: "parisian" },
    { time: "10:45", title: "計程車到澳門漁人碼頭", note: "約 12 到 20 分鐘（Google 地圖 12/12 查）。", tags: ["交通"], p: "fishwharf" },
    { time: "11:15", title: "澳門漁人碼頭", note: "免費入場、24 小時開放，靠近外港客運碼頭（bring-you 旅遊攻略 2026-01，第三方）；店舖與餐廳營業時間沒查到，上午不一定全開，逛 1 小時就好。", tags: ["景點"], p: "fishwharf" },
    { time: "12:30", title: "計程車到氹仔舊城", note: "約 12 到 20 分鐘（Google 地圖 12/12 查）。", tags: ["交通"], p: "manuel" },
    { time: "12:50", title: "阿曼諾葡國餐廳（氹仔飛能便度街，Google 地圖寫 84-100 號）", note: "美食：燒馬介休、墨魚汁炒飯（和前兩次葡國菜不同）。午市 12:00 到 15:00，週三休（今天週二有開；Google 地圖相同）。", tags: ["美食"], p: "manuel" },
    { time: "14:15", title: "計程車到路環", note: "約 12 到 20 分鐘（Google 地圖 12/12 查）。", tags: ["交通"], p: "lordstow" },
    { time: "14:45", title: "路環：安德魯餅店 Lord Stow's（戴紳禮街 1 號，路環市集）", note: "美食：葡式蛋撻，和香港泰昌的酥皮蛋撻做法不同。米芝蓮與 Google 地圖都寫每天 07:00 到 21:00；只收現金、外帶。", tags: ["美食", "新手必去"], p: "lordstow" },
    { time: "15:15", title: "路環舊村散步", note: "點開看附近可以逛的地方。若蛋撻排太久，就縮短散步。", tags: ["步行"], p: "lordstow" },
    { time: "16:15", title: "計程車回巴黎人取行李", note: "路環到巴黎人約 8 到 14 分鐘（Google 地圖 12/12 查）。", tags: ["交通"], p: "parisian" },
    { time: "17:00", title: "搭計程車去澳門機場", note: "巴黎人到機場約 6 到 12 分鐘（Google 地圖 12/12 查）。航班 20:15，18:00 前到機場。", tags: ["交通"], p: "mfm" },
    { time: "20:15", title: "BR806 澳門 MFM → 桃園（22:00 抵達）", note: "", tags: ["飛機"], p: "mfm" }],
    alts: [] }
];

/* 酒吧清單（來源在 note；營業時間與是否訂位請自己查，沒有逐間確認） */
const BARS = [
  { p: "lkf", day: "2027-01-16", title: "蘭桂坊與蘇豪（中環）", note: "酒吧集中，走路就能換第二間，第一次去最不會踩雷。香港旅遊發展局 2026 有「Sip and Savour in LKF」活動；Tatler 2026 香港最佳 20 酒吧名單有不少在中環。",
    links: [{ k: "Tatler 香港最佳酒吧 2026", u: "https://www.tatlerasia.com/dining/drinks/tatler-best-20-bars-hong-kong-2026" }] },
  { p: "mgm", day: "2027-01-18", title: "Bar Patuá（MGM 路氹）", note: "搜尋結果中的官方頁面寫：每天 18:00 到 01:00，週五有現場音樂，主打中式茶調酒。",
    links: [{ k: "MGM 官方頁面", u: "https://www.mgm.mo/en/cotai/dining/bar-patua" }, { k: "Tatler 澳門最佳酒吧 2026", u: "https://www.tatlerasia.com/maps/tatler-best-20-bars-macau-2026" }] },
  { p: "stregis", day: "2027-01-18", title: "The St. Regis Bar（瑞吉酒店）", note: "Fodor's 稱它是澳門唯一入選「亞洲 50 大酒吧」的一間（來源為旅遊媒體，未逐一核對）。", links: [] },
  { p: "ritz", day: "2027-01-18", title: "麗思卡爾頓 51 樓酒吧", note: "看路氹天際線夜景（Fodor's）。", links: [] },
  { p: "galaxy", day: "2027-01-18", title: "Macallan 威士忌吧（銀河）", note: "400 多款威士忌（國泰航空的澳門酒吧指南）。", links: [] }
];

/* 買票。官方連結都是我在 2026-11-28 實際打開確認過的；價格只寫官方頁面上看得到的 */
const TICKETS = [
  { id: "disney", day: "1/15（五）", title: "香港迪士尼樂園", p: "disney",
    buy: [
      { k: "Klook【需預約】指定日1日門票（最便宜）", u: "https://www.klook.com/zh-TW/activity/39-hong-kong-disneyland-resort-hong-kong/" },
      { k: "KKday 指定日1日門票", u: "https://www.kkday.com/zh-tw/product/2301-hong-kong-disneyland-ticket" },
      { k: "官方訂票", u: "https://www.hongkongdisneyland.com/book/tickets/", official: true }
    ],
    facts: [
      "12/9 比價（選 1/15 後的成人價）：Klook【需預約】指定日1日門票 NT$2,909，KKday 指定日1日門票 NT$2,960。週五比平日貴；官網 1/15 價格沒查到（購票頁要排隊）。",
      "Klook 這張要自己到迪士尼官網或 App 預約 1/15 入園，買完馬上預約；不可取消。",
      "官方票價（2026-11-28 讀）：一日票成人 HK$669 起、兒童 HK$499 起；實際以官網選 1/15 後顯示為準。",
      "入園要有有效的「入園預約」，買票後照畫面預約 1/15；訂票頁會先進排隊畫面，請不要重新整理。",
      "現場售票價沒查到；因為要預約入園，建議線上買。",
      "沒有查到 2027 年 1 月的確切營業時間，請看官網日曆；1/15 是週五，通常比週六人少。"
    ], when: "建議：Klook 買【需預約】1日票，每人約 NT$2,909，買完馬上預約 1/15 入園" },
  { id: "peak", day: "1/16（六）", title: "太平山頂纜車與凌霄閣", p: "peak",
    buy: [
      { k: "Klook 來回纜車＋摩天台 428", u: "https://www.klook.com/zh-TW/activity/765-peak-tram-sky-terrace-hongkong/" },
      { k: "山頂纜車官方售票", u: "https://www.thepeak.com.hk/", official: true }
    ],
    facts: [
      "12/9 比價：Klook「來回纜車＋凌霄閣摩天台428」NT$675；只坐纜車 NT$346。官網套票 HK$146／155 換算約 NT$615 到 653，可能便宜約 20 元，但 12/9 官網打不開，週六是哪一級價格沒查到。",
      "官方頁面（2026-11-28 讀）：纜車從 HK$82 起，凌霄閣 Sky Terrace 428 HK$80，另有 HK$146／155 的套票與夜間套票；沒逐項對應成人、長者、兒童，請在官網選日期看。",
      "網路購票通常可省排隊時間；週六是人多的日子，建議提前買。"
    ], when: "建議：Klook 買來回纜車＋摩天台套票（NT$675），不用排售票隊" },
  { id: "ferry", day: "1/17（日）中午", title: "上環到氹仔 船票", p: "sheungwan",
    buy: [
      { k: "Cotai Water Jet 官網（金光飛航）", u: "https://www.cotaiwaterjet.com/", official: true },
      { k: "TurboJET 官網（噴射飛航）", u: "https://www.turbojet.com.hk/", official: true },
      { k: "Klook：Cotai Water Jet", u: "https://www.klook.com/en-US/activity/24657" },
      { k: "Klook：TurboJET", u: "https://www.klook.com/activity/3070-turbojet-ticket-macau/" }
    ],
    facts: [
      "官方路線表：從香港到澳門的船在上環港澳碼頭。",
      "官方票價（2026-11-28 讀）：Cotai Water Jet 上環到氹仔 HK$209；TurboJET 到氹仔 HK$212。兩家官網都有線上訂票。",
      "官方（金光飛航官網，2026-11-28 讀）上環到氹仔班次：7:30、8:30、9:30、10:00、10:30、11:30、12:30、13:30、14:00、15:00、16:00、16:30、17:30、18:30、19:30、20:30、21:30、22:30。票價 Cotai Class：平日 HK$192、週末與假日 HK$209、夜航 HK$242；1/17 是週日，所以是 HK$209。",
      "行李（金光飛航官方費率頁）：免費只有 1 件手提行李，限 20 公斤、56×36×23 公分；託運最多 2 件、每件限 76×23×56 公分，要在前一天 16:00 前致電 +852 2859 1640 或寄信預約，名額有限；每件 HK$25（20 公斤以下）、35（20 到 30）、45（30 到 40）、65（40 到 50）；尺寸超規另收 HK$65；只收現金（香港出發付港幣）；開船前 30 到 45 分鐘要辦完。",
      "現場購票價沒查到是否更便宜；週日中午班次可能較滿，所以建議先在官網買。",
      "這趟等於出境加入境：兩邊都要過關，證件放隨身包。"
    ], when: "確定想搭的班次後就訂，越早越有選擇" },
  { id: "hodw", day: "1/17（日）晚上", title: "水舞間 House of Dancing Water", p: "cod",
    buy: [
      { k: "新濠天地官方", u: "https://www.cityofdreamsmacau.com/en/house-of-dancing-water", official: true },
      { k: "KKday", u: "https://www.kkday.com/en/product/4366" },
      { k: "Klook", u: "https://www.klook.com/activity/90-the-house-of-dancing-water-macau/" }
    ],
    facts: [
      "官方票價（澳門幣）：Gallery 698、Signature 898、Grand 1,098、Premium 1,298、Golden Circle 1,598。",
      "地點：新濠天地 1 樓水舞間劇院，約 90 分鐘。",
      "搜尋結果顯示官方曾有 Gallery 活動價（澳門幣 500），日期到 2027/3/31，實際以官網為準。",
      "KKday 商品頁（第三方，2026-11-28 讀）：2026 到 2027 場次 16:30／19:30，約 90 分鐘無中場，週三到週日演出、週一二及指定日期休館，開演前 15 分鐘入場；你也在 KKday 看到 1/17 19:30 的票。",
      "12/9 比價（KKday 選 1/17 19:30 景觀席）：「限時快閃｜夜航假期免船票附加費」水舞間＋金光飛航單程兌換碼，每人 1 張船票 NT$2,315；單買最低是光影節快閃 NT$1,886（限 2 人以上）、早鳥 NT$2,188。",
      "11/28 舊資料：KKday 早鳥價 NT$2,188 起（原價 NT$2,941，限指定國籍／地區客人，不能改期退款；頁面的「最早可預訂日 2026-12-06」是最早可使用的日期，不是開賣日）；另有含船票、住宿、八達通的套票。沒逐一比較，要比價請看下面兩家與官方。",
      "官方網站沒有顯示 1/17 場次，所以時間以 KKday 為準；訂前再看一次官網或 KKday 日曆。",
      "票名常被寫成「澳門水午間」，指的是《水舞間》。"
    ], when: "建議：KKday 水舞間＋金光飛航套票，每人 NT$2,315（選 19:30、景觀席、每人 1 張船票），最先買" },
  { id: "ael", day: "1/14（四）抵達", title: "機場快線 機場 → 九龍站", p: "hkg",
    buy: [{ k: "Klook 機場快綫優惠車票", u: "https://www.klook.com/zh-TW/activity/71-airport-express-hong-kong/" }],
    facts: [
      "12/9 比價：Klook 單程・九龍站・優惠票 NT$310（有效到 2027/1/17），掃 QR Code 進閘；限時 75 折普通票 NT$332。",
      "現場刷八達通 HK$105（約 NT$442），所以 Klook 每人省約 130。",
      "回程從澳門飛，只買單程。"
    ], when: "建議：Klook 優惠票單程九龍站，每人 NT$310" },
  { id: "octopus", day: "全程", title: "八達通", p: "hkg",
    buy: [],
    facts: [
      "iPhone 可在 Apple 錢包開虛擬八達通，不用買卡（網友分享，沒有官方確認）；Android 到機場或港鐵站買實體卡。",
      "KKday 八達通（含 HK$50）NT$400、Klook NT$405，都包含卡費；KKday「水舞間＋八達通」NT$2,269 會和船票套票衝突，不建議。"
    ], when: "建議：iPhone 用 Apple 錢包，不另外花卡費" }
];

/* ===== 出發檢查 =====
   lvl: urgent＝這週到下週要處理；soon＝2 到 4 週內；ready＝出發前一週內
   official 連結＝我打開確認過；其他來源在 facts 裡會標明 */
const PREP = [
  { id: "par", lvl: "urgent", title: "兩個人各辦一份「香港台灣居民預辦入境登記」", short: "預辦入境：一人已辦好，另一人還沒（12/15）",
    due: "12/15：一人已辦好，另一人這週內辦完",
    facts: [
      "官方（香港入境處，2026-11-28 讀）：免費，登記完馬上知道結果。",
      "成功後要用 A4 白紙自己列印「預辦入境登記通知書」並簽名；入境、在港、離境時都要出示，連同入境標籤與護照。",
      "有效期兩個月，可入境兩次、每次最多逗留 30 天。你們只入境 1 次。",
      "資料必須和護照完全一致，否則可能無效或被拒入境。",
      "登記成功不保證一定放行，入境檢查還會看回程或續程證明、足夠旅費、來港目的。",
      "如果登記失敗，官方頁面說可以改申請入境許可證，這需要時間，所以不要拖到出發前才發現。",
      "時間點：登記有效約 60 天；不要早於 11 月 15 日辦（會在 1/14 入境前過期）。"
    ],
    links: [{ k: "官方辦理入口", u: "https://www.gov.hk/tc/apps/immdes2taiwanparreg.htm", official: true }, { k: "入境處說明頁", u: "https://www.immd.gov.hk/hkt/services/visas/pre-arrival_registration_for_taiwan_residents.html", official: true }] },
  { id: "hbcheck", lvl: "urgent", title: "HB703 去程：訂單確認 11:35 → 13:40，出發前一週再確認", short: "HB703 已定案（出發前一週再確認）",
    due: "已查到；出發前 7 天、前 1 天各看一次",
    facts: [
      "新聞與航班狀態頁（第三方）顯示：2026 年 4 到 6 月該航空公司公布過停飛部分航線與部分台北航班，8 月與 10 月也有台北香港班次被標示取消，7 月與 10 月另有颱風調整。",
      "沒有找到 2027 年 1 月的取消公告，也沒有最新營運狀況，所以不能說有事，但也不能假設沒事。",
      "做法：用訂位代碼到航空公司官方 App 或網站看班號、時間、有沒有被改班；問清楚航班被取消時的退費或改搭規則；順便看看有沒有其他航空公司可替代。"
    ],
    links: [{ k: "HB 航班狀態（Trip.com，第三方）", u: "https://hk.trip.com/flights/status/hb/" }] },
  { id: "proof", lvl: "urgent", title: "準備入境與過關要用的證明（紙本加手機）", short: "列印回程機票、住宿訂單、預辦通知書",
    due: "出發前 2 週內備齊",
    facts: [
      "香港官方：入境時要符合一般規定，例如可返台的有效證件、續程或回程安排的證明、足夠旅費。",
      "要帶：護照、簽名的預辦入境通知書（兩人各一）、BR 回程機票、三間住宿訂單、手機截圖備份。",
      "1/17 搭船離開香港時還要再出示通知書、入境標籤與護照，所以通知書不要放託運行李。"
    ], links: [] },
  { id: "tk-ferry", lvl: "soon", title: "1/17 去澳門的船票：已買（KKday 套票）", short: "1/17 船票已買", due: "已完成（12/15 你說已照買票頁買好）", facts: ["買票頁建議直接買 KKday「水舞間＋金光飛航船票」套票，比分開買省；選這個就和下一項一起完成。", "班次與票價請在官網選 1/17 後確認；週日中午可能較滿。"], links: [], goto: "tix" },
  { id: "tk-hodw", lvl: "soon", title: "水舞間門票：已買（KKday 套票）", short: "水舞間門票已買", due: "已完成（12/15 你說已照買票頁買好）", facts: ["最便宜：KKday 水舞間＋金光飛航套票，每人 NT$2,315（12/9 比價），和船票一起完成。", "官方票價澳門幣 698 到 1,598。"], links: [], goto: "tix" },
  { id: "tk-disney", lvl: "urgent", title: "買迪士尼門票並完成入園預約（還沒買）", short: "買迪士尼門票並預約入園（見買票頁）", due: "這週內買，買完馬上預約 1/15", facts: ["最便宜：Klook【需預約】指定日1日門票，1/15 每人 NT$2,909（12/9 比價）。", "買完要到官網或 App 預約 1/15 入園。"], links: [], goto: "tix" },
  { id: "tk-peak", lvl: "soon", title: "買 1/16 山頂纜車＋摩天台 428（還沒買）", short: "買山頂纜車票（見買票頁）", due: "出發前 1 到 2 週", facts: ["最便宜：Klook「來回纜車＋凌霄閣摩天台428」每人 NT$675（12/9 比價）。", "1/16 是週六，晚上人多；有電子票可少排售票隊，但上車隊伍還是要排。"], links: [], goto: "tix" },
  { id: "tk-ael", lvl: "soon", title: "機場快線車票：已買（Klook）", short: "機場快線票已買", due: "已完成（12/15 你說已照買票頁買好）", facts: ["Klook 單程・九龍站・優惠票，掃 QR Code 進閘。"], links: [], goto: "tix" },
  { id: "hotel", lvl: "soon", title: "三間住宿入住退房時間：已確認", short: "住宿入住退房時間已確認",
    due: "已完成（12/14 你提供訂單時間）",
    facts: ["訂單時間：寶御 1/14 15:00 後入住、1/16 11:00 前退房；品柔居 1/16 15:00 到 24:00 入住、1/17 12:00 前退房；巴黎人 1/17 15:00 後入住、1/19 11:00 前退房。", "1/16 約 23:00 才回到品柔居，如果櫃檯有關門時間會很麻煩。1/16 早上先把行李寄放品柔居，晚上酒吧後 24:00 前用自助入住機入住；請先問：能不能寄放行李、自助入住機是否到 24:00。", "巴黎人也先問能不能提早入住或寄放行李（1/17 約 14:30 到）。"], links: [] },
  { id: "insure", lvl: "soon", title: "買旅平險加不便險，先看「班機取消」有沒有保", short: "旅平險＋不便險（看班機取消條款）",
    due: "出發前 2 週內",
    facts: ["因為 HB 有取消紀錄，買之前請確認不便險是否涵蓋班機取消與延誤，以及哪些情況不賠。", "機票已用國泰 CUBE 卡刷（12/15 你說）：卡片送公共運輸意外險與不便險（班機延誤、行李延誤各最高 1 萬），但現行保險期間只到 2027/1/1 12:00，2027 年續約還沒公告；也不保當地生病、沒有旅程取消。", "國泰產險官網試算（12/14，6 天、300 萬）：海外輕鬆型 620、安心型 850、豪華型 999 元／人；含法定傳染病版本 12/15 起才能保。", "注意：卡片保險據第三方文章是國泰產險承保；不便險同一家公司限 1 張，再買國泰產險的旅綜險會不會撞到沒查到，投保前先問國泰產險客服，或改買別家的旅綜險。"], links: [] },
  { id: "esim", lvl: "ready", title: "港澳 eSIM 或網卡", short: "買港澳 eSIM／網卡", due: "出發前 1 週", facts: ["確認方案同時涵蓋香港與澳門。"], links: [] },
  { id: "pay", lvl: "ready", title: "錢怎麼付：港幣、澳門幣、卡、八達通", short: "換港幣澳門幣，確認刷卡與交通卡",
    due: "出發前 1 週",
    facts: [
      "香港用港幣，澳門用澳門幣，兩種貨幣都要記帳（帳本支援）。",
      "網路攻略說海外刷卡常有約 1.5% 手續費，要看你的卡回饋有沒有高過它。",
      "八達通：網友分享 iPhone 可在出發前先在 Apple 錢包設定虛擬卡，信用卡儲值收 1.5% 手續費；請出發前自己確認。",
      "澳門通：網路攻略寫 MOP 130（含不可退的 MOP 30 卡費），公車半價（MOP 3，原價 MOP 6）。沒查到八達通能不能在澳門用，先當作不能。",
      "沒查到澳門公車能不能用港幣付款與找零規則，請出發前再確認，或準備零錢與交通卡。"
    ], links: [] },
  { id: "plug", lvl: "ready", title: "英式三孔轉接頭", short: "英式三孔轉接頭", due: "出發前 1 週", facts: ["港澳插座以英式三孔為主。"], links: [] },
  { id: "lugg", lvl: "soon", title: "行李：先預約金光飛航託運，並量好行李尺寸與重量", short: "預約金光飛航託運（現在就能寄信，最晚 1/16 16:00）",
    due: "最晚 1/16 16:00（開船前一天）；週六客服是否上班沒查到，建議 1/15 上午（去迪士尼前）就先打",
    facts: [
      "官方（金光飛航費率頁，2026-11-28 讀）：免費只有 1 件手提行李，20 公斤以內、56×36×23 公分以內（含輪子與側袋）。一般登機箱以外的大行李都超過這個尺寸，要託運。",
      "現在就能聯絡預約：官方只寫「最晚前一天 16:00」，沒寫最早多久前可以約；名額先到先得，建議現在就寄信到 customer@cotaiwaterjet.com，請對方回信確認（官網聯絡頁，12/15 讀）。",
      "官方：託運每人最多 2 件，每件 76×23×56 公分以內，要在前一天 16:00 前打電話 +852 2859 1640 或寄信預約，名額有限、先到先得。每件 HK$25 到 65，只收現金，香港出發付港幣。",
      "你們兩個人，行李可能共 2 到 4 件。請先量尺寸、秤重量，再預約；1/16 16:00 前不管怎樣都要打，那天正好在銅鑼灣，先設手機鬧鐘。",
      "備案：改搭永東直通巴士（見行程 1/17 的替換選擇），可能不用託運；但站點、班次、行李規定沒查到，要先在 myeebus.com 或打客服確認。",
      "在香港：寶御到品柔居、品柔居到上環碼頭都建議計程車，不要拖行李搭港鐵轉乘；沒查到車資，出發前用計程車 App 估價。"
    ],
    links: [{ k: "金光飛航：上環到氹仔班次、票價、行李費率", u: "https://www.cotaiwaterjet.com/ferry-schedule/hongkong-macau-taipa.html", official: true }] },
  { id: "age", lvl: "ready", title: "年齡規定：喝酒 18 歲、澳門賭場 21 歲（你們 20 歲）", short: "記住：澳門賭場未滿 21 不能進",
    due: "出發前看一次",
    facts: [
      "香港：《2018 年應課稅品（修訂）條例》2018-11-30 生效，商家不得向未滿 18 歲的人賣酒或供酒；在持牌酒吧喝酒的年齡也是 18 歲（香港政府新聞網、立法會文件）。你們 20 歲可以喝。",
      "澳門：第 6/2023 號法律《控酒法》2023-11-05 生效，「未成年人」指未滿 18 歲，不得賣酒、供酒給未成年人，未成年人也不得在公眾場所喝酒（法律第二、四、七條；澳門公報原文已實際打開確認「未滿十八歲」）。你們 20 歲可以喝。",
      "澳門 2027-01-01 起實施第 7/2026 號法律《廣告法》，只管酒類廣告，沒有改喝酒年齡（維基文庫條文）。",
      "最重要：澳門第 10/2012 號法律規定未滿 21 歲不得進入賭場，違者罰款澳門幣 1,000 到 10,000（澳門公報第 10/2012 號法律原文，2026-11-30 實際打開確認）。巴黎人、威尼斯人、MGM 都有賭場區，入口有保安查證件；走商場、餐廳、酒店大堂可以，賭場區（有牌桌、角子機的那一區）不要進去，也不要為了抄捷徑穿過去。",
      "酒吧與便利店對年齡有懷疑時會要你出示證件，拒絕出示會被當成未成年（澳門《控酒法》第四條）。晚上去酒吧帶護照正本；台灣身分證在港澳不一定被接受（沒查到規定），以護照為準。",
      "Bar Patuá 在 MGM 路氹裡面，是否需要穿過賭場區才能到，沒查到；到了先問服務台「不經過賭場怎麼去 Bar Patuá」。"
    ],
    links: [{ k: "香港政府新聞網：賣酒 18 禁生效", u: "https://www.news.gov.hk/eng/2018/11/20181114/20181114_143105_571.html", official: true }, { k: "澳門第 6/2023 號法律（公報）", u: "https://bo.dsaj.gov.mo/bo/i/2023/19/lei06_cn.asp", official: true }, { k: "澳門第 10/2012 號法律（公報）", u: "https://bo.dsaj.gov.mo/bo/i/2012/35/lei10_cn.asp", official: true }] },
  { id: "mac", lvl: "ready", title: "陸委會「國人赴陸港澳動態登錄」（自願、非強制）", short: "陸委會港澳動態登錄（建議填）",
    due: "出發前 1 週",
    facts: [
      "官方（陸委會網站，2026-11-28 讀）：港澳旅遊警示目前是「橙色（避免非必要旅行）」，原因是中共增修國安法令、多起國人遭扣押留置盤查。這是對你們這趟旅行最需要知道的外交面資訊。",
      "陸委會新聞稿標題（115-04-08）提醒：港府修訂國安法實施細則與 2025 年控煙法例，赴港要留意風險以免觸法。只讀到標題，內文沒開；推論是不要帶電子煙或加熱菸，細節請讀新聞稿。",
      "陸委會 115-02-02 新聞稿提醒赴港澳留意當地法規，多利用動態登錄系統，急難可聯繫駐港澳辦事處。",
      "動態登錄是自願的，不是必要程序（陸委會新聞稿，搜尋結果）；登錄後突發事件時政府能即時聯繫。",
      "出發前備份並刪除手機與電腦中可能觸法的內容，是陸委會新聞稿的建議（搜尋結果，非官網逐字）；隨身攜帶證件，過關時被查要配合。"
    ],
    links: [{ k: "國人赴陸港澳動態登錄（陸委會）", u: "https://www.mac.gov.tw/cp.aspx?n=015A70099E11C8A8", official: true }, { k: "旅遊警示專區（陸委會）", u: "https://www.mac.gov.tw/News.aspx?n=E0243AD02975213D", official: true }] },
  { id: "reg", lvl: "ready", title: "外交部領事事務局「出國登錄」：港澳不適用，改看陸委會", short: "確認外交部出國登錄不涵蓋港澳",
    due: "不用另外做",
    facts: [
      "外交部領事事務局官網寫明（搜尋結果）：前往大陸、香港、澳門，急難救助由陸委會負責，要到陸委會的動態登錄網頁登錄；外交部的出國登錄是給其他國家。",
      "所以你們這趟用上面的陸委會登錄就可以；外交部登錄不用另外填。",
      "駐港澳辦事處的聯絡方式沒有逐項查證，出發前在陸委會網站「陸港澳緊急服務資訊」頁面抄下來存手機。"
    ],
    links: [{ k: "外交部領事事務局", u: "https://www.boca.gov.tw/", official: false }, { k: "陸港澳緊急服務資訊（陸委會）", u: "https://www.mac.gov.tw/Content_List.aspx?n=EB7ED17511A220C1", official: true }] }
];

/* 多面向盤點：我從不同角度檢查後發現的事，與已經做的調整 */
const FINDINGS = [
  { a: "證件", t: "香港要網路預辦入境登記，兩個人各一份，要列印簽名", f: "列為本週任務並附官方辦理入口。" },
  { a: "證件", t: "1/17 搭船是出境加入境，兩邊都要過關", f: "行程裡加了入境步驟，提醒證件放隨身。" },
  { a: "航班", t: "大灣區航空 2026 年有多次取消紀錄（第三方）", f: "班表已定案；保險看班機取消條款；出發前一週再看狀態。" },
  { a: "行李", t: "船公司免費只有 56×36×23 公分的手提行李，大行李要預約託運並付費", f: "1/17 改成先寄行李再玩；新增「行李」待辦；加永東巴士為替換選擇。" },
  { a: "活動", t: "澳門光影節（到 1/10）、香港聖誕燈飾（多到 1/3 或 1/5）、迪士尼聖誕都在你們到之前結束；農曆新年 2/6，花市在你們回台之後", f: "不為燈飾改行程；來源是 Macau Business、gov.mo、Kuyi 整理（單一或第三方來源）。" },
  { a: "外交", t: "港澳旅遊警示是橙色；外交部出國登錄不涵蓋港澳", f: "新增陸委會動態登錄與說明；不另外填外交部登錄。" },
  { a: "時間體力", t: "每天出門 12 小時以上，連走 6 天會累", f: "1/17 下午排休息；1/16 與 1/18 比較滿，累了就用「可換成別的」刪減。" },
  { a: "住宿", t: "品柔居自助入住到 24:00，1/16 要在 24:00 前回到", f: "酒吧 22:30 離開；先向品柔居確認自助入住流程與寄放行李。" },
  { a: "活動", t: "「幻彩詠香江」2026/11/18 已結束", f: "從行程拿掉，改以太平山頂看夜景，天星小輪列為替換選項。" },
  { a: "票務", t: "水舞間通常週一、週二休演", f: "排在週日 1/17 晚上，週一走老城。" },
  { a: "金錢", t: "兩種貨幣、兩套交通卡，海外刷卡有手續費", f: "帳本支援港幣與澳門幣；出發前先確認付款方式。" },
  { a: "天氣", t: "1 月常年約 14 到 19°C（參考值），山頂與夜裡的船上會冷", f: "帶薄外套；首頁天氣會在出發前 16 天顯示行程日預報。" },
  { a: "時差", t: "香港、澳門與台灣沒有時差", f: "不用調時差，第 1 天可以直接玩。" },
  { a: "取捨", t: "只有 2 個完整的香港日，迪士尼會用掉 1 個", f: "保留迪士尼，另外準備昂坪與大佛備案，可以隨時換。" }
];

/* 備案：如果 X 發生，就 Y */
const BACKUPS = [
  { x: "HB 去程取消或改時間", y: "先看航空公司的退改規則，再看保險不便險；若要改搭別家，1/14 的行程順延，迪士尼與銅鑼灣不動。" },
  { x: "香港預辦入境登記失敗", y: "官方頁面說可改申請入境許可證，要預留時間，所以現在就辦；不要等到出發前一週。" },
  { x: "1/15 迪士尼沒票、下雨或不想去", y: "改成昂坪與大佛（半天以上），晚上去旺角女人街、黃大仙祠。" },
  { x: "1/17 船班太滿或太晚", y: "改搭另一家或較晚一班，抵達後直接去威尼斯人；水舞間的場次是晚上，通常趕得上，但請先在官網確認開演時間。" },
  { x: "水舞間 1/17 沒票或沒場次", y: "晚上改去威尼斯人與巴黎人，把 1/18 的酒吧夜提前到 1/17。" },
  { x: "1/16 太累", y: "跳過蘭桂坊，只做山頂夜景；酒吧夜只留澳門那一次。" }
];

/* ===== 查證清單（2026-11-28）：s＝ok 官方已確認／3rd 第三方來源／no 沒查到 ===== */
const VERIFY = [
  { s: "ok", t: "喝酒年齡：香港、澳門都是 18 歲；澳門賭場 21 歲，你們 20 歲不能進賭場區", src: "香港政府新聞網、澳門公報第 6/2023 號與第 10/2012 號法律", u: "https://bo.dsaj.gov.mo/bo/i/2023/19/lei06_cn.asp" },
  { s: "ok", t: "香港預辦入境登記：免費、兩個月效期、可入境兩次各 30 天、需 A4 列印簽名", src: "香港入境處官網", u: "https://www.immd.gov.hk/hkt/services/visas/pre-arrival_registration_for_taiwan_residents.html" },
  { s: "ok", t: "迪士尼一日票 成人 HK$669 起、兒童 HK$499 起，入園需預約", src: "迪士尼官網", u: "https://www.hongkongdisneyland.com/book/tickets/" },
  { s: "ok", t: "山頂纜車 HK$82 起、Sky Terrace 428 HK$80、套票 HK$146／155", src: "The Peak 官方", u: "https://www.thepeak.com.hk/" },
  { s: "ok", t: "Cotai Water Jet 上環→氹仔 HK$209；班次 11:30、12:30", src: "金光飛航官網", u: "https://www.cotaiwaterjet.com/" },
  { s: "ok", t: "TurboJET 到氹仔 HK$212；香港到澳門的船在上環碼頭", src: "噴射飛航官網", u: "https://www.turbojet.com.hk/" },
  { s: "ok", t: "水舞間票價 MOP 698／898／1,098／1,298／1,598", src: "新濠天地官方", u: "https://www.cityofdreamsmacau.com/en/house-of-dancing-water" },
  { s: "ok", t: "機場快線到九龍站 HK$105（八達通）／115，約 20 多分鐘", src: "港鐵官網搜尋結果", u: "https://www.mtr.com.hk/" },
  { s: "ok", t: "何洪記（銅鑼灣希慎廣場 12 樓）、甘牌燒鵝、一樂燒鵝（中環）為米芝蓮推薦", src: "米芝蓮指南官網", u: "https://guide.michelin.com/mo/zh_HK/best-of/least-expensive-starred-restaurant-hong-kong" },
  { s: "ok", t: "「幻彩詠香江」2026/11/18 已結束", src: "新聞報導", u: "" },
  { s: "3rd", t: "澳門免簽 30 天、護照需 6 個月以上（另一網站寫剩餘效期超過逗留日加 90 天）", src: "旅遊網站，未找到治安警察局官方頁", u: "https://uptogo.com.tw/%e5%9c%8b%e9%9a%9b/%e5%8f%b0%e7%81%a3%e4%ba%ba%e5%8f%af%e4%bb%a5%e5%9c%a8%e6%be%b3%e9%96%80%e5%be%85%e5%a4%9a%e4%b9%85%ef%bc%9f/" },
  { s: "3rd", t: "品柔居：彌敦道 72 號祥興大廈 8 樓 801；自助入住機；櫃檯 09:00 到 23:00；訂單入住 15:00 到 24:00、1/17 12:00 前退房", src: "Trip.com、Skyscanner 等訂房網", u: "https://uk.trip.com/hotels/hong-kong-hotel-detail-113505237/hygge-residence" },
  { s: "3rd", t: "蘭芳園：週一到週六營業到 18:00，週日休", src: "香港 01 報導", u: "" },
  { s: "3rd", t: "一樂燒鵝營業時間 10:00 到 20:30", src: "國泰航空美食頁等", u: "https://www.cathaypacific.com/cx/zh_TW/inspiration/dining/must-try-hong-kong-food.html" },
  { s: "3rd", t: "港鐵末班車介於 23:54 到 01:12，各線不同", src: "2026 年 4 月新聞", u: "" },
  { s: "3rd", t: "Star Ferry 週末假日約 HK$6.5", src: "天星小輪時刻表頁", u: "https://www.starferry.com.hk/" },
  { s: "3rd", t: "水舞間場次 16:30／19:30，約 90 分鐘，週三到週日演出；你看到 1/17 19:30 有票", src: "KKday 商品頁（官方網站沒顯示）", u: "https://www.kkday.com/zh-tw/product/4366" },
  { s: "no", t: "迪士尼 2027/1 營業時間；現場票價", src: "官網日曆和搜尋都沒有", how: "官網訂票頁選 1/15 後會顯示當日是否開放；一般要到出發前一個月左右才有完整日曆，到時再看一次。現場票價不必查：你需要入園預約，線上買最直接。", u: "" },
  { s: "3rd", t: "澳門酒店免費穿梭巴士：不用車票，到酒店門口排隊即可上車（2026 年 9 月實際搭乘心得）；巴黎人到氹仔碼頭的班次沒查到，備案是計程車", src: "旅遊部落格 trvlogue", u: "https://www.trvlogue.com/zh-Hant/macau-free-shuttle-guide" },
  { s: "3rd", t: "澳門公車：現金 MOP 6 不找零；澳門通登記後 MOP 3（急行 4）；八達通在澳門公車沒查到能用，KKday 商品頁宣稱「全國通」版可用於澳門主要公共交通（未證實）", src: "2026 年旅遊指南、Dcard、KKday 商品頁", u: "https://roo.cash/blog/macau-transportation/" },
  { s: "3rd", t: "Milkfill 拿破崙泡芙：嘉蘭中心 G21 號舖（嘉連威老道 20 號），約 HK$42 到 46 一個；營業時間沒查到", src: "Weekend HK、OpenRice", u: "https://www.openrice.com/en/hongkong/r-milkfill-tsim-sha-tsui-western-cake-r997281", how: "打開 OpenRice 頁面看營業時間，或看店家 Instagram 最新貼文。" },
  { s: "no", t: "沒放進「必去店家」的舊名單（Patagonia、Nike Lab、Carhartt、whale&co.、OSOI、Matin Kim、Hertas、Le Labo、Aesop、supremewhite）的地址與營業時間", src: "沒有逐間查證", how: "有官網的用品牌官網「門市查詢」頁（Nike、Aesop、Le Labo、Patagonia 都有）；小店（whale&co.、supremewhite）請用 Google 地圖搜店名。", u: "" },
  { s: "ok", t: "HB703 桃園 T1 11:35 → 香港 T1 13:40；BR806 澳門 20:15 → 台北 22:00；三間住宿日期", src: "訂位資料", u: "" },
  { s: "ok", t: "三間住宿與兩段機票都已訂妥（見檢查頁「已訂妥」）", src: "訂位資料", u: "" },
  { s: "ok", t: "港澳旅遊警示目前為橙色（避免非必要旅行）；動態登錄入口", src: "陸委會官網", u: "https://www.mac.gov.tw/News.aspx?n=E0243AD02975213D" },
  { s: "3rd", t: "外交部出國登錄不涵蓋港澳，港澳急難由陸委會負責", src: "外交部領事事務局官網搜尋結果", u: "https://www.boca.gov.tw/" },
  { s: "3rd", t: "四季煲仔飯（鴉打街 50 號，18:00 到 01:00）、興記菜館（廟街 19 號）", src: "HK01 煲仔飯整理、OpenStreetMap 地址", u: "https://www.hk01.com/%E9%A3%9F%E7%8E%A9%E8%B2%B7/561379" },
  { s: "3rd", t: "澳洲牛奶公司（白加士街 47-49 號）營業時間：2022 食評週日休，新攻略 07:30 到 22:00，來源互相矛盾", src: "OpenRice 與旅遊攻略", u: "https://www.openrice.com/zh/hongkong/r-%E6%BE%B3%E6%B4%B2%E7%89%9B%E5%A5%B6%E5%85%AC%E5%8F%B8-%E4%BD%90%E6%95%A6-%E6%B8%AF%E5%BC%8F-%E7%94%9C%E5%93%81-%E7%B3%96%E6%B0%B4-r90/reviews?page=9" },
  { s: "ok", t: "佳佳甜品（白加士街 113-115 號地下，每天 12:00 到 01:00）", src: "米芝蓮指南與多個來源一致", u: "https://guide.michelin.com/hk/zh_HK/hong-kong-region/hong-kong/restaurant/kai-kai" },
  { s: "3rd", t: "蘭芳園（結志街 2 號，07:30 到 18:00，週日休）", src: "多個旅遊來源", u: "https://travel.yam.com/article/74289" },
  { s: "3rd", t: "蓮香樓中環原址因重建搬到上環德輔道中 249-251 號，新店開業日沒查到；尖沙咀分店在金巴利道 25 號", src: "星島、聯合新聞網報導", u: "https://money.udn.com/money/story/6721/9286751" },
  { s: "ok", t: "O Castiço、海灣餐廳、阿曼諾、葡多利為米芝蓮推介的氹仔葡國菜；海灣 11:30 到 15:00／18:00 到 21:30", src: "米芝蓮指南", u: "https://guide.michelin.com/mo/zh_HK/macau-region/macau/restaurant/restaurant-litoral-taipa" },
  { s: "3rd", t: "利安咖啡屋 18:00 到 22:30（午市 11:30 到 15:00），週三休", src: "Trip.com 氹仔美食文", u: "https://hk.trip.com/blog/macau-taipa-food" },
  { s: "3rd", t: "大利來記（告利雅施利華街 35 號）07:00 到 18:00，豬扒包下午限量出爐", src: "旅遊部落格（2025-07 更新）", u: "https://www.bring-you.info/?p=358197" },
  { s: "ok", t: "晃記餅家（官也街 14 號）每天 11:00 到 21:30", src: "米芝蓮指南", u: "https://guide.michelin.com/hk/zh_HK/macau-region/macau/restaurant/fong-kei" },
  { s: "3rd", t: "黃枝記（議事亭前地 17 號）營業時間兩個來源不同；義順鮮奶（新馬路 381 號）營業時間沒查到", src: "旅遊部落格、米芝蓮頁面", u: "https://guide.michelin.com/hk/zh_HK/macau-region/macau/restaurant/yi-shun-macau" },
  { s: "ok", t: "安德魯餅店 Lord Stow's（路環戴紳禮街 1 號）每天 07:00 到 21:00，只收現金、外帶", src: "米芝蓮指南", u: "https://guide.michelin.com/en/macau-region/macau/restaurant/lord-stow-s-bakery-rua-do-tassara" },
  { s: "3rd", t: "Bar De Luxe 與 Gokan 在 Tatler 2026 香港最佳 20 酒吧名單（Tatler 頁面的地址與其他來源不一致，以 SCMP、Time Out 為準）", src: "Tatler Asia", u: "https://www.tatlerasia.com/dining/drinks/tatler-best-20-bars-hong-kong-2026" },
  { s: "no", t: "澳門公車能不能用八達通；巴黎人到氹仔碼頭接駁班次", src: "搜尋找不到可信來源", how: "最穩的做法不靠查：用計程車（澳門起步約 MOP 21，沒驗證）或手機支付公車 MOP 6；接駁班次到巴黎人官網交通頁下載時間表 PDF，或入住時問大堂。八達通公司客服可直接問「澳門公車可否使用」。", u: "" },
  { s: "ok", t: "金光飛航：上環→氹仔班次（11:30、12:30、13:30 都有）、週末 HK$209；手提行李 1 件 56×36×23 公分 20 公斤；託運最多 2 件、前一天 16:00 前預約、每件 HK$25–65、現金", src: "金光飛航官網（實際打開確認）", u: "https://www.cotaiwaterjet.com/ferry-schedule/hongkong-macau-taipa.html" },
  { s: "3rd", t: "巴黎人入住 15:00 起、退房 11:00（訂單）；行李寄存免費（訂房頁）；提早入住規則沒查到", src: "Expedia、Trip.com、Booking.com 訂房頁", u: "https://www.booking.com/hotel/mo/the-parisian-macao-macau5.html" },
  { s: "3rd", t: "威尼斯人餐廳：品粵軒 11:00–15:00／18:00–23:00（週三休）、Claypot King 8:00–02:00、大行 11:00–02:00；巴黎軒 11:00–15:00／18:00–22:30", src: "威尼斯人與巴黎人官網（搜尋結果摘要，沒逐頁打開）", u: "https://www.venetianmacao.com/restaurants/pin-yue-xuan.html" },
  { s: "3rd", t: "永東巴士：KKday 商品頁寫香港市區站點經港珠澳大橋到上葡京、威尼斯人、新葡京，單程價值 HK$180；老資料站點含尖沙咀中港城、旺角油麻地", src: "KKday 商品頁、已過期的 618 促銷", u: "https://www.kkday.com/zh-tw/product/4366-house-dancing-water-ticket-city-dreams-macau" },
  { s: "no", t: "永東巴士目前站點、班次、行李規定；氹仔碼頭到巴黎人計程車車資", src: "官網要選站才顯示；車資沒有公開來源", how: "永東：到 myeebus.com 選「香港→澳門」後，上客點與班次才會跑出來，或打客服問「帶 28 吋行李可以嗎」；計程車車資：出發前用計程車 App（如 HKTaxi）和 Google 地圖估價，澳門可用 Uber 刷卡（trvlogue 說法）。", u: "https://www.myeebus.com/" },
  { s: "3rd", t: "必去店家：Sephora 銅鑼灣、BAPE 銅鑼灣、八分之一文房（店家 IG）的地址與時間；Stüssy、POLSKA、Adulto&Joven、photo juice、Milkfill、Moomhouse、Paku Paku、Barbie Love 為第三方或舊資料", src: "各店來源寫在行程「必去店家」下拉裡", u: "https://www.sephora.hk/store-locations" },
  { s: "no", t: "BM（女裝）的地址；Subdued 營業時間與是否已開幕；葡文書局現址；Moomhouse、Paku Paku 營業時間；Milkfill 營業時間", src: "多輪搜尋都沒有結果", how: "BM：看你收藏它的 IG 或小紅書貼文；其餘：Google 地圖搜店名看「營業時間」，或打電話（Paku Paku +853 6680 0396、Barbie Love +853 2821 2726）。" },
  { s: "ok", t: "寶御 1/14 15:00 後入住、1/16 11:00 前退房；品柔居 1/16 15:00 到 24:00 入住、1/17 12:00 前退房；巴黎人 1/17 15:00 後入住、1/19 11:00 前退房", src: "訂位資料", u: "" },
  { s: "ok", t: "山頂纜車每天 07:30 到 23:00（官方使用條款頁）；凌霄閣官網各頁時間互相矛盾（多數寫 08:30 到 22:00）", src: "The Peak 官網", u: "https://www.thepeak.com.hk/en/the-peak-experience/the-peak-tram" },
  { s: "3rd", t: "Bar De Luxe：砵典乍街 45 號 H Code 7 樓，週一到四 17:00–24:00、週五六 17:00–02:00、週日休；Gokan：雪廠街 30 號 17:00–02:00", src: "SCMP 100 Top Tables 2026、OpenRice、Time Out", u: "https://100toptables.scmp.com/restaurants-profile-2026/bar-de-luxe" },
  { s: "3rd", t: "廟街：車輛 14:00 到午夜不進，多數攤位約 16:00 開；嘉模聖母堂週二日休；大三巴遺址 09:00–18:00；聖方濟各堂 09:30–17:30", src: "廟街夜市網站、HK01、旅遊網站", u: "https://www.temple-street-night-market.hk/opening-hours" },
  { s: "no", t: "廟街之外的各手信店細節、澳門博物館與哪吒廟時間、龍環葡韻時間", src: "找不到可信來源", how: "這些都是小景點，到現場看門口牌子最準；或在 Google 地圖打開該地點，看「營業時間」與近期評論的日期。行程裡已標「沒查到」，不會當成確定。", u: "" }
];


/* ===== 已訂妥 ===== */
const BOOKED = [
  { k: "去程", t: "HB703 大灣區航空 1/14（四）11:35 桃園 T1 → 13:40 香港 T1", n: "已訂妥" },
  { k: "回程", t: "BR806 長榮航空 1/19（二）20:15 澳門 → 22:00 台北桃園", n: "已訂妥" },
  { k: "住宿 1", t: "香港寶御酒店 Hotel Pravo，1/14 到 1/16（2 晚），標準房 1 張雙人床，不含餐", n: "已訂妥" },
  { k: "住宿 2", t: "品柔居 Hygge Residence，1/16 入住、1/17 退房（1 晚），豪華雙床房 2 張單人床，不含餐", n: "已訂妥" },
  { k: "住宿 3", t: "澳門巴黎人，1/17 到 1/19（2 晚），豪華大床房 1 張特大床，不含餐", n: "你確認的住宿" }
];

/* ===== 比價（2026-12-09 在 KKday、Klook 選好日期後看到的台幣價；匯率 1 HKD ≈ 4.21 TWD、1 MOP ≈ 4.09 TWD）===== */
const COMPARE = [
  { h: "總表：最便宜的買法（兩人）", rows: [
    ["① 水舞間＋船票 1/17", "KKday 套票 NT$2,315／人，兩人 NT$4,630", "19:30、景觀席、每人 1 張金光飛航兌換碼"],
    ["② 迪士尼 1/15", "Klook NT$2,909／人，兩人 NT$5,818", "【需預約】指定日1日門票，買完預約入園"],
    ["③ 機場快線 1/14", "Klook NT$310／人，兩人 NT$620", "單程、九龍站、優惠票"],
    ["④ 山頂 1/16", "Klook NT$675／人，兩人 NT$1,350", "來回纜車＋凌霄閣摩天台 428"],
    ["⑤ 八達通", "卡費 0", "iPhone 用 Apple 錢包"],
    ["合計", "每人 NT$6,209，兩人 NT$12,418", "全照官方價每人約 NT$7,700，這樣買每人省約 1,500"]
  ], pick: "購買順序：①水舞間套票（座位先賣完）→ ②迪士尼並馬上預約入園 → ③機場快線 → ④山頂。KKday 頁面另有「全支付」滿 4,100 折 410、「台新小白單」滿 2,000 折 200、App 首購 APP90 折 90，①兩人 4,630 有達全支付門檻，條件結帳時確認。價格會變，下單前再看結帳金額。" },
  { h: "1/17 水舞間＋上環到氹仔船票（每人）", rows: [
    ["KKday 水舞間＋金光飛航單程兌換碼", "NT$2,315", "1/17 19:30 景觀席；兌換碼面值 HK$242、不可退，到上環信德中心 3 樓 303B 換票"],
    ["KKday 光影節快閃單買水舞間＋另買船票", "NT$1,886＋船票", "限 2 人以上；官方週末船票 HK$209（約 NT$880），合計比套票貴"],
    ["KKday 水舞間＋八達通", "NT$2,269", "和船票套票只能選一個，船票套票較省"],
    ["官方 Gallery 席＋官方船票", "MOP 698＋HK$209（約 NT$3,735）", "最貴"]
  ], pick: "建議：KKday 船票套票。週日中午班次可能較滿，11:30 前到 303B 換票。" },
  { h: "1/15 迪士尼 1 日票（每人）", rows: [
    ["Klook【需預約】指定日1日門票", "NT$2,909", "要自己預約入園；不可取消"],
    ["KKday 指定日1日門票", "NT$2,960", "同一天比 Klook 貴 51"],
    ["官網", "沒查到 1/15 價格", "購票頁要排隊；11/28 讀到成人 HK$669 起"]
  ], pick: "建議：Klook。" },
  { h: "1/14 機場快線 機場到九龍站（每人單程）", rows: [
    ["Klook 優惠票", "NT$310", "有效到 2027/1/17，QR Code 進閘"],
    ["現場刷八達通", "HK$105（約 NT$442）", "港鐵官方價"]
  ], pick: "建議：Klook 優惠票。" },
  { h: "1/16 山頂纜車來回＋凌霄閣摩天台 428（每人）", rows: [
    ["Klook", "NT$675", "先買不用排售票隊"],
    ["官網套票", "HK$146／155（約 NT$615 到 653）", "11/28 讀；週六屬哪一級沒查到，12/9 官網打不開"]
  ], pick: "建議：Klook，差價約 20 元，換省排隊。" }
];

/* ===== 景點細項與替換選項：用日期＋標題開頭掛到行程項目底下 =====
   kids：同一區域內要逛的小店或小景點（點開才看，點名稱地圖會跳過去）
   cmp／swap：目前這個選擇和備選的比較（優點、缺點、費用、交通），在行程裡直接展開比對 */
const ATTACH = [
  ["2027-01-14", "Milkfill", {
    cmp: { pros: "你收藏的那間、有 OpenRice 頁面與價格", cons: "營業時間沒查到、常排隊", cost: "約 HK$42 到 46 一個", getting: "寶御走路約 10 分鐘（估計）" },
    swap: [{ id: "owls", title: "Owl's Choux 泡芙（麼地道 32 號地舖）", p: "owls", note: "米芝蓮與 OpenRice 列出週一休、約 14:30 或 15:00 到 21:00，報導說 19 到 20 點會賣完。", pros: "營業時間查得到、離海旁近", cons: "不是你收藏的那間", cost: "沒查到價格", getting: "寶御走路約 10 分鐘（估計）" }] }],
  ["2027-01-14", "尖沙咀海旁", {
    kids: [
      { t: "前九廣鐵路鐘樓", p: "clocktower", n: "1990 年列為法定古蹟；官方導賞資料寫每小時報時，8:00 到午夜可聽到鐘聲。內部是否開放資料互相矛盾，所以只看外觀。" },
      { t: "1881 Heritage（廣東道 2A 號）", p: "h1881", n: "前水警總部活化的商場與古蹟。約 10:00 到 22:00，各店不同（日本旅遊網站 4travel）；免費導賞要預約，電話 +852 2926 8000。" },
      { t: "星光大道", p: "avenue", n: "戶外海旁步道，沒查到開放時間。" }] }],
  ["2027-01-14", "廟街夜市", {
    cmp: { pros: "小吃、雜貨、算命，煲仔飯店就在旁邊", cons: "晚上人多、要講價", cost: "免費入場", getting: "尖沙咀搭港鐵到佐敦 1 站" },
    kids: [
      { t: "油麻地天后廟", p: "tinhau", n: "法定古蹟廟宇，離廟街步行約 3 分鐘（估計）。2023 年活動期間週六延長到 22:00（Time Out，可能已過時），日常時間沒查到。" },
      { t: "廟街營業時間", n: "車輛 14:00 到午夜不能進（廟街夜市網站，非官方）；多數攤位約 16:00 才開（thebeat、Hong Kong Cheapo）；美食攤位 14:00 到 23:00 是 2023 至 2025 年的「晝夜精神」活動，2026 年有沒有延續沒查到。" }] }],
  ["2027-01-15", "香港迪士尼", {
    cmp: { pros: "平日人少、整天可玩、適合拍照", cons: "花整天，香港只剩一個完整的玩樂日", cost: "官網成人 HK$669 起，兒童 499 起", getting: "港鐵約 1 小時（估計），八達通可刷" },
    swap: [
      { id: "ngong", title: "昂坪 360 纜車＋天壇大佛", p: "buddha", note: "大嶼山的大佛，常和昂坪纜車排同一天，要半天以上。", pros: "山海景色、不排樂園隊", cons: "纜車遇強風會停駛；票價沒查到", cost: "沒查到 2027/1 價格", getting: "港鐵到東涌站再轉纜車或巴士（估計 1 小時）" },
      { id: "wts", title: "黃大仙祠＋旺角女人街", p: "wts", note: "市區行程，天氣差也能去。", pros: "全在市區、花費低", cons: "景點感強、沒有樂園的新鮮感", cost: "沒查到票價", getting: "港鐵黃大仙站，再搭港鐵到旺角" }] }],
  ["2027-01-16", "泰昌餅家", {
    cmp: { pros: "蘭芳園走路約 1 分鐘，吃蛋撻很快", cons: "營業時間只有一個來源（09:30 到 19:30）", cost: "沒查到價格", getting: "蘭芳園走路約 1 分鐘（估計）" } }],
  ["2027-01-16", "太平山頂", {
    cmp: { pros: "香港最經典的夜景視野", cons: "週六排隊久；霧天看不到", cost: "纜車 HK$82 起，Sky Terrace 428 HK$80", getting: "花園道纜車站，從中環走路約 10 到 15 分鐘（估計）" },
    kids: [
      { t: "山頂纜車花園道站", p: "peaktram", n: "官方使用條款頁寫纜車每天 07:30 到 23:00。" },
      { t: "凌霄閣 Sky Terrace 428", p: "peak", n: "官網各頁時間互相矛盾：多數頁寫 08:30 到 22:00；使用條款寫週一到五 10:00 到 22:00、週六日 08:00 到 22:00（1/16 是週六）；另一頁寫最後入場 20:30。出發前打 (852) 2522 0922 確認。" },
      { t: "盧吉道", p: "lugard", n: "免費的環山步行觀景路（旅遊網站說法），沒查到開放時間，天黑後燈少，建議日落前走。" }],
    swap: [{ id: "starferry", title: "天星小輪夜景", p: "starferry", note: "尖沙咀到中環約 10 分鐘，週末約 HK$6.5。", pros: "便宜、不用排隊", cons: "視野不如山頂", cost: "約 HK$6.5", getting: "尖沙咀碼頭或中環碼頭" }] }],
  ["2027-01-16", "Bar De Luxe", {
    cmp: { pros: "Tatler 2026 最佳 20 酒吧之一，週六營業到 02:00", cons: "品柔居自助入住到 24:00，所以 22:30 就要離開", cost: "沒查到價格", getting: "從一樂燒鵝走路約 5 分鐘（估計）" },
    swap: [{ id: "gokan", title: "Gokan（雪廠街 30 號）", p: "gokan", note: "Time Out 列出每天 17:00 到 02:00（第三方，可能已變）。", pros: "同一份 Tatler 名單，營業到 02:00", cons: "營業時間是第三方資料", cost: "沒查到", getting: "一樂燒鵝走路約 5 分鐘（估計）" }] }],
  ["2027-01-17", "水舞間", {
    cmp: { pros: "這趟旅行的重頭戲，約 90 分鐘", cons: "最貴的單項，票價澳門幣 698 到 1,598", cost: "KKday 連船票套票每人 NT$2,318 起", getting: "新濠天地，計程車約 10 分鐘（估計）" },
    swap: [{ id: "gondola", title: "威尼斯人貢多拉與運河", p: "venetian", note: "室內運河與商場。貢多拉票價沒查到。", pros: "不用提早訂、不怕雨", cons: "少了這趟旅行最大的演出", cost: "貢多拉價格沒查到", getting: "巴黎人走路可到（估計）" }] }],
  ["2027-01-18", "大三巴牌坊", {
    cmp: { pros: "免費、澳門最具代表性", cons: "中午人最多，建議早去", cost: "免費", getting: "巴黎人計程車約 20 到 30 分鐘（估計）" },
    kids: [
      { t: "大三巴牌坊與遺址、天主教藝術博物館", n: "牌坊本體 24 小時；遺址與博物館 09:00 到 18:00，17:30 停止入場（旅遊網站 funtime）；入場免費。" },
      { t: "哪吒廟", p: "nezha", n: "就在大三巴旁，沒查到開放時間。" },
      { t: "大炮台與澳門博物館", p: "monte", n: "大炮台為開放式免費（來源 2020 年）；澳門博物館的票價與時間沒查到。" }] }],
  ["2027-01-18", "Bar Patu", {
    cmp: { pros: "MGM 官方頁寫每天 18:00 到 01:00，主打中式茶調酒", cons: "要搭計程車去路氹", cost: "沒查到價格", getting: "氹仔舊城到 MGM 計程車（估計 10 分鐘）" },
    swap: [{ id: "stregis", title: "The St. Regis Bar（澳門瑞吉）", p: "stregis", note: "旅遊媒體推薦。營業時間沒查到。", pros: "酒店吧、氣氛安靜", cons: "營業時間沒查到", cost: "沒查到", getting: "路氹步行範圍" },
           { id: "ritz", title: "麗思卡爾頓 51 樓酒吧", p: "ritz", note: "看路氹天際線夜景（Fodor's）。營業時間沒查到。", pros: "高樓夜景", cons: "營業時間沒查到", cost: "沒查到", getting: "路氹，計程車" }] }],
  ["2027-01-19", "路環舊村", {
    kids: [
      { t: "聖方濟各堂", p: "sanfran", n: "每天 09:30 到 17:30，免費入場（HK01）。位置為區域標記。" },
      { t: "十月初五馬路", p: "oct5", n: "以彩色房子聞名，沿路拍照，人流較少（HK01）。" },
      { t: "路環圖書館", p: "coloanelib", n: "單層葡式建築，六根支柱的迴廊是拍照點（HK01）。" },
      { t: "譚公廟", p: "tamkung", n: "據說香火很旺（HK01）；開放時間沒查到。" },
      { t: "交通", n: "氹仔碼頭搭巴士到路環市區約 30 分鐘（HK01）；也可搭計程車。" }] }]
];
ATTACH.forEach(([date, prefix, extra]) => {
  const day = DAYS.find(x => x.date === date); if (!day) return;
  const it = day.items.find(x => x.title.startsWith(prefix)); if (!it) { console.warn("找不到行程項目：", date, prefix); return; }
  Object.assign(it, extra);
});
DAYS.forEach(d => { d.alts = []; });


/* ===== 行銷審查後補入（2026-11-28）：近期話題店與替換選項。查不到的欄位就是沒查到 ===== */
const EXTRA = [
  ["2027-01-14", "廟街夜市", { swapPush: [{ id: "rest", title: "早點休息，明天迪士尼要早起", p: "pravo", note: "廟街偏遊客型夜市；剛下飛機又隔天 09:15 就要搭車去迪士尼，早點睡是合理選擇。", pros: "體力留給迪士尼", cons: "少了廟街的小吃與氣氛", cost: "省錢", getting: "尖沙咀附近吃完晚餐就回飯店" }] }],
  ["2027-01-16", "銅鑼灣購物", { kidsPush: [{ t: "RAGTAG（希慎廣場，2026/7/31 開幕）", p: "ragtag", n: "日本二手古著選物店，香港首店（星島、Dimsum Daily 報導）。樓層與營業時間沒查到；何洪記也在希慎廣場 12 樓，可順路。" }] }],
  ["2027-01-16", "泰昌餅家", { swapPush: [{ id: "paksikat", title: "百事吉（灣仔石水渠街 15 號）", p: "paksikat", note: "曲奇皮蛋撻，07:30 到 20:30，每個 HK$6（星島 2026 蛋撻報導）。", pros: "2026 年蛋撻話題店、便宜", cons: "在灣仔，不在蘭芳園順路上；營業時間只有一個來源", cost: "HK$6 一個", getting: "銅鑼灣搭電車或港鐵到灣仔（估計 10 分鐘）" }] }],
  ["2027-01-16", "Bar De Luxe", { swapPush: [
    { id: "fello", title: "Fello（中環雲咸街 43–55 號）", p: "fello", note: "Mius 主理人 Shelley Tai 的第二間酒吧，她拿下 2026 Altos 調酒師大獎。週一到四 17:00–24:00、週五六 17:00–02:00（Time Out）；自由入座，是否接受訂位沒查到。", pros: "近期話題、營業到 02:00", cons: "訂位資料沒查到；離 Bar De Luxe 步行可到是推論", cost: "沒查到", getting: "一樂燒鵝步行（估計 5 分鐘）" },
    { id: "kinsman", title: "Kinsman（中環卑利街 65 號地舖）", p: "kinsman", note: "全港第一間以香港為主題的調酒吧，Tatler 2026 最佳創新酒吧，網上有訂位連結，價位 $$$。營業時間沒查到。", pros: "Tatler 2026 獎項、可線上訂位", cons: "營業時間沒查到、價位偏高", cost: "$$$（Tatler）", getting: "中環蘇豪步行（估計 5 到 10 分鐘）" }] }],
  ["2027-01-18", "義順鮮奶", { kidsPush: [{ t: "Just 糕（關前後街 39 號）", p: "justgao", n: "麻糬 gelato，11:00 到 19:00，約 MOP38–55（HK01）；大三巴附近，步行可到。" }] }],
  ["2027-01-18", "官也街：晃記餅家", { kidsPush: [{ t: "天羽 Céleste Artisan（氹仔舊城飛能便度街 21 號）", p: "celeste", n: "冰火葡撻每日限量，建議下午去；11:00 到 19:00，約 MOP45–65（HK01）。" }] }]
  ,["2027-01-16", "大館", { kidsPush: [{ t: "文武廟（荷李活道 124-126 號）", p: "manmo", n: "上環老廟，離大館步行約 8 分鐘（估計）；地址未經查證，開放時間沒查到，出發前用 Google 地圖確認。" }] }],
  ["2027-01-16", "一樂燒鵝", { kidsPush: [{ t: "中環至半山自動扶梯", p: "escalator", n: "飯後往酒吧的路上順路走一小段，穿過蘇豪區，沿路很多小店與咖啡廳；晚上依然開放，營業時間沒查到。" }] }]
];
EXTRA.forEach(([date, prefix, x]) => {
  const day = DAYS.find(y => y.date === date); const it = day && day.items.find(y => y.title.startsWith(prefix));
  if (!it) { console.error("EXTRA 找不到：", date, prefix); return; }
  if (x.kidsPush) it.kids = (it.kids || []).concat(x.kidsPush);
  if (x.swapPush) it.swap = (it.swap || []).concat(x.swapPush);
});


/* ===== 你提供的「一定要去」店單：掛在行程項目底下（點開「必去店家」看順序、地址、營業時間、來源）=====
   s：ok＝官方資料；3rd＝第三方資料；no＝沒查到。沒有 p 的＝位置沒查到，不放地圖也不排時間 */
const MUSTGO = [
  { id: "sephora", day: "2027-01-16", at: "銅鑼灣購物①", n: "Sephora（歐美美妝）", p: "sephora", addr: "告士打道 311 號 Windsor House 地下 G21 到 G23、G25 號舖", hrs: "每天 11:00 到 22:00", s: "ok", src: "Sephora 香港官網門市列表", u: "https://www.sephora.hk/store-locations" },
  { id: "stussy", day: "2027-01-16", at: "銅鑼灣購物①", n: "Stüssy（潮牌）", p: "stussy", addr: "白沙道 9 號地下（Hong Kong Chapter Store）", hrs: "11:00 到 21:00（2019 年的資料，可能已變）", s: "3rd", src: "Hypebeast 2019", u: "https://hypebeast.com/2019/11/stussy-hong-kong-chapter-store-opening-capsule", how: "出發前用 Google 地圖搜「Stussy Causeway Bay」確認還在營業；Patagonia 香港限定店聽說在 Stüssy 對面。" },
  { id: "adulto", day: "2027-01-16", at: "銅鑼灣購物①", n: "Adulto&Joven（飾品，品牌名 A.dult.O & JOVEN）", p: "adulto", addr: "白沙道 15 號 4 樓（Esquire HK 2023 專訪）；ELLE 寫恩平道 52 號 3 樓 A 室，兩邊不一致，可能搬過", hrs: "沒查到", s: "3rd", src: "Esquire HK 專訪、品牌官網", u: "https://www.esquirehk.com/style/local-accessory-brand-adulto-and-joven", how: "樓上店不一定天天開門；出發前看官網 adulto-joven.com 或 IG @adult0_joven 確認現在的地址與時間。白沙道 15 號就在 Stüssy 附近，順路。" },
  { id: "subdued", day: "2027-01-16", at: "銅鑼灣購物①", n: "Subdued（女裝）", p: "subdued", addr: "啟超道 6 號", hrs: "沒查到", s: "3rd", src: "Little Steps Asia、星島 2026-02", u: "https://www.stheadline.com/realtime-property/3547001", how: "報導說這是它在香港的第一間旗艦店；有來源寫 12 月 3 日開幕但沒寫年份，所以出發前一定要在 Google 地圖或它的 IG 確認已經營業。" },
  { id: "bape", day: "2027-01-16", at: "銅鑼灣購物②", n: "BAPE STORE（潮牌）", p: "bape", addr: "希慎道 1 號地下（利園）", hrs: "週日到四 11:00 到 22:00、週五六 11:00 到 22:30", s: "ok", src: "利園官網商場頁（僅供參考）", u: "https://www.leegardens.com.hk/shopping/ITHO/5319/bape-store?lang=en-US" },
  { id: "photojuice", day: "2027-01-16", at: "銅鑼灣購物②", n: "photo juice（美式復古拍貼）", p: "laforet", addr: "Laforet 東角 1 樓 150 號舖（東角道，銅鑼灣）", hrs: "11:00 到 24:00（拍貼店目錄資料，可能已變）", s: "3rd", src: "photo juice 的 Threads 與拍貼地圖網站", u: "https://www.threads.com/@photojuice.hk", how: "價錢沒查到；看 Threads 頁面或 IG 確認。這間在 Laforet 商場內，和 BAPE、銅鑼灣道之間步行約 10 分鐘（估計）。" },
  { id: "polska", day: "2027-01-16", at: "銅鑼灣購物②", n: "THE POLSKA TRAVELLER（飾品）", p: "polska", addr: "銅鑼灣道 19 到 23 號 5 號舖地下", hrs: "每天 12:00 到 20:00", s: "3rd", src: "The Beat 店舖指南", u: "https://thebeat.asia/hong-kong/nomads/neighborhood-guide/tai-hang/shop/the-polska-traveller", how: "2026 年 SCMP 報導說它的主店與工作室在西營盤（干諾道西 118 號）；銅鑼灣這間是否還在，出發前打 +852 9477 5183 確認。" },
  { id: "bm", day: "2027-01-16", at: "銅鑼灣購物②", n: "BM（女裝）", addr: "沒查到", hrs: "沒查到", s: "no", src: "多輪搜尋都沒有結果（店名太短）", how: "到你收藏這間店的 IG 或小紅書貼文看完整店名與地址，或在 Google 地圖搜「BM 銅鑼灣」；找到後用「自己加一個行程」加進當天。", pending: true },
  { id: "cottonon", day: "2027-01-16", at: "蘭芳園", n: "Cotton On（女裝）", p: "wings", addr: "中環皇后大道中 110 到 116 號 The Wings Building 地庫與 1 樓", hrs: "每天 10:00 到 23:00", s: "3rd", src: "Time Out 香港", u: "https://timeout.com/hong-kong/shopping/cotton-on-central", how: "銅鑼灣分店沒查到，所以改在中環這間；離蘭芳園步行約 5 到 8 分鐘（估計）；時間不夠就跳過，要趕 17:00 上山。" },
  { id: "bape1881", day: "2027-01-14", at: "尖沙咀海旁", n: "BAPE 白色概念店與咖啡廳（加碼）", p: "h1881", addr: "廣東道 2A 號 1881 Heritage", hrs: "沒查到", s: "3rd", src: "Hypebeast 2025-12 報導", u: "https://hypebeast.com/2025/12/bape-first-all-white-concept-store-cafe-1881-heritage-hong-kong-opening-info", how: "你想逛 BAPE，這間在尖沙咀、離海旁很近，可以和銅鑼灣那間擇一或都逛。營業時間看 Hypebeast 文章或 1881 Heritage 官網確認。" },
  { id: "livraria", day: "2027-01-18", at: "大三巴牌坊", n: "葡文書局", p: "livraria", addr: "板樟街 16 到 18 號（原文寫法）", hrs: "沒查到", s: "3rd", src: "東方葡萄牙學會 2023 招標文件", u: "https://ipor.mo/wp-content/uploads/2023/09/IPOR-LP-sep2023_CN.pdf", how: "文件說經營合約 2024 年 3 月到期重新招標，現在的經營者與地址要確認：用 Google 地圖搜「葡文書局」或查東方葡萄牙學會官網。" },
  { id: "eighth", day: "2027-01-18", at: "瘋堂街", n: "八分之一文房（文具店）", p: "eighth", addr: "雅廉訪大馬路 54C 號 東方花園地下 R 舖；電話 6881 6344", hrs: "每天 11:00 到 19:30；週一到四中午休息、週五到日中午不休（店家 IG 簡介）", s: "ok", src: "店家 Instagram @oneeighth_store", u: "https://www.instagram.com/oneeighth_store/", how: "這條路是荷蘭園一帶，離瘋堂街不遠（步行約 5 到 10 分鐘，估計）；1/18 是週一，中午休息的時段沒查到，所以排在這一站的第一間、中午前去；到時若關門就跳過。" },
  { id: "athome", day: "2027-01-18", at: "瘋堂街", n: "At home living store（日系雜貨店，樓上有咖啡）", p: "athome", addr: "醫院後面的小巷（來源寫 Macau Peninsula Hospital 後街 25 號；高德地圖搜不到，請用 Google 地圖）", hrs: "沒查到", s: "3rd", src: "Trip.com 旅人貼文（提到瘋堂教堂一帶）", u: "https://ph.trip.com/moments/poi-st-lazarus-church-76066", how: "到店前用 Google 地圖搜「At home living store Macau」確認營業時間。" },
  { id: "paku", day: "2027-01-18", at: "瘋堂街", n: "Paku Paku Bakery 百食堂（水果三明治；你寫的 Paru paru，應該是這間）", p: "paku", addr: "荷蘭園和隆街 2A 號鴻福樓地下 B、C 號舖（OpenRice；Apple 地圖寫 Rua do Brandão 2A）；電話 +853 6680 0396", hrs: "沒查到", s: "3rd", src: "OpenRice 澳門、Apple 地圖", u: "https://www.openrice.com/en/macau/r-paku-paku-bakery-ferreira-de-almeida-japanese-bakery-r878835", how: "店名拼法請你對一下是不是這間；營業時間打開 OpenRice 頁面看。水果三明治通常賣完就沒了，早一點去。" },
  { id: "moom", day: "2027-01-18", at: "亞婆井前地", n: "Moomhouse 留月（咖啡廳）", p: "loukau", addr: "鄭家大屋裡面（就在亞婆井前地對面）", hrs: "沒查到", s: "3rd", src: "Trip.com 澳門旅人貼文、澳門指南 Macau Central", u: "https://hk.trip.com/moments/detail/macau-39-119384108/", how: "要先進鄭家大屋；屋子本身的開放時間沒查到，請出發前用 Google 地圖查「鄭家大屋」。" },
  { id: "barbie", day: "2027-01-18", at: "官也街：晃記餅家", n: "Barbie Love（氹仔官也街店）", p: "barbie", addr: "官也街旁木鐸街 80 到 88 號，五層樓；電話 +853 2821 2726", hrs: "9:30 到 22:30（Taipa Village 官網）；Facebook 寫 10:00 到 22:00，兩邊不一致", s: "3rd", src: "Taipa Village 官網、店家 Facebook", u: "https://www.taipavillagemacau.com/?p=14762", how: "你要找拉拉熊：官網只說有 Chiikawa、Mofusand 等日本角色，沒有來源證實有拉拉熊；有 Apple 地圖評論說三間店的三麗鷗區不大。去之前打電話問最準。" }
];
MUSTGO.forEach(m => {
  const day = DAYS.find(y => y.date === m.day), it = day && day.items.find(y => y.title.startsWith(m.at));
  if (!it) { console.error("MUSTGO 找不到：", m.id, m.at); return; }
  (it.must ||= []).push(m);
});
