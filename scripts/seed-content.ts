// Sample content for `pnpm db:seed`: original text in Vietnamese and English, with photos
// from Wikimedia Commons and the Khuổi Hoa team (scripts/seed-media/, credits in manifest.json).
// The e2e tests rely on a few fixtures, marked "TEST FIXTURE" below; keep their titles,
// slugs and statuses.

export type Block = string | { h2: string } | { quote: string } | { image: string } | { youtube: string; caption?: string };
type Text = { title: string; slug: string; excerpt: string; body: Block[]; status?: "published" | "draft" };

// The same sections as vietnamheritage.com.vn (reading-pages R1).
export type CategoryKey =
  | "travel" | "north" | "central" | "south" | "beyond"
  | "history"
  | "food" | "vietnamese" | "japanese" | "korean" | "thai" | "chinese" | "streetFood" | "drinks"
  | "photography"
  | "videos"
  | "arts" | "art" | "architecture" | "craft" | "culture" | "music" | "people" | "museums"
  | "whatson";
export type AuthorKey = "an" | "bich" | "chau" | "dung" | "ha" | "khuoiHoa";
export type TagKey = "heritage" | "nature" | "festivals" | "crafts" | "riverLife";

export const categories: { key: CategoryKey; parent?: CategoryKey; position: number; vi: [string, string]; en: [string, string]; description?: [string, string] }[] = [
  { key: "travel", position: 0, vi: ["Du lịch", "du-lich"], en: ["Travel", "travel"], description: ["Những vùng đất, con đường và con người dọc dải đất hình chữ S.", "Places, roads and people along Vietnam's S-shaped coast and mountains."] },
  { key: "north", parent: "travel", position: 0, vi: ["Miền Bắc", "mien-bac"], en: ["North Vietnam", "north-vietnam"] },
  { key: "central", parent: "travel", position: 1, vi: ["Miền Trung", "mien-trung"], en: ["Central Region", "central-region"] },
  { key: "south", parent: "travel", position: 2, vi: ["Miền Nam", "mien-nam"], en: ["South Vietnam", "south-vietnam"] },
  { key: "beyond", parent: "travel", position: 3, vi: ["Ngoài Việt Nam", "ngoai-viet-nam"], en: ["Beyond", "beyond"] },
  { key: "history", position: 1, vi: ["Lịch sử & Sách", "lich-su-sach"], en: ["History & Books", "history-books"], description: ["Những trang sử, di tích và cuốn sách kể về Việt Nam.", "History, monuments and the books that tell Vietnam's story."] },
  { key: "food", position: 2, vi: ["Ẩm thực", "am-thuc"], en: ["Food", "food"], description: ["Món ăn, quán xá và những người giữ lửa bếp.", "Dishes, eateries and the cooks who keep them alive."] },
  { key: "vietnamese", parent: "food", position: 0, vi: ["Món Việt", "mon-viet"], en: ["Vietnamese Cuisine", "vietnamese-cuisine"] },
  { key: "japanese", parent: "food", position: 1, vi: ["Món Nhật", "mon-nhat"], en: ["Japanese Cuisine", "japanese-cuisine"] },
  { key: "korean", parent: "food", position: 2, vi: ["Món Hàn", "mon-han"], en: ["Korean", "korean"] },
  { key: "thai", parent: "food", position: 3, vi: ["Món Thái", "mon-thai"], en: ["Thai", "thai"] },
  { key: "chinese", parent: "food", position: 4, vi: ["Món Hoa", "mon-hoa"], en: ["Chinese", "chinese"] },
  { key: "streetFood", parent: "food", position: 5, vi: ["Ẩm thực đường phố", "am-thuc-duong-pho"], en: ["Street Food", "street-food"] },
  { key: "drinks", parent: "food", position: 6, vi: ["Đồ uống", "do-uong"], en: ["Drinks", "drinks"] },
  { key: "photography", position: 3, vi: ["Nhiếp ảnh", "nhiep-anh"], en: ["Photography", "photography"], description: ["Việt Nam qua ống kính.", "Vietnam through the lens."] },
  { key: "videos", position: 4, vi: ["Video", "video"], en: ["Videos", "videos"], description: ["Phim ngắn về di sản, con người và vùng đất.", "Short films about heritage, people and places."] },
  { key: "arts", position: 5, vi: ["Văn hóa & Nghệ thuật", "van-hoa-nghe-thuat"], en: ["Arts & Culture", "arts-and-culture"], description: ["Mỹ thuật, kiến trúc, thủ công, âm nhạc và những người làm nên chúng.", "Art, architecture, crafts, music and the people behind them."] },
  { key: "art", parent: "arts", position: 0, vi: ["Mỹ thuật", "my-thuat"], en: ["Art", "art"] },
  { key: "architecture", parent: "arts", position: 1, vi: ["Kiến trúc", "kien-truc"], en: ["Architecture", "architecture"] },
  { key: "craft", parent: "arts", position: 2, vi: ["Thủ công", "thu-cong"], en: ["Craft", "craft"] },
  { key: "culture", parent: "arts", position: 3, vi: ["Văn hóa", "van-hoa"], en: ["Culture", "culture"] },
  { key: "music", parent: "arts", position: 4, vi: ["Âm nhạc", "am-nhac"], en: ["Music", "music"] },
  { key: "people", parent: "arts", position: 5, vi: ["Con người", "con-nguoi"], en: ["People", "people"] },
  { key: "museums", parent: "arts", position: 6, vi: ["Bảo tàng", "bao-tang"], en: ["Museums", "museums"] },
  { key: "whatson", position: 6, vi: ["Sự kiện", "su-kien"], en: ["What's on", "whats-on"], description: ["Lễ hội, triển lãm và những điều đang diễn ra.", "Festivals, exhibitions and what's happening."] },
];

export const authors: { key: AuthorKey; name: string; slug: string; bio: [string, string] }[] = [
  { key: "an", name: "Nguyễn Văn An", slug: "nguyen-van-an", bio: ["Nhà báo du lịch sống ở Đà Nẵng, viết về miền Trung và những cung đường ven biển.", "Travel writer based in Đà Nẵng, covering the central coast and its roads."] },
  { key: "bich", name: "Trần Thị Bích", slug: "tran-thi-bich", bio: ["Cây bút ẩm thực ở Hà Nội. Tin rằng mỗi món ăn ngon đều có một người đứng sau.", "Hà Nội food writer who believes every good dish has a person behind it."] },
  { key: "chau", name: "Lê Minh Châu", slug: "le-minh-chau", bio: ["Nhà nghiên cứu văn hóa dân gian, sinh ra và lớn lên ở Huế.", "Folk culture researcher, born and raised in Huế."] },
  { key: "dung", name: "Phạm Quốc Dũng", slug: "pham-quoc-dung", bio: ["Nhiếp ảnh gia và người viết, dành phần lớn thời gian trên những con đèo phía Bắc.", "Photographer and writer who spends most of his time on the northern mountain passes."] },
  { key: "ha", name: "Võ Thanh Hà", slug: "vo-thanh-ha", bio: ["Lớn lên bên sông Hậu, viết về Sài Gòn và miền Tây sông nước.", "Grew up on the Hậu River; writes about Saigon and the Mekong Delta."] },
  { key: "khuoiHoa", name: "Nhóm Khuổi Hoa", slug: "nhom-khuoi-hoa", bio: ["Nhóm sinh viên lớp Thông tin đối ngoại K43, Học viện Báo chí và Tuyên truyền, thực hiện tạp chí văn hóa song ngữ Khuổi Hoa.", "International Communication students (Cohort 43) at the Academy of Journalism and Communication, making the bilingual cultural magazine Khuổi Hoa."] },
];

export const tags: { key: TagKey; vi: [string, string]; en: [string, string] }[] = [
  { key: "heritage", vi: ["Di sản", "di-san"], en: ["Heritage", "heritage"] },
  { key: "nature", vi: ["Thiên nhiên", "thien-nhien"], en: ["Nature", "nature"] },
  { key: "festivals", vi: ["Lễ tết", "le-tet"], en: ["Festivals", "festivals"] },
  { key: "crafts", vi: ["Làng nghề", "lang-nghe"], en: ["Craft villages", "craft-villages"] },
  { key: "riverLife", vi: ["Sông nước", "song-nuoc"], en: ["River life", "river-life"] },
];

/** Alt text and captions for each photo in scripts/seed-media (Vietnamese required). */
export const photos: Record<string, { vi: [string, string?]; en: [string, string?] }> = {
  "ha-long": { vi: ["Những đảo đá vôi dựng đứng trên mặt vịnh Hạ Long", "Đảo đá giữa vịnh Hạ Long"], en: ["Sheer limestone islands rising from Hạ Long Bay", "Limestone islands in Hạ Long Bay"] },
  "ha-long-kayaks": { vi: ["Thuyền kayak neo bên làng chài nổi dưới vách đá", "Bến kayak cạnh một làng chài nổi"], en: ["Kayaks moored at a floating village below a cliff", "A kayak landing beside a floating village"] },
  "mu-cang-chai": { vi: ["Ruộng bậc thang vàng óng phủ kín sườn đồi Mù Cang Chải", "Mùa lúa chín ở Mù Cang Chải"], en: ["Golden rice terraces covering the hills of Mù Cang Chải", "Harvest season in Mù Cang Chải"] },
  "trang-an": { vi: ["Những chiếc đò chở khách trên sông ở Tràng An", "Đò chờ khách ở bến Tràng An"], en: ["Rowing boats carrying visitors on the river at Tràng An", "Boats waiting at the Tràng An landing"] },
  "hanoi-old-quarter": { vi: ["Người bán phật thủ trên một con phố cổ Hà Nội", "Phật thủ, thứ quả bày mâm ngũ quả ngày Tết"], en: ["A vendor selling fingered citrons in Hà Nội's Old Quarter", "Fingered citrons, a fixture of Tết altars"] },
  "ma-pi-leng": { vi: ["Đèo Mã Pí Lèng uốn lượn trên vách núi đá", "Đèo Mã Pí Lèng"], en: ["The Mã Pí Lèng pass winding across the limestone mountains", "Mã Pí Lèng pass"] },
  "hoi-an-lanterns": { vi: ["Đèn lồng phố cổ Hội An về đêm", "Phố cổ Hội An lúc lên đèn"], en: ["Lanterns in Hội An's old town at night", "Hội An's old town as the lanterns come on"] },
  "hoi-an-bridge": { vi: ["Chùa Cầu bắc qua con lạch nhỏ ở Hội An", "Chùa Cầu, biểu tượng của phố cổ"], en: ["The Japanese Covered Bridge over a small creek in Hội An", "The Covered Bridge, symbol of the old town"] },
  "hue-meridian-gate": { vi: ["Lầu Ngũ Phụng trên Ngọ Môn trong sương sớm", "Ngọ Môn, cổng chính vào Hoàng thành Huế"], en: ["The Five Phoenix Pavilion on the Meridian Gate in morning mist", "The Meridian Gate, main entrance to Huế's Imperial City"] },
  "hue-thien-mu": { vi: ["Tháp Phước Duyên bảy tầng của chùa Thiên Mụ", "Chùa Thiên Mụ bên bờ sông Hương"], en: ["The seven-storey Phước Duyên tower of Thiên Mụ Pagoda", "Thiên Mụ Pagoda on the Perfume River"] },
  "phong-nha": { vi: ["Nhũ đá trong lòng một hang động ở Phong Nha – Kẻ Bàng", "Bên trong hang động Phong Nha – Kẻ Bàng"], en: ["Rock formations inside a cave in Phong Nha – Kẻ Bàng", "Inside a cave at Phong Nha – Kẻ Bàng"] },
  "my-son": { vi: ["Những tháp Chăm bằng gạch đỏ ở Thánh địa Mỹ Sơn", "Thánh địa Mỹ Sơn"], en: ["Red-brick Cham towers at Mỹ Sơn Sanctuary", "Mỹ Sơn Sanctuary"] },
  "hai-van": { vi: ["Mây phủ kín sườn đèo Hải Vân", "Đèo Hải Vân trong mây"], en: ["Cloud drifting across the slopes of the Hải Vân Pass", "Hải Vân Pass in the clouds"] },
  "cai-rang": { vi: ["Ghe hàng cập mạn trao đổi trái cây ở chợ nổi Cái Răng", "Chợ nổi Cái Răng buổi sớm"], en: ["Boats trading fruit side by side at Cái Răng floating market", "Cái Răng floating market in the early morning"] },
  "saigon-post-office": { vi: ["Mặt tiền Bưu điện Trung tâm Sài Gòn", "Bưu điện Trung tâm Sài Gòn"], en: ["The façade of Saigon Central Post Office", "Saigon Central Post Office"] },
  "tra-su": { vi: ["Rừng tràm Trà Sư xanh mướt bên mặt nước", "Rừng tràm Trà Sư"], en: ["The green cajuput forest of Trà Sư beside the water", "Trà Sư cajuput forest"] },
  "pho-bo": { vi: ["Bát phở bò nóng hổi bên đĩa chanh và ớt", "Một bát phở bò ở Hà Nội"], en: ["A steaming bowl of beef phở with lime and chilli", "A bowl of beef phở in Hà Nội"] },
  "banh-mi": { vi: ["Ổ bánh mì đậu hũ kẹp rau thơm và đồ chua", "Bánh mì đậu hũ, phiên bản chay"], en: ["A tofu bánh mì filled with herbs and pickles", "Tofu bánh mì, the vegetarian version"] },
  "giang-cafe": { vi: ["Ly cà phê trứng trên bàn gạch men ở một quán Hà Nội", "Cà phê trứng ở quán Giảng"], en: ["A glass of egg coffee on a tiled table in a Hà Nội café", "Egg coffee at Café Giảng"] },
  "bun-bo-hue": { vi: ["Tô bún bò Huế với thịt bò, giò và sợi bún to", "Bún bò Huế"], en: ["A bowl of bún bò Huế with beef, pork hock and thick noodles", "Bún bò Huế"] },
  "banh-chung": { vi: ["Chiếc bánh chưng vuông gói lá dong buộc lạt", "Bánh chưng ngày Tết"], en: ["A square bánh chưng wrapped in dong leaves and tied with bamboo strips", "Bánh chưng for Tết"] },
  "ao-dai": { vi: ["Ba cô gái mặc áo dài hồng trước cánh cửa gỗ", "Áo dài trong một buổi chụp ảnh"], en: ["Three young women in pink áo dài by a wooden door", "Áo dài at a photo shoot"] },
  "water-puppets": { vi: ["Màn kết của một buổi diễn rối nước Thăng Long", "Nhà hát Múa rối nước Thăng Long"], en: ["The final act of a Thăng Long water puppet show", "Thăng Long Water Puppet Theatre"] },
  "van-mieu-stelae": { vi: ["Những tấm bia tiến sĩ dưới mái nhà bia ở Văn Miếu", "Bia tiến sĩ ở Văn Miếu – Quốc Tử Giám"], en: ["Stelae of doctoral laureates under the stele house roof at the Temple of Literature", "Doctors' stelae at the Temple of Literature"] },
  "den-ong-sao": { vi: ["Trẻ em cầm đèn ông sao trong đêm Trung thu", "Rước đèn ông sao đêm Trung thu"], en: ["Children carrying star lanterns at the Mid-Autumn Festival", "Star lanterns on Mid-Autumn night"] },
  "dong-ho": { vi: ["Tranh Đông Hồ vẽ gà trống và gà mái", "Tranh Đông Hồ tại Bảo tàng Mỹ thuật Việt Nam"], en: ["A Đông Hồ print of a rooster and a hen", "A Đông Hồ print at the Vietnam National Museum of Fine Arts"] },
  // Luống Nọi: the Khuổi Hoa team's photos; captions from their draft.
  "luong-noi-sign": { vi: ["Biển đỏ “Khu dân cư nông thôn mới xóm Luống Nọi” dưới mái hiên", "Biển Khu dân cư nông thôn mới xóm Luống Nọi (nay thuộc xóm Cốc Chủ), xã Hà Quảng, tỉnh Cao Bằng"], en: ["A red sign reading “Luống Nọi Hamlet New Rural Residential Area” under an eave", "Signboard for the Luống Nọi Hamlet New Rural Residential Area (now part of Cốc Chủ hamlet), Hà Quảng commune, Cao Bằng province"] },
  "luong-noi-geopark-sign": { vi: ["Biển chỉ dẫn màu vàng có logo UNESCO ghi “Điểm số 22: Dệt thổ cẩm Luống Nọi”", "Biển chỉ dẫn Điểm số 22: Dệt thổ cẩm Luống Nọi trong Công viên địa chất toàn cầu UNESCO Non nước Cao Bằng"], en: ["A yellow UNESCO direction sign reading “Site No. 22: Luống Nọi Brocade Weaving”", "Directional sign for Site No. 22: Luống Nọi Brocade Weaving in the Non Nước Cao Bằng UNESCO Global Geopark"] },
  "luong-noi-village": { vi: ["Con đường nhỏ giữa những ngôi nhà, phía sau là núi đá vôi phủ cây xanh", "Một góc Luống Nọi với những ngôi nhà nép giữa núi đá vôi và cây xanh"], en: ["A narrow road between houses, with a green limestone mountain behind", "A corner of Luống Nọi with houses nestled amid limestone mountains and lush greenery"] },
  "luong-noi-drying-paddy": { vi: ["Người phụ nữ đội nón lá cào thóc phơi trên những tấm bạt đỏ", "Người phụ nữ cào thóc trên sân phơi, nhịp lao động giản dị quen thuộc dưới nắng làng"], en: ["A woman in a conical hat raking paddy spread on red tarps", "A woman raking paddy on the drying yard, a simple, familiar rhythm of labor under the village sun"] },
  "luong-noi-porch": { vi: ["Cụ bà ngồi trước hiên nhà ngói cạnh chiếc nón lá, nhìn qua tán lá xanh", "Một khoảnh khắc lặng yên trên hiên nhà ở Luống Nọi"], en: ["An elderly woman sitting by a conical hat on the porch of a tiled house, seen through leaves", "A quiet moment on a house porch in Luống Nọi"] },
  "luong-noi-cultural-house": { vi: ["Thóc phơi trên bạt trước nhà văn hóa xóm, sau lưng là núi đá", "Sân nhà văn hóa xóm được người dân dùng làm sân phơi nông sản mỗi mùa gặt"], en: ["Paddy drying on tarps in front of the village cultural house, below a limestone mountain", "The village cultural house’s courtyard, used by residents as a drying ground each harvest season"] },
  "luong-noi-loom": { vi: ["Người phụ nữ Tày ngồi dệt bên khung cửi gỗ, cạnh những búi sợi hồng, xanh, vàng", "Người phụ nữ bên khung cửi gỗ truyền thống ở Luống Nọi"], en: ["A Tày woman weaving at a wooden loom beside skeins of pink, green and yellow yarn", "A woman at a traditional wooden loom in Luống Nọi"] },
};

export type SeedArticle = {
  category: CategoryKey;
  hero: string | null;
  authors: AuthorKey[];
  tags: TagKey[];
  publishedAt: string;
  /** Ticks "Featured" (reading-pages R15): featured_at = publishedAt. */
  featured?: boolean;
  /** Earlier English slug that must redirect (TEST FIXTURE: hoi-an-at-night). */
  oldEnSlug?: string;
  vi: Text;
  en?: Text;
};

export const articles: SeedArticle[] = [
  // ---------------------------------------------------------------- Travel: North
  {
    category: "north", hero: "ha-long", authors: ["dung"], tags: ["heritage", "nature"], publishedAt: "2026-11-26T07:00:00Z", featured: true,
    vi: {
      title: "Hạ Long: chèo thuyền giữa rừng đá", slug: "ha-long-cheo-thuyen-giua-rung-da",
      excerpt: "Rời tàu lớn, xuống một chiếc kayak, và vịnh Hạ Long bỗng hiện ra theo cách hoàn toàn khác.",
      body: [
        "Người ta thường ngắm vịnh Hạ Long từ boong một con tàu, nơi những đảo đá vôi trôi qua như một cuộn tranh thủy mặc. Nhưng chỉ khi ngồi xuống chiếc kayak, mắt ngang tầm mặt nước, bạn mới thấy những vách đá cao đến mức nào và mặt vịnh tĩnh lặng ra sao.",
        "Theo truyền thuyết, Hạ Long là nơi rồng mẹ hạ xuống, nhả ngọc tạo thành những hòn đảo để ngăn giặc từ biển. Các nhà địa chất kể một câu chuyện dài hơn: hàng triệu năm mưa gió và nước biển đã gặm mòn một cao nguyên đá vôi, chỉ để lại khoảng 1.600 đảo và đảo nhỏ. Năm 1994, vịnh được UNESCO công nhận là Di sản Thiên nhiên Thế giới.",
        { h2: "Những làng chài trên mặt nước" },
        "Trong các vụng kín gió, người dân từng sống cả đời trên nhà bè, nuôi cá và đánh bắt quanh đảo. Nhiều gia đình nay đã lên bờ, nhưng vài bến kayak vẫn nằm ngay cạnh những ngôi nhà nổi còn lại.",
        { image: "ha-long-kayaks" },
        "Hãy đi vào sáng sớm, khi tàu du lịch chưa ra khơi. Lúc ấy chỉ còn tiếng mái chèo, tiếng chim trên vách đá, và đôi khi là tiếng một chiếc thuyền máy xa xa của ai đó đi thả lưới.",
      ],
    },
    en: {
      title: "Hạ Long Bay: paddling through a forest of stone", slug: "ha-long-bay-paddling-through-stone",
      excerpt: "Leave the big boat, climb into a kayak, and Hạ Long Bay becomes a different place.",
      body: [
        "Most visitors see Hạ Long Bay from the deck of a cruise boat, the limestone islands sliding past like a scroll painting. Only from a kayak, eyes level with the water, do you notice how tall the cliffs are and how still the bay can be.",
        "Legend says Hạ Long is where a mother dragon descended, spitting out jewels that became islands to keep invaders from the sea. Geologists tell a longer story: millions of years of rain, wind and sea wore down a limestone plateau and left some 1,600 islands and islets behind. UNESCO listed the bay as a World Heritage Site in 1994.",
        { h2: "Villages on the water" },
        "In sheltered coves, families once lived their whole lives on floating houses, farming fish and fishing around the islands. Many have since moved ashore, but some kayak landings still sit right beside the floating homes that remain.",
        { image: "ha-long-kayaks" },
        "Go early, before the cruise boats leave port. Then all you hear is your paddle, birds on the cliffs and, now and then, a distant motor as someone goes out to set their nets.",
      ],
    },
  },
  {
    category: "north", hero: "mu-cang-chai", authors: ["dung"], tags: ["nature"], publishedAt: "2026-11-12T07:00:00Z", featured: true,
    vi: {
      title: "Mù Cang Chải, mùa vàng trên sườn núi", slug: "mu-cang-chai-mua-vang-tren-suon-nui",
      excerpt: "Những thửa ruộng bậc thang do người Hmông tạc vào núi qua nhiều thế hệ.",
      body: [
        "Cuối tháng Chín, những sườn núi quanh Mù Cang Chải chuyển từ xanh sang vàng. Hàng trăm bậc ruộng nối nhau từ chân thung lũng lên tận lưng chừng mây, mỗi bậc chỉ rộng vài sải tay.",
        "Không có máy móc nào làm nên cảnh ấy. Người Hmông đã đào đất, đắp bờ, dẫn nước từ khe suối về từng thửa ruộng qua nhiều thế hệ, theo đúng đường đồng mức của quả núi.",
        { h2: "Hai mùa đẹp nhất" },
        "Nhiều người chỉ biết mùa lúa chín, nhưng mùa nước đổ vào khoảng tháng Năm, tháng Sáu cũng đẹp không kém: các thửa ruộng vừa được đổ nước, phản chiếu bầu trời như những mảnh gương xếp tầng.",
        { quote: "Ruộng đẹp là ruộng có người làm. Không có ai cấy thì núi chỉ là núi." },
        "Nếu đến, hãy đi chậm và hỏi trước khi bước xuống bờ ruộng. Với khách đó là phong cảnh, nhưng với chủ ruộng, đó là cả một năm lao động.",
      ],
    },
    en: {
      title: "Mù Cang Chải in the golden season", slug: "mu-cang-chai-golden-season",
      excerpt: "Rice terraces carved into the mountains by generations of Hmong farmers.",
      body: [
        "In late September, the slopes around Mù Cang Chải turn from green to gold. Hundreds of terraces climb from the valley floor almost to the clouds, each step only a few arm-spans wide.",
        "No machine made this landscape. Generation after generation, Hmong farmers dug the soil, built the banks and channelled water from mountain streams to each field, following the contours of the hill.",
        { h2: "The two best seasons" },
        "Many people know only the harvest, but the flooding season in May and June is just as striking: freshly watered terraces reflect the sky like stacked shards of mirror.",
        { quote: "A field is beautiful because someone farms it. With nobody planting, a mountain is just a mountain." },
        "If you go, travel slowly and ask before stepping onto a terrace wall. To a visitor it is scenery; to the family that farms it, it is a year's work.",
      ],
    },
  },
  {
    category: "north", hero: "trang-an", authors: ["an"], tags: ["heritage", "nature"], publishedAt: "2026-10-30T07:00:00Z",
    vi: {
      title: "Tràng An, nơi con đò đi xuyên lòng núi", slug: "trang-an-noi-con-do-di-xuyen-long-nui",
      excerpt: "Ba tiếng ngồi đò qua những hang nước, đền cổ và thung lũng lúa.",
      body: [
        "Ở Tràng An, người chèo đò thường là phụ nữ trong vùng. Họ chèo bằng tay, có khi bằng cả chân, đưa khách qua những dòng nước trong vắt rồi cúi rạp người khi đò luồn vào các hang tối thấp sát mặt nước.",
        "Năm 2014, Quần thể danh thắng Tràng An trở thành di sản thế giới hỗn hợp đầu tiên của Việt Nam, được công nhận cả về văn hóa lẫn thiên nhiên. Gần đó là Hoa Lư, kinh đô của các triều Đinh và Tiền Lê vào thế kỷ thứ mười.",
        { h2: "Đi chậm để nghe" },
        "Hành trình đò thường kéo dài hai đến ba tiếng. Đừng vội: những lúc dừng ở các đền nhỏ ven nước, hãy hỏi người chèo đò về tên từng hang, nhiều cái tên gắn với một câu chuyện riêng.",
      ],
    },
    en: {
      title: "Tràng An, where boats pass through the mountains", slug: "trang-an-boats-through-the-mountains",
      excerpt: "Three hours by rowing boat through water caves, old temples and rice valleys.",
      body: [
        "At Tràng An, the rowers are mostly local women. They row with their hands, sometimes with their feet, taking visitors across clear water and ducking low as the boat slips into dark caves barely above the surface.",
        "In 2014 the Tràng An Landscape Complex became Vietnam's first mixed World Heritage Site, recognised for both its culture and its nature. Nearby lies Hoa Lư, capital of the Đinh and Early Lê dynasties in the tenth century.",
        { h2: "Go slowly and listen" },
        "A boat trip usually takes two to three hours. Don't rush it: when you stop at the small temples along the water, ask your rower the names of the caves. Many come with a story of their own.",
      ],
    },
  },
  {
    category: "north", hero: "hanoi-old-quarter", authors: ["bich"], tags: ["heritage"], publishedAt: "2026-10-18T07:00:00Z",
    vi: {
      title: "Phố cổ Hà Nội, mỗi con phố một nghề", slug: "pho-co-ha-noi-moi-con-pho-mot-nghe",
      excerpt: "Hàng Bạc, Hàng Mã, Hàng Đường: tên phố vẫn kể lại những nghề từng làm nên Hà Nội.",
      body: [
        "Người Hà Nội hay nói “ba mươi sáu phố phường”, dù con số thật chẳng ai đếm. Nhiều con phố trong khu phố cổ mang tên một món hàng: Hàng Bạc của thợ kim hoàn, Hàng Mã bán đồ vàng mã, Hàng Đường từng bán mứt và đường.",
        "Nhà ở đây là “nhà ống”: mặt tiền hẹp, chạy sâu vào trong, tầng dưới bán hàng, tầng trên để ở. Một ngôi nhà có thể có giếng trời, bếp và cả bàn thờ tổ tiên nằm nối nhau theo chiều dài.",
        { h2: "Theo mùa mà bán" },
        "Phố cổ đổi màu theo lịch âm. Trước Tết, Hàng Mã đỏ rực đèn lồng và câu đối; gánh hàng rong bày phật thủ, thứ quả có hình bàn tay để đặt lên mâm ngũ quả. Đến Trung thu, phố lại đầy đèn ông sao và đồ chơi trẻ con.",
        "Cách tốt nhất để đi phố cổ vẫn là đi bộ, vào buổi sáng, khi các quán bún, phở và xôi đã mở từ lúc trời còn tối.",
      ],
    },
    en: {
      title: "Hà Nội's Old Quarter, one street for every trade", slug: "hanoi-old-quarter-one-street-every-trade",
      excerpt: "Silver Street, Paper Street, Sugar Street: the names still tell of the trades that built Hà Nội.",
      body: [
        "Hanoians speak of the “thirty-six streets”, though nobody has counted them for a long time. Many streets in the Old Quarter are named after a product: Hàng Bạc for the silversmiths, Hàng Mã for paper offerings, Hàng Đường where sugar and candied fruit were once sold.",
        "The houses are “tube houses”: a narrow shopfront running deep into the block, with the shop downstairs and the family upstairs. One house may string together a light well, a kitchen and an ancestral altar along its length.",
        { h2: "Selling by the season" },
        "The quarter changes colour with the lunar calendar. Before Tết, Hàng Mã glows with red lanterns and couplets, and street vendors sell fingered citrons, hand-shaped fruit for the family altar. At the Mid-Autumn Festival the street fills with star lanterns and toys.",
        "The best way to see the Old Quarter is still on foot, in the morning, when the noodle and sticky-rice stalls have been open since before dawn.",
      ],
    },
  },
  {
    category: "north", hero: "ma-pi-leng", authors: ["dung"], tags: ["nature"], publishedAt: "2026-10-06T07:00:00Z",
    vi: {
      title: "Mã Pí Lèng, con đèo trên cao nguyên đá", slug: "ma-pi-leng-con-deo-tren-cao-nguyen-da",
      excerpt: "Giữa Đồng Văn và Mèo Vạc, con đường vắt ngang vách núi, dưới chân là sông Nho Quế.",
      body: [
        "Đèo Mã Pí Lèng nối thị trấn Đồng Văn với Mèo Vạc, chạy men theo những vách đá vôi xám. Từ trên đèo nhìn xuống, sông Nho Quế chỉ còn là một sợi chỉ xanh ngọc luồn qua hẻm vực.",
        "Con đường được mở bằng sức người, phần lớn bằng tay, trên một địa hình mà đất trồng ngô phải nhặt từng hốc giữa đá. Cao nguyên đá Đồng Văn được công nhận là Công viên địa chất toàn cầu UNESCO năm 2010.",
        { h2: "Lời khuyên cho người đi đèo" },
        "Đi vào buổi sáng, khi sương đã tan nhưng nắng chưa gắt. Đường hẹp và nhiều khúc cua gấp: nếu không quen lái xe đèo, hãy thuê người địa phương chở, vừa an toàn vừa có người kể chuyện suốt dọc đường.",
      ],
    },
    en: {
      title: "Mã Pí Lèng, the pass across the stone plateau", slug: "ma-pi-leng-pass-stone-plateau",
      excerpt: "Between Đồng Văn and Mèo Vạc, the road clings to the cliffs above the Nho Quế River.",
      body: [
        "The Mã Pí Lèng pass links the town of Đồng Văn with Mèo Vạc, hugging grey limestone cliffs. From the top, the Nho Quế River is a jade-green thread winding through the gorge far below.",
        "The road was cut largely by hand, across land where farmers plant maize in pockets of soil between the rocks. The Đồng Văn Karst Plateau was named a UNESCO Global Geopark in 2010.",
        { h2: "Advice for the road" },
        "Go in the morning, once the mist has lifted but before the sun is harsh. The road is narrow, with tight bends: if you aren't used to mountain driving, hire a local rider. It's safer, and you get a storyteller for the whole ride.",
      ],
    },
  },

  // ---------------------------------------------------------------- Travel: Central
  {
    // TEST FIXTURE: published in both languages; English slug changed from hoi-an-at-night.
    category: "central", hero: "hoi-an-lanterns", authors: ["an"], tags: ["heritage"], publishedAt: "2026-11-28T07:00:00Z", featured: true, oldEnSlug: "hoi-an-at-night",
    vi: {
      title: "Hội An về đêm", slug: "hoi-an-ve-dem",
      excerpt: "Khi hoàng hôn buông, phố cổ lung linh ánh đèn lồng và con sông Hoài sáng lên những ngọn đèn hoa đăng.",
      body: [
        "Khi hoàng hôn buông xuống, phố cổ Hội An bừng sáng. Hàng trăm chiếc đèn lồng lụa treo dọc mái hiên những ngôi nhà gỗ, và trên sông Hoài, trẻ con bán những ngọn đèn hoa đăng để khách thả xuống nước cầu may.",
        "Từ thế kỷ mười lăm đến thế kỷ mười chín, Hội An là thương cảng sầm uất, nơi thuyền buôn Nhật Bản, Trung Hoa và châu Âu cập bến. Dấu tích ấy còn trong những hội quán, nhà cổ và chiếc cầu nhỏ mà người dân gọi là Chùa Cầu.",
        { image: "hoi-an-bridge" },
        { h2: "Đêm rằm ở phố cổ" },
        "Vào những đêm rằm, nhiều cửa hàng trong phố cổ tắt bớt đèn điện, chỉ để lại ánh đèn lồng. Phố chậm hẳn lại; tiếng bài chòi vọng ra từ một góc chợ.",
        "Phố cổ Hội An được UNESCO công nhận là Di sản Văn hóa Thế giới năm 1999.",
      ],
    },
    en: {
      title: "Hội An by night", slug: "hoi-an-by-night",
      excerpt: "At dusk the old town glows under its lanterns, and paper candles float down the Hoài River.",
      body: [
        "As dusk falls, Hội An's old town lights up. Hundreds of silk lanterns hang from the eaves of wooden houses, and on the Hoài River children sell paper candle boats for visitors to float on the water for luck.",
        "From the fifteenth to the nineteenth century, Hội An was a busy trading port where Japanese, Chinese and European merchant ships called. That past survives in its assembly halls, old houses and the little bridge locals call Chùa Cầu, the Covered Bridge.",
        { image: "hoi-an-bridge" },
        { h2: "Full-moon nights" },
        "On full-moon nights many shops in the old town dim their electric lights and leave only the lanterns. The town slows down; the calls of a bài chòi folk game drift over from a corner of the market.",
        "Hội An Ancient Town was inscribed as a UNESCO World Heritage Site in 1999.",
      ],
    },
  },
  {
    category: "central", hero: "hue-meridian-gate", authors: ["chau"], tags: ["heritage"], publishedAt: "2026-11-20T07:00:00Z", featured: true,
    vi: {
      title: "Huế, một buổi sáng trong Hoàng thành", slug: "hue-mot-buoi-sang-trong-hoang-thanh",
      excerpt: "Đi qua Ngọ Môn khi sương còn trên mặt hồ, rồi theo sông Hương lên chùa Thiên Mụ.",
      body: [
        "Từ năm 1802 đến 1945, Huế là kinh đô của triều Nguyễn, triều đại phong kiến cuối cùng của Việt Nam. Hoàng thành nằm trong Kinh thành, và Ngọ Môn là cổng chính, nơi xưa kia vua ngự trên lầu Ngũ Phụng để dự các nghi lễ lớn.",
        "Buổi sáng sớm là lúc đẹp nhất. Sương còn phủ trên hồ sen, tiếng chim trong những tán cây cổ thụ, và lối đi lát gạch vắng người. Nhiều công trình đã mất trong chiến tranh; một số đang được phục dựng từng chút một.",
        { h2: "Lên chùa Thiên Mụ" },
        "Từ Kinh thành, đi ngược sông Hương chừng vài cây số là đến chùa Thiên Mụ, với ngọn tháp Phước Duyên bảy tầng nhìn xuống dòng sông.",
        { image: "hue-thien-mu" },
        "Quần thể di tích Cố đô Huế là di sản thế giới đầu tiên của Việt Nam, được UNESCO công nhận năm 1993.",
      ],
    },
    en: {
      title: "Huế: a morning in the Imperial City", slug: "hue-morning-in-the-imperial-city",
      excerpt: "Through the Meridian Gate while mist still lies on the ponds, then up the Perfume River to Thiên Mụ Pagoda.",
      body: [
        "From 1802 to 1945, Huế was the capital of the Nguyễn dynasty, Vietnam's last ruling house. The Imperial City lies within the citadel, and the Meridian Gate is its main entrance, where the emperor once sat in the Five Phoenix Pavilion to attend great ceremonies.",
        "Early morning is the best time. Mist hangs over the lotus ponds, birds call from the old trees and the brick paths are empty. Many buildings were lost in the war; some are being rebuilt, piece by piece.",
        { h2: "Up to Thiên Mụ Pagoda" },
        "A few kilometres upstream from the citadel stands Thiên Mụ Pagoda, its seven-storey Phước Duyên tower looking down on the river.",
        { image: "hue-thien-mu" },
        "The Complex of Huế Monuments was Vietnam's first World Heritage Site, inscribed by UNESCO in 1993.",
      ],
    },
  },
  {
    category: "central", hero: "phong-nha", authors: ["an"], tags: ["heritage", "nature"], publishedAt: "2026-11-08T07:00:00Z",
    vi: {
      title: "Phong Nha – Kẻ Bàng, vương quốc hang động", slug: "phong-nha-ke-bang-vuong-quoc-hang-dong",
      excerpt: "Từ hang Phong Nha đi thuyền đến Sơn Đoòng chỉ dành cho số ít, núi đá vôi này còn nhiều điều chưa kể hết.",
      body: [
        "Vườn quốc gia Phong Nha – Kẻ Bàng là một trong những vùng núi đá vôi lớn và cổ nhất châu Á. Năm 2003, nơi đây được UNESCO công nhận là Di sản Thiên nhiên Thế giới.",
        "Cách dễ nhất để bắt đầu là đi thuyền trên sông Son vào hang Phong Nha, nơi dòng nước chảy ngầm trong lòng núi. Động Thiên Đường gần đó có lối đi bằng gỗ dài, dẫn qua những khối nhũ đá khổng lồ.",
        { h2: "Sơn Đoòng và những hang chưa có tên" },
        "Hang Sơn Đoòng được một người dân địa phương tìm thấy cửa hang từ đầu những năm 1990, và các nhà thám hiểm hang động Anh khảo sát năm 2009. Đến nay đây vẫn được xem là hang động tự nhiên lớn nhất thế giới. Mỗi năm chỉ một số ít đoàn được vào, theo những chuyến thám hiểm nhiều ngày.",
        "Ngay cả khi không vào Sơn Đoòng, chỉ một ngày ở Phong Nha cũng đủ để thấy mình nhỏ bé đến thế nào.",
      ],
    },
    en: {
      title: "Phong Nha – Kẻ Bàng, a kingdom of caves", slug: "phong-nha-ke-bang-kingdom-of-caves",
      excerpt: "From the boat ride into Phong Nha Cave to Sơn Đoòng, open to only a few, these mountains still keep their secrets.",
      body: [
        "Phong Nha – Kẻ Bàng National Park is one of the largest and oldest limestone regions in Asia. UNESCO listed it as a World Heritage Site in 2003.",
        "The easiest start is a boat trip along the Son River into Phong Nha Cave, where the river runs underground through the mountain. Nearby Paradise Cave has a long wooden walkway past enormous stalagmites.",
        { h2: "Sơn Đoòng and the caves without names" },
        "The entrance to Sơn Đoòng was found by a local man in the early 1990s, and British cavers surveyed it in 2009. It is still considered the largest natural cave in the world. Only a few groups go in each year, on expeditions lasting several days.",
        "Even without Sơn Đoòng, a single day in Phong Nha is enough to make you feel very small.",
      ],
    },
  },
  {
    category: "central", hero: "my-son", authors: ["chau"], tags: ["heritage"], publishedAt: "2026-10-24T07:00:00Z",
    vi: {
      title: "Mỹ Sơn, thánh địa của vương quốc Chăm Pa", slug: "my-son-thanh-dia-cua-vuong-quoc-cham-pa",
      excerpt: "Những ngôi tháp gạch đỏ trong thung lũng, nơi người Chăm thờ thần Shiva suốt gần mười thế kỷ.",
      body: [
        "Trong một thung lũng có núi bao quanh, người Chăm đã xây dựng các đền tháp thờ thần Shiva từ khoảng thế kỷ thứ tư đến thế kỷ thứ mười ba. Mỹ Sơn là trung tâm tôn giáo của vương quốc Chăm Pa.",
        "Điều khiến các nhà nghiên cứu băn khoăn đến nay là kỹ thuật xây gạch: những viên gạch khít vào nhau gần như không thấy mạch vữa, và các hoa văn được chạm thẳng lên tường gạch sau khi xây.",
        { h2: "Những gì còn lại" },
        "Chiến tranh đã phá hủy nhiều tháp. Ở một số khu, khách vẫn thấy hố bom bên cạnh những bức tường đổ. Thánh địa Mỹ Sơn được UNESCO công nhận là Di sản Văn hóa Thế giới năm 1999, cùng năm với Hội An.",
        "Hãy đến vào sáng sớm, trước khi nắng lên và khách đoàn tới. Ánh nắng thấp làm màu gạch đỏ ấm lên như còn hơi lửa lò nung.",
      ],
    },
    en: {
      title: "Mỹ Sơn, sanctuary of the Champa kingdom", slug: "my-son-sanctuary-of-champa",
      excerpt: "Red-brick towers in a valley where the Cham worshipped Shiva for nearly a thousand years.",
      body: [
        "In a valley ringed by mountains, the Cham built temples to the god Shiva from around the fourth to the thirteenth century. Mỹ Sơn was the religious heart of the Champa kingdom.",
        "Researchers still debate how the towers were built: the bricks fit together with almost no visible mortar, and the decoration was carved directly into the brick walls after they were laid.",
        { h2: "What remains" },
        "War destroyed many towers, and in some groups bomb craters still lie beside collapsed walls. Mỹ Sơn Sanctuary was inscribed as a UNESCO World Heritage Site in 1999, the same year as Hội An.",
        "Arrive early, before the heat and the tour groups. Low sunlight warms the red brick as if it were still fresh from the kiln.",
      ],
    },
  },
  {
    category: "central", hero: "hai-van", authors: ["an"], tags: ["nature"], publishedAt: "2026-10-12T07:00:00Z",
    vi: {
      title: "Đèo Hải Vân, nơi mây chạm biển", slug: "deo-hai-van-noi-may-cham-bien",
      excerpt: "Con đèo nối Lăng Cô với Đà Nẵng, xưa là ranh giới, nay là cung đường đẹp nhất miền Trung.",
      body: [
        "Hải Vân nghĩa là “mây biển”. Đứng trên đỉnh đèo, có hôm bạn thấy mây trôi ngang dưới chân, phía bên này là vịnh Đà Nẵng, phía bên kia là đầm Lăng Cô.",
        "Trên đỉnh đèo còn cửa ải Hải Vân Quan, với tấm biển “Thiên hạ đệ nhất hùng quan”, nghĩa là cửa ải hùng vĩ nhất thiên hạ. Từ khi hầm Hải Vân thông xe năm 2005, xe tải và xe khách đi hầm, để con đèo lại cho người đi xe máy và những ai muốn chậm lại.",
        { h2: "Đi đèo thế nào" },
        "Trời có thể đổi rất nhanh: dưới chân đèo nắng, lên đỉnh đã thấy mưa phùn và sương. Mang theo áo mưa, đi chậm ở các khúc cua, và dừng ở những quán nước ven đường để nhìn biển.",
      ],
    },
    en: {
      title: "Hải Vân Pass, where clouds meet the sea", slug: "hai-van-pass-clouds-meet-the-sea",
      excerpt: "The pass between Lăng Cô and Đà Nẵng, once a frontier, now the finest road on the central coast.",
      body: [
        "Hải Vân means “ocean clouds”. Standing at the top, some days you watch clouds drift past below you, with Đà Nẵng Bay on one side and the Lăng Cô lagoon on the other.",
        "At the summit stands the old Hải Vân Gate, inscribed “the most majestic pass under heaven”. Since the Hải Vân Tunnel opened in 2005, trucks and buses go underneath, leaving the pass to motorbikes and anyone who wants to slow down.",
        { h2: "How to ride it" },
        "The weather turns quickly: sunshine at the bottom can mean drizzle and fog at the top. Bring a raincoat, take the bends slowly and stop at the roadside drink stalls to look at the sea.",
      ],
    },
  },

  // ---------------------------------------------------------------- Travel: South
  {
    category: "south", hero: "cai-rang", authors: ["ha"], tags: ["riverLife"], publishedAt: "2026-11-22T07:00:00Z", featured: true,
    vi: {
      title: "Chợ nổi Cái Răng lúc trời chưa sáng", slug: "cho-noi-cai-rang-luc-troi-chua-sang",
      excerpt: "Trên sông Cần Thơ, ghe hàng treo trái cây lên cây bẹo để rao bán, và bữa sáng được chèo tới tận nơi.",
      body: [
        "Chợ nổi Cái Răng họp từ lúc trời còn tối. Ghe lớn chở dưa hấu, khóm, bí đỏ từ các vùng ven sông đổ về, neo thành từng hàng giữa dòng để bán sỉ cho thương lái.",
        "Không ai rao bằng miệng. Mỗi ghe dựng một cây sào cao gọi là cây bẹo, treo lên đó thứ mình bán: một trái bí, một chùm chôm chôm, một nải chuối. Nhìn cây bẹo là biết ghe bán gì.",
        { h2: "Bữa sáng trên sông" },
        "Giữa các ghe hàng là những chiếc xuồng nhỏ bán cà phê, hủ tiếu, bánh mì. Bạn chỉ cần vẫy tay, xuồng sẽ cập mạn và tô hủ tiếu nóng được chuyền sang.",
        "Chợ thưa dần khi nắng lên. Muốn thấy chợ đông nhất, hãy thuê đò từ bến Ninh Kiều trước năm giờ sáng.",
      ],
    },
    en: {
      title: "Cái Răng floating market before dawn", slug: "cai-rang-floating-market-before-dawn",
      excerpt: "Boats hang their produce from tall poles to advertise, and breakfast is rowed right to you.",
      body: [
        "Cái Răng floating market starts while it is still dark. Big boats loaded with watermelons, pineapples and pumpkins from the river villages anchor in rows mid-stream to sell to wholesalers.",
        "Nobody shouts. Each boat raises a tall pole called a cây bẹo and hangs on it whatever it sells: a pumpkin, a bunch of rambutans, a hand of bananas. One look at the pole tells you what's on board.",
        { h2: "Breakfast on the river" },
        "Between the cargo boats, small sampans sell coffee, noodle soup and bánh mì. Wave, and one will pull alongside to pass over a steaming bowl of hủ tiếu.",
        "The market thins out as the sun climbs. To see it at its busiest, hire a boat from Ninh Kiều pier before five in the morning.",
      ],
    },
  },
  {
    category: "south", hero: "saigon-post-office", authors: ["ha"], tags: ["heritage"], publishedAt: "2026-10-28T07:00:00Z",
    vi: {
      title: "Bưu điện Sài Gòn, nơi người ta vẫn gửi thư tay", slug: "buu-dien-sai-gon-noi-nguoi-ta-van-gui-thu-tay",
      excerpt: "Hơn một thế kỷ sau ngày khánh thành, tòa nhà vẫn làm đúng việc nó được xây để làm.",
      body: [
        "Bưu điện Trung tâm Sài Gòn được người Pháp xây dựng vào cuối thế kỷ mười chín, ngay cạnh Nhà thờ Đức Bà. Bên trong là một sảnh lớn có mái vòm, hai bên tường treo những tấm bản đồ cổ vẽ tay.",
        "Điều đáng quý là nơi đây vẫn là một bưu điện thật. Người ta vẫn đến mua tem, gửi bưu kiện, và nhiều du khách ngồi ở những chiếc bàn gỗ dài để viết bưu thiếp gửi về nhà.",
        { h2: "Một buổi chiều ở trung tâm" },
        "Đi bộ từ bưu điện qua đường sách Nguyễn Văn Bình, rồi ngồi một ly cà phê sữa đá trên vỉa hè. Sài Gòn vội vàng, nhưng góc phố này vẫn giữ được nhịp chậm của nó.",
      ],
    },
    en: {
      title: "Saigon Central Post Office, where people still send letters", slug: "saigon-central-post-office",
      excerpt: "More than a century after it opened, the building still does what it was built for.",
      body: [
        "Saigon Central Post Office was built by the French at the end of the nineteenth century, next to Notre-Dame Cathedral. Inside is a great vaulted hall, its walls hung with old hand-drawn maps.",
        "What makes it special is that it is still a working post office. People come to buy stamps and send parcels, and visitors sit at the long wooden tables writing postcards home.",
        { h2: "An afternoon downtown" },
        "Walk from the post office along Nguyễn Văn Bình book street, then sit on the pavement with an iced milk coffee. Saigon is always in a hurry, but this corner keeps its own slower pace.",
      ],
    },
  },
  {
    category: "south", hero: "tra-su", authors: ["ha"], tags: ["nature", "riverLife"], publishedAt: "2026-09-30T07:00:00Z",
    vi: {
      title: "Rừng tràm Trà Sư mùa nước nổi", slug: "rung-tram-tra-su-mua-nuoc-noi",
      excerpt: "Khi lũ về, rừng tràm ngập nước và mặt kênh phủ kín một lớp bèo xanh.",
      body: [
        "Vào mùa nước nổi, khoảng từ tháng Chín đến tháng Mười Một, nước từ thượng nguồn sông Mê Kông tràn về đồng bằng. Rừng tràm Trà Sư ngập sâu, và những con kênh nhỏ phủ một lớp bèo tấm xanh mướt như tấm thảm.",
        "Khách đi xuồng máy vào sâu, rồi chuyển sang xuồng chèo tay để len giữa những gốc tràm. Trên cao là cò, diệc và nhiều loài chim nước làm tổ.",
        { h2: "Mùa của người miền Tây" },
        "Với người dân trong vùng, mùa nước nổi không phải thiên tai mà là mùa của cá linh, bông điên điển và phù sa. Nước rút đi để lại lớp đất màu mỡ cho vụ lúa sau.",
      ],
    },
    en: {
      title: "Trà Sư cajuput forest in the flood season", slug: "tra-su-cajuput-forest-flood-season",
      excerpt: "When the floods arrive, the forest stands in water and the canals turn green with duckweed.",
      body: [
        "In the flood season, roughly September to November, water from the upper Mekong spills across the delta. The Trà Sư cajuput forest stands deep in water, and its narrow canals are carpeted with bright green duckweed.",
        "Visitors go in by motorboat, then switch to rowing sampans to slip between the trees. Storks, herons and other waterbirds nest overhead.",
        { h2: "A season the delta waits for" },
        "For people in the delta, the flood is not a disaster but the season of linh fish, sesbania flowers and silt. When the water recedes, it leaves rich soil for the next rice crop.",
      ],
    },
  },

  // ---------------------------------------------------------------- Food
  {
    // TEST FIXTURE: published in Vietnamese; the English translation is still a draft.
    category: "vietnamese", hero: "pho-bo", authors: ["bich", "an"], tags: [], publishedAt: "2026-11-24T07:00:00Z",
    vi: {
      title: "Phở bò Nam Định", slug: "pho-bo-nam-dinh",
      excerpt: "Nhiều nhà nghiên cứu cho rằng phở bắt đầu từ vùng quê Nam Định, trước khi theo người làng lên Hà Nội.",
      body: [
        "Nói đến phở, người ta nghĩ đến Hà Nội. Nhưng nhiều người làm phở lâu năm sẽ kể rằng tổ nghề của họ ở các làng quê Nam Định, như làng Vân Cù, nơi nhiều gia đình đã gánh phở đi bán khắp nơi từ đầu thế kỷ hai mươi.",
        "Phở Nam Định có nước dùng đậm hơn, ngọt từ xương bò hầm lâu, thơm gừng và hành nướng, thêm chút quế, hồi, thảo quả. Bánh phở mềm, thịt bò thái mỏng chần vừa tới.",
        { h2: "Ăn phở như người Nam Định" },
        "Ít ai cho tương đen hay tương ớt vào bát. Chỉ một chút chanh, vài lát ớt tươi và một thìa nước mắm, đủ để nếm vị nước dùng như người nấu muốn.",
      ],
    },
    en: {
      title: "Nam Định beef phở", slug: "nam-dinh-beef-pho", status: "draft",
      excerpt: "Many researchers trace phở to the villages of Nam Định.",
      body: ["Draft translation: to be finished."],
    },
  },
  {
    category: "streetFood", hero: "banh-mi", authors: ["ha"], tags: [], publishedAt: "2026-11-16T07:00:00Z",
    vi: {
      title: "Bánh mì Sài Gòn, ổ bánh của mọi nhà", slug: "banh-mi-sai-gon-o-banh-cua-moi-nha",
      excerpt: "Từ ổ bánh mì Pháp, người Sài Gòn làm ra một món của riêng mình.",
      body: [
        "Bánh mì theo chân người Pháp đến Việt Nam, nhưng ổ bánh mì Sài Gòn đã đi một con đường khác: vỏ mỏng và giòn hơn, ruột nhẹ hơn, đủ nhỏ để cầm một tay mà ăn trên xe máy.",
        "Nhân bánh là cả một sự pha trộn: pa-tê, chả lụa, thịt nguội, đồ chua cà rốt củ cải, dưa leo, ngò và vài lát ớt. Mỗi tiệm có công thức riêng, và người Sài Gòn nào cũng có một tiệm “ruột”.",
        { h2: "Bánh mì chay" },
        "Ở các tiệm gần chùa, bánh mì chay kẹp đậu hũ chiên, nấm và rau thơm, rưới nước tương. Ngày rằm, mùng một, hàng người xếp hàng mua bánh mì chay dài không kém tiệm bánh mì thịt nổi tiếng nhất.",
      ],
    },
    en: {
      title: "Saigon bánh mì, everybody's sandwich", slug: "saigon-banh-mi-everybodys-sandwich",
      excerpt: "Saigon took the French baguette and made something entirely its own.",
      body: [
        "Bread arrived in Vietnam with the French, but the Saigon bánh mì went its own way: a thinner, crisper crust, a lighter crumb, and small enough to hold in one hand on a motorbike.",
        "The filling is a whole mix: pâté, Vietnamese pork roll, cold cuts, pickled carrot and daikon, cucumber, coriander and a few slices of chilli. Every shop has its own recipe, and every Saigonese has a favourite.",
        { h2: "Vegetarian bánh mì" },
        "Near the pagodas, vegetarian bánh mì comes with fried tofu, mushrooms and herbs, dressed with soy sauce. On the first and fifteenth of the lunar month, the queues for it rival those at the most famous meat bánh mì shops.",
      ],
    },
  },
  {
    category: "drinks", hero: "giang-cafe", authors: ["bich"], tags: [], publishedAt: "2026-11-02T07:00:00Z",
    vi: {
      title: "Cà phê trứng, sáng tạo của những ngày thiếu sữa", slug: "ca-phe-trung-sang-tao-cua-nhung-ngay-thieu-sua",
      excerpt: "Một người pha chế ở Hà Nội đã thay sữa bằng lòng đỏ trứng đánh bông, và tạo ra một món uống mới.",
      body: [
        "Câu chuyện thường được kể là thế này: năm 1946, khi sữa tươi khan hiếm, ông Nguyễn Văn Giảng, khi ấy pha chế ở một khách sạn lớn tại Hà Nội, đã đánh bông lòng đỏ trứng với đường để thay cho sữa. Lớp kem vàng sánh ấy đặt lên trên ly cà phê đen.",
        "Sau này ông mở quán riêng, và con cháu ông vẫn giữ công thức đến hôm nay. Từ đó, cà phê trứng có mặt ở khắp các quán trong phố cổ.",
        { h2: "Uống thế nào cho đúng" },
        "Ly cà phê trứng thường được đặt trong một bát nước nóng để giữ ấm. Dùng thìa nhỏ ăn lớp kem trước, rồi mới khuấy đều với cà phê bên dưới. Vị đắng của cà phê và vị béo ngọt của trứng gặp nhau, giống một món tráng miệng hơn là đồ uống.",
      ],
    },
    en: {
      title: "Egg coffee, born when milk ran short", slug: "egg-coffee-born-when-milk-ran-short",
      excerpt: "A Hà Nội bartender replaced milk with whipped egg yolk and created a new drink.",
      body: [
        "The story usually goes like this: in 1946, with fresh milk scarce, Nguyễn Văn Giảng, then a bartender at a grand Hà Nội hotel, whipped egg yolk with sugar as a substitute. He spooned the thick golden cream over black coffee.",
        "He later opened his own café, and his family still keeps the recipe today. Since then, egg coffee has spread to cafés all over the Old Quarter.",
        { h2: "How to drink it" },
        "The glass usually sits in a bowl of hot water to keep it warm. Eat some of the cream with a small spoon first, then stir it into the coffee below. Bitter coffee meets sweet, rich egg: it is closer to a dessert than a drink.",
      ],
    },
  },
  {
    category: "vietnamese", hero: "bun-bo-hue", authors: ["chau"], tags: [], publishedAt: "2026-10-20T07:00:00Z",
    vi: {
      title: "Bún bò Huế, cay nồng như tính người xứ Huế", slug: "bun-bo-hue-cay-nong-nhu-tinh-nguoi-xu-hue",
      excerpt: "Sả, mắm ruốc và dầu điều làm nên một tô bún đỏ au, thơm lừng từ đầu ngõ.",
      body: [
        "Người Huế ăn bún bò vào buổi sáng. Nồi nước dùng được ninh từ xương bò và giò heo, nêm mắm ruốc, thơm mùi sả, và nổi một lớp dầu điều đỏ au.",
        "Sợi bún to, tròn, khác hẳn sợi bún mảnh của miền Bắc. Trong tô có bắp bò, giò heo, chả cua, đôi khi thêm huyết. Ăn kèm là rau sống, bắp chuối bào và một chén ớt sa tế cay xè.",
        { h2: "Bún bò ở Huế và bún bò ở nơi khác" },
        "Đi đâu cũng gặp quán bún bò Huế, nhưng người Huế xa quê vẫn bảo không đâu bằng ở nhà. Có lẽ vì mắm ruốc, có lẽ vì nước, cũng có lẽ chỉ vì nỗi nhớ.",
      ],
    },
    en: {
      title: "Bún bò Huế, as fiery as the people of Huế", slug: "bun-bo-hue-as-fiery-as-hue",
      excerpt: "Lemongrass, fermented shrimp paste and annatto oil make a red, fragrant bowl you smell from down the lane.",
      body: [
        "People in Huế eat bún bò in the morning. The broth is simmered from beef bones and pork hock, seasoned with fermented shrimp paste, scented with lemongrass and topped with a slick of red annatto oil.",
        "The noodles are thick and round, quite unlike the fine vermicelli of the north. In the bowl go beef shank, pork hock and crab cake, sometimes blood cubes. On the side: fresh herbs, shredded banana blossom and a dish of fiery chilli sa tế.",
        { h2: "Bún bò in Huế, and everywhere else" },
        "You can find bún bò Huế anywhere in Vietnam, but people from Huế living elsewhere insist none matches home. Maybe it's the shrimp paste, maybe the water, maybe just homesickness.",
      ],
    },
  },

  // ---------------------------------------------------------------- Culture
  {
    category: "culture", hero: "banh-chung", authors: ["chau"], tags: ["festivals"], publishedAt: "2026-11-18T07:00:00Z", featured: true,
    vi: {
      title: "Đêm canh nồi bánh chưng", slug: "dem-canh-noi-banh-chung",
      excerpt: "Chiếc bánh vuông gói lá dong và câu chuyện về Lang Liêu, người con thứ mười tám của vua Hùng.",
      body: [
        "Truyền thuyết kể rằng vua Hùng muốn truyền ngôi cho người con dâng lễ vật ý nghĩa nhất. Lang Liêu, nghèo nhất trong các hoàng tử, dâng bánh chưng vuông tượng trưng cho đất và bánh giầy tròn tượng trưng cho trời, làm từ thứ gạo nếp nuôi sống mọi người.",
        "Ngày nay, chiếc bánh vẫn gói như vậy: gạo nếp, đỗ xanh, thịt lợn ba chỉ, lá dong xanh, buộc lạt tre. Bánh được luộc trong nồi lớn suốt đêm, có khi mười tiếng liền.",
        { h2: "Ngồi bên bếp lửa" },
        { quote: "Thịt mỡ, dưa hành, câu đối đỏ / Cây nêu, tràng pháo, bánh chưng xanh." },
        "Với nhiều gia đình, đêm canh nồi bánh chưng là đêm sum họp nhất trong năm: người lớn châm thêm củi, trẻ con nướng khoai trong tro, và chuyện cũ được kể lại.",
      ],
    },
    en: {
      title: "The night we watch the bánh chưng pot", slug: "watching-the-banh-chung-pot",
      excerpt: "The square rice cake wrapped in dong leaves, and the tale of Lang Liêu, eighteenth son of a Hùng king.",
      body: [
        "Legend has it that a Hùng king promised his throne to the son who brought the most meaningful offering. Lang Liêu, the poorest of the princes, offered a square cake for the earth and a round one for the sky, made from the sticky rice that fed everyone.",
        "The cake is still made the same way today: glutinous rice, mung beans and pork belly, wrapped in green dong leaves and tied with bamboo strips. It is boiled in a big pot through the night, sometimes for ten hours.",
        { h2: "Sitting by the fire" },
        { quote: "Fatty pork, pickled onions, red couplets / The Tết pole, firecrackers, green bánh chưng." },
        "For many families, the night of watching the pot is the most together they are all year: adults add wood to the fire, children roast sweet potatoes in the embers, and old stories are told again.",
      ],
    },
  },
  {
    category: "culture", hero: "ao-dai", authors: ["bich"], tags: [], publishedAt: "2026-10-10T07:00:00Z",
    vi: {
      title: "Áo dài, một thế kỷ thay đổi", slug: "ao-dai-mot-the-ky-thay-doi",
      excerpt: "Từ áo ngũ thân đến chiếc áo ôm dáng hôm nay, áo dài luôn đổi mới mà không mất mình.",
      body: [
        "Chiếc áo dài như ta thấy hôm nay ra đời chưa lâu. Những năm 1930, họa sĩ Cát Tường (Le Mur) ở Hà Nội đã cách tân chiếc áo ngũ thân truyền thống, làm áo ôm dáng hơn và phối với quần trắng.",
        "Từ đó, áo dài thay đổi theo từng thập kỷ: cổ cao rồi cổ thuyền, tay raglan, vải lụa, vải in hoa. Mỗi thời có một kiểu, nhưng dáng áo hai tà vẫn còn nguyên.",
        { h2: "Áo dài trong đời thường" },
        "Ở nhiều trường trung học, áo dài trắng là đồng phục của nữ sinh. Ngày Tết, ngày cưới, ngày lễ, người ta lại mặc áo dài, giờ cả nam giới cũng mặc nhiều hơn.",
      ],
    },
    en: {
      title: "Áo dài: a century of change", slug: "ao-dai-a-century-of-change",
      excerpt: "From the five-panel gown to today's fitted dress, the áo dài keeps changing without losing itself.",
      body: [
        "The áo dài as we know it is younger than many think. In the 1930s, the Hà Nội artist Cát Tường, known as Le Mur, reworked the traditional five-panel gown into a more fitted dress worn over white trousers.",
        "Since then the áo dài has changed with every decade: high collars then boat necks, raglan sleeves, silk, printed cotton. Each era had its style, but the two long flaps have stayed.",
        { h2: "In everyday life" },
        "At many high schools, a white áo dài is the girls' uniform. At Tết, at weddings and on holidays, people wear it again, and more men are wearing it too.",
      ],
    },
  },

  // ---------------------------------------------------------------- Arts
  {
    category: "art", hero: "water-puppets", authors: ["chau"], tags: ["crafts"], publishedAt: "2026-11-04T07:00:00Z",
    vi: {
      title: "Múa rối nước, sân khấu trên mặt ao làng", slug: "mua-roi-nuoc-san-khau-tren-mat-ao-lang",
      excerpt: "Những con rối gỗ sung lướt trên mặt nước, còn người điều khiển đứng ngập nửa người sau tấm mành tre.",
      body: [
        "Múa rối nước ra đời ở các làng quê đồng bằng sông Hồng, theo nhiều nhà nghiên cứu là từ khoảng thời Lý. Sau mùa gặt, ao làng trở thành sân khấu, và thủy đình là nơi các nghệ nhân ẩn mình.",
        "Con rối được tạc từ gỗ sung, nhẹ và nổi tốt, rồi sơn nhiều lớp để chịu nước. Người điều khiển đứng ngâm nửa người trong nước, sau tấm mành tre, dùng sào và dây để con rối đi, múa, chèo thuyền như thật.",
        { h2: "Chú Tễu và những tích trò" },
        "Mở màn thường là chú Tễu, nhân vật bụng phệ, cười tươi, giới thiệu các tích trò: cày cấy, đánh cá, rước kiệu, múa rồng. Ở Hà Nội, Nhà hát Múa rối nước Thăng Long gần hồ Hoàn Kiếm diễn nhiều suất mỗi ngày, với dàn nhạc dân tộc ngồi bên cạnh sân khấu.",
      ],
    },
    en: {
      title: "Water puppetry, a stage on the village pond", slug: "water-puppetry-stage-on-the-village-pond",
      excerpt: "Fig-wood puppets glide over the water while the puppeteers stand waist-deep behind a bamboo screen.",
      body: [
        "Water puppetry grew up in the villages of the Red River Delta, dating back, many researchers believe, to around the Lý dynasty. After the harvest, the village pond became a stage, with the puppeteers hidden in a water pavilion.",
        "The puppets are carved from fig wood, which is light and floats well, then lacquered in many coats to withstand the water. The puppeteers stand waist-deep behind a bamboo screen, using rods and strings to make the puppets walk, dance and row as if alive.",
        { h2: "Chú Tễu and the stories" },
        "The show usually opens with Chú Tễu, a round-bellied, grinning narrator who introduces the scenes: ploughing, fishing, processions, dragon dances. In Hà Nội, the Thăng Long Water Puppet Theatre near Hoàn Kiếm Lake plays several shows a day, with a traditional orchestra beside the stage.",
      ],
    },
  },
  {
    category: "craft", hero: "dong-ho", authors: ["chau"], tags: ["crafts", "festivals"], publishedAt: "2026-10-14T07:00:00Z", featured: true,
    vi: {
      title: "Tranh Đông Hồ, sắc màu của đất và lá", slug: "tranh-dong-ho-sac-mau-cua-dat-va-la",
      excerpt: "Giấy điệp, màu từ lá tre đốt và hoa hòe, mỗi màu in bằng một bản khắc gỗ riêng.",
      body: [
        "Làng Đông Hồ bên sông Đuống làm tranh in khắc gỗ đã nhiều trăm năm. Xưa kia, gần Tết là mùa tranh: người khắp vùng về chợ mua tranh treo nhà đón năm mới.",
        "Tranh in trên giấy điệp, loại giấy dó quét hồ trộn bột vỏ sò điệp nghiền, để mặt giấy óng ánh. Màu lấy từ thiên nhiên: đen từ lá tre đốt, vàng từ hoa hòe, đỏ từ sỏi son. Mỗi màu cần một bản khắc riêng, in lần lượt lên tờ giấy.",
        { h2: "Những bức tranh quen thuộc" },
        "“Đám cưới chuột”, “Lợn nái”, “Gà đàn”: những bức tranh mộc mạc mà hóm hỉnh, gửi gắm mong ước no đủ, đông con cháu. Ngày nay chỉ còn vài gia đình trong làng giữ nghề, và tranh Đông Hồ được trưng bày ở Bảo tàng Mỹ thuật Việt Nam tại Hà Nội.",
      ],
    },
    en: {
      title: "Đông Hồ prints, colours of earth and leaves", slug: "dong-ho-prints-colours-of-earth-and-leaves",
      excerpt: "Seashell paper, pigments from burnt bamboo leaves and pagoda-tree flowers, one woodblock for every colour.",
      body: [
        "The village of Đông Hồ, on the Đuống River, has made woodblock prints for several hundred years. In the past, the weeks before Tết were print season, when people from all around came to market to buy pictures for the new year.",
        "The prints are made on điệp paper: handmade dó paper brushed with a paste of ground scallop shells, which gives the surface its shimmer. The colours are natural: black from burnt bamboo leaves, yellow from pagoda-tree flowers, red from red ochre. Each colour needs its own carved block, printed one after another.",
        { h2: "Familiar pictures" },
        "“The Mouse Wedding”, “The Sow”, “Chickens”: plain, witty pictures carrying wishes for plenty and many grandchildren. Only a few families in the village still practise the craft, and Đông Hồ prints hang in the Vietnam National Museum of Fine Arts in Hà Nội.",
      ],
    },
  },
  {
    // From the Khuổi Hoa team's draft (English original; the Vietnamese is a translation to review).
    category: "craft", hero: "luong-noi-loom", authors: ["khuoiHoa"], tags: ["heritage", "crafts"], publishedAt: "2026-12-06T07:00:00Z", featured: true,
    vi: {
      title: "Luống Nọi: nơi sương vương và thoi đưa", slug: "luong-noi-noi-suong-vuong-va-thoi-dua",
      excerpt: "Ở Luống Nọi, nghề dệt thổ cẩm của người Tày từng tự nhiên như hơi thở trong mỗi nếp nhà. Muốn chạm vào hồn những tấm vải ấy, phải trở về chính ngôi làng.",
      body: [
        "Có những câu chuyện văn hóa không bắt đầu từ hiện vật nằm lặng lẽ trong tủ kính, mà bén rễ ngay trong không gian đã nuôi dưỡng nó qua bao thế hệ. Ở Luống Nọi (nay là xóm Cốc Chủ, xã Hà Quảng, tỉnh Cao Bằng), nghề dệt thổ cẩm của người Tày từng hiện diện tự nhiên như hơi thở trong mỗi nếp nhà, quyện vào nhịp sống gia đình và đôi tay không biết mỏi của người phụ nữ. Muốn chạm vào hồn những tấm vải ấy, phải trở về chính ngôi làng, nơi những lối nhỏ, những sân phơi đầy nắng và nhịp sống thong thả vẫn lặng lẽ giữ lửa cho một nghề truyền thống.",
        { h2: "Tọa độ di sản giữa vùng non nước" },
        "Dưới một mái hiên nhỏ, tấm biển đỏ “Khu dân cư nông thôn mới xóm Luống Nọi” nổi bật giữa tán lá xanh. Cách đó không xa, tấm biển chỉ dẫn màu vàng của Công viên địa chất toàn cầu UNESCO đánh dấu Điểm số 22: Dệt thổ cẩm Luống Nọi. Một tấm biển gọi tên vùng đất, tấm kia mở ra câu chuyện di sản. Hành trình lần theo dấu vết thổ cẩm vì thế bắt đầu từ cái tên cũ đã gắn với những khung cửi nơi đây qua bao thăng trầm.",
        { image: "luong-noi-sign" },
        { image: "luong-noi-geopark-sign" },
        "Đi sâu vào làng, cảnh quan làng nghề mở ra với những ngôi nhà nép dọc con đường nhỏ, mái ngói âm dương xen lẫn mái tôn, bao quanh là những vườn đồi xanh mướt. Sau lưng làng, vách đá vôi sừng sững vươn lên nền trời, phác nên vẻ hùng vĩ đặc trưng của non nước Cao Bằng. Sự hài hòa giữa mái nhà, cây xanh và núi đá tạo nên một bức tranh cư trú bình yên, mộc mạc mà bền bỉ.",
        { image: "luong-noi-village" },
        "Những lối bê tông quanh co nối mỗi nếp nhà với ruộng, vườn và những khoảng sân rộng. Ở Luống Nọi, ranh giới giữa không gian riêng và đời sống cộng đồng dường như nhòa đi: một con ngõ nhỏ dẫn qua nhiều mái nhà, một khoảng sân vừa là chỗ tụ họp vừa là nơi cùng làm việc đồng áng hằng ngày. Chính trong bầu không khí gắn bó ấy, nghề dệt thổ cẩm được gieo mầm và nuôi dưỡng. Đằng sau mỗi sợi vải không chỉ là sợi chỉ hay hoa văn, mà là cả lối sống được chắt lọc của một cộng đồng.",
        { h2: "Văn hóa ẩn trong nếp sống giản dị" },
        "Trên những khoảng sân rộng giữa làng, thóc vàng được rải thành lớp dày trên những tấm bạt sặc sỡ. Dưới nắng sớm, người phụ nữ đội nón lá cúi mình, dùng chiếc cào gỗ chậm rãi san đều từng lượt thóc. Vài bao nông sản tựa bên bậc thềm, những cọng rơm vương vãi khắp sân cùng ruộng lúa xanh mướt phía xa, tạo nên một lát cắt bình yên của lao động vùng cao. Ở đây, nhịp sống không vội vã; nó xoay vần theo mùa vụ, theo nắng mưa của đất trời.",
        { image: "luong-noi-drying-paddy" },
        "Ở một góc hiên khác, cụ bà ngồi lặng lẽ bên chiếc nón lá và những vật dụng thường ngày đã nhuốm màu thời gian. Không cần bày biện cầu kỳ, chính sự tĩnh lặng ấy hé lộ một chiều sâu khác của nếp nhà Tày: sự trân trọng những giá trị bền lâu, nơi mỗi món đồ cũ đều mang hơi ấm của bàn tay đã dùng nó qua năm tháng.",
        { image: "luong-noi-porch" },
        "Bởi văn hóa của một cộng đồng không chỉ nằm trong những lễ hội rực rỡ hay nghi lễ trang nghiêm; nó lắng sâu vào chính cách con người tổ chức đời sống hằng ngày. Đó là sự nương tựa nhau trên những khoảng sân chung, nơi sân nhà văn hóa xóm mỗi mùa gặt lại thành sân phơi của cả cộng đồng; là sợi dây lặng lẽ gắn con người với đất đai, cây cỏ. Từ những điều tưởng nhỏ bé, mộc mạc ấy, bản sắc văn hóa Luống Nọi được bồi đắp, làm giàu và gìn giữ qua nhiều thế hệ.",
        { image: "luong-noi-cultural-house" },
        "Đặt trong dòng chảy của nghề dệt, những sinh hoạt thường ngày ấy chính là “mạch ngầm lặng lẽ” nuôi dưỡng mỗi tấm thổ cẩm. Nghề dệt chưa bao giờ đứng tách khỏi đời sống; nó ra đời từ nhu cầu thiết thực về áo mặc ấm và đồ dùng trong nhà, và hơn thế, từ cách người phụ nữ Tày chắt lọc vẻ đẹp của ruộng đồng, nắng gió vào từng đường kim mũi chỉ để gửi gắm tâm tình trong những dịp hệ trọng của gia đình.",
        { h2: "Dệt ký ức bằng sự kiên nhẫn của thời gian" },
        "Giữa những nếp nhà yên ả của Luống Nọi, những khung cửi gỗ vẫn đứng đó như neo giữ ký ức về một nghề thủ công đã tồn tại hơn 500 năm. Qua hơn nửa thiên niên kỷ thăng trầm cùng làng, tiếng thoi đưa nơi đây chưa bao giờ chỉ là âm thanh của lao động, mà là nhịp đập bền bỉ của văn hóa Tày truyền qua bao thế hệ. Trong một căn phòng nhỏ, trên nền nâu trầm đã sờn màu thời gian của khung cửi, những sợi hồng, xanh, vàng đan xen, ánh lên sắc ấm. Không gian làm việc tuy giản dị nhưng đòi hỏi sự tỉ mỉ, kiên nhẫn và bền bỉ không ngơi.",
        { image: "luong-noi-loom" },
        "Ngồi bên khung cửi, người thợ dồn hết tâm trí vào từng động tác. Ngón tay khéo léo luồn thoi, đôi chân giữ nhịp trên bàn đạp, đôi mắt dõi theo từng sợi chỉ để những hoa văn cổ dần hiện lên sắc nét trên mặt vải. Hoàn thành một tấm thổ cẩm không chỉ mất nhiều ngày công, mà còn là kết tinh của cả kho kỹ thuật và kinh nghiệm được đúc rút qua hơn năm thế kỷ. Bởi thế, giá trị của tấm vải không chỉ nằm ở sự tinh xảo của hoa văn, mà còn ở hơi ấm đôi tay người dệt và sự nhẫn nại của họ trước dòng thời gian.",
        "Ngày nay, khung cửi gỗ vừa là công cụ sáng tạo, vừa là nhân chứng sống của một di sản hơn 500 tuổi từng dệt vào từng nếp nhà Tày. Thế nhưng, trước làn sóng vải công nghiệp tiện lợi và thị hiếu tiêu dùng đổi thay, hành trình giữ lửa nghề dệt truyền thống gặp không ít trở ngại. Những người phụ nữ cuối cùng còn ngồi bên khung cửi ở Luống Nọi đang giữ nghề bằng cách nào, và làm sao để dòng chảy năm thế kỷ ấy không đứt gãy trước ngưỡng cửa hiện đại? Đó không chỉ là nỗi trăn trở riêng của người nghệ nhân, mà là câu hỏi ngỏ cho cả cộng đồng.",
        "Từ những lối mòn men sườn núi, những sân phơi đầy nắng đến căn phòng nhỏ vương bụi sợi bên khung cửi gỗ mang hơn 500 năm lịch sử, Luống Nọi hiện lên qua những lát cắt đời sống giản dị mà đầy chiều sâu lịch sử. Giữa vùng non nước ấy, thổ cẩm không chỉ sống trên những tấm vải rực rỡ sắc màu, mà còn tồn tại trong ký ức, kỹ năng và đôi tay tài hoa của những con người đã dành cả đời thương yêu cho khung cửi.",
      ],
    },
    en: {
      title: "Luống Nọi: Where Mist Lingers and the Shuttle Flies", slug: "luong-noi-where-mist-lingers-and-the-shuttle-flies",
      excerpt: "In Luống Nọi, Tày brocade weaving once lived as naturally as breath in every household. To touch the soul of those fabrics, one must return to the village itself.",
      body: [
        "There are cultural stories that do not begin with artifacts resting quietly inside glass cases, but take root in the very space that has nurtured them across generations. In Luống Nọi (now Cốc Chủ hamlet, Hà Quảng commune, Cao Bằng province), the Tày people’s brocade weaving craft once existed as naturally as breath in every household, intertwined with the rhythm of family life and the tireless hands of women. To touch the soul of those fabrics, one must return to the village itself—where narrow lanes, sunlit drying yards, and an unhurried way of life quietly keep the flame of a traditional craft alive.",
        { h2: "Heritage Coordinates Amid the Land of Mountains and Waters" },
        "Under a small eave, a red sign reading “Luống Nọi Hamlet New Rural Residential Area” stands out against lush green foliage. Not far away, a yellow directional sign of the UNESCO Global Geopark marks Site No. 22: Luống Nọi Brocade Weaving. One sign names the place; the other opens the door into a story of heritage. The journey to trace the imprint of brocade therefore begins with the old name that has been bound to the looms here through countless ups and downs.",
        { image: "luong-noi-sign" },
        { image: "luong-noi-geopark-sign" },
        "Stepping deeper into the village, the craft-village landscape unfolds with houses nestled along a narrow road, yin-yang tiled roofs interspersed with corrugated metal roofs, surrounded by verdant hillside gardens. Behind the village, towering limestone cliffs rise against the sky, sketching the signature majestic beauty of Cao Bằng’s land of mountains and waters. The harmony between rooftops, greenery, and mountain stone creates a portrait of settlement that is serene, rustic, yet enduring.",
        { image: "luong-noi-village" },
        "Winding concrete footpaths connect each home to the fields, gardens, and wide front yards. In Luống Nọi, the boundary between private space and community life seems to blur: a narrow lane leads past many rooftops, and a single courtyard serves both as a gathering place and a shared workspace for daily farm chores. It is within this close-knit atmosphere that brocade weaving was seeded and nurtured. Behind every thread of cloth lies not only yarn or pattern, but the distilled way of life of an entire community.",
        { h2: "Culture Hidden in Everyday Simplicity" },
        "Across the wide courtyards in the middle of the village, golden paddy is spread in thick layers over brightly colored tarps. Under the morning sun, a woman in a conical hat bends over, using a wooden rake to slowly level each sweep of grain. A few sacks of produce lean by the steps, stray wisps of straw scattered across the yard alongside the lush green fields in the distance, forming a peaceful slice of highland labor. Here, the pace of life does not rush; it cycles with the harvest seasons, with the sun and rain of earth and sky.",
        { image: "luong-noi-drying-paddy" },
        "On another corner of the porch, an elderly grandmother sits quietly beside her conical hat and everyday household items weathered by time. Without elaborate arrangement, that very stillness reveals another depth of the Tày household: a reverence for enduring values, where every worn object carries the warmth of the hands that have used it over the years.",
        { image: "luong-noi-porch" },
        "For a community’s culture does not reside solely in vibrant festivals or solemn rituals; it settles deeply into the very way people organize daily life. It is mutual reliance across shared courtyards—where the village cultural house yard also becomes a communal drying ground each harvest season; it is the quiet bond between people, the land, and the trees. From such seemingly small and unpretentious things, Luống Nọi’s cultural identity has been steadily layered, enriched, and sustained across generations.",
        { image: "luong-noi-cultural-house" },
        "Seen within the flow of the weaving craft, those everyday routines are the “quiet undercurrent” nourishing each piece of brocade. The craft has never stood apart from life; it arose from the practical need for warm clothing and home furnishings, and beyond that, from how Tày women distilled the beauty of fields, sun, and wind into every stitch and thread to entrust their sentiments on momentous family occasions.",
        { h2: "Weaving Memory with the Patience of Time" },
        "Among the tranquil houses of Luống Nọi, wooden looms still stand like anchors holding fast the memory of a handicraft that has existed for over 500 years. Through more than half a millennium of vicissitudes alongside the village, the clack of the shuttle here has never been merely the sound of labor, but the steady heartbeat of Tày culture passed down through countless generations. Inside a small room, against the deep, time-worn brown wood of the loom, strands of pink, green, and yellow interlace, glowing with warm hues. Though modest, the workspace demands meticulous care, patience, and unyielding perseverance.",
        { image: "luong-noi-loom" },
        "Seated at the loom, the weaver pours her full concentration into every movement of her hands. Fingers deftly pass the shuttle, feet keep rhythm on the treadles, and eyes follow each strand so that ancient patterns gradually emerge crisply across the fabric. Completing a single piece of brocade takes not only many days of labor, but also represents the crystallization of a treasury of techniques and experience refined over more than five centuries. Consequently, the cloth’s value lies not only in the intricacy of its motifs, but in the warmth of the weaver’s hands and her patience before the passage of time.",
        "Today, the wooden loom is both a tool of creation and a living witness to a heritage more than 500 years old that was once woven into the very fabric of every Tày home. Yet, facing the wave of convenient industrial textiles and shifting consumer tastes, the journey to keep the traditional weaving flame alive encounters no small number of hurdles. How are the last women still sitting at the looms in Luống Nọi managing to sustain the craft, and how can that five-century stream avoid breaking at the threshold of modernity? That is not merely a private concern for the artisans, but an open question for the entire community.",
        "From narrow paths skirting the mountainside and sunlit courtyards to the small room dusted with lint beside a wooden loom bearing over 500 years of history, Luống Nọi emerges through simple slices of life steeped in historical depth. In that land of mountains and waters, brocade lives not only on vividly colored textiles, but endures in the memories, skills, and gifted hands of those who have devoted a lifetime of affection to the loom.",
      ],
    },
  },

  // ---------------------------------------------------------------- History & Books
  {
    category: "history", hero: "van-mieu-stelae", authors: ["chau"], tags: ["heritage"], publishedAt: "2026-11-27T07:00:00Z", featured: true,
    vi: {
      title: "Văn Miếu – Quốc Tử Giám và 82 tấm bia tiến sĩ", slug: "van-mieu-quoc-tu-giam-va-82-tam-bia-tien-si",
      excerpt: "Gần một nghìn năm tuổi, trường đại học đầu tiên của Việt Nam vẫn lưu tên những người đỗ đạt trên đá.",
      body: [
        "Văn Miếu được dựng năm 1070 dưới triều Lý để thờ Khổng Tử. Sáu năm sau, Quốc Tử Giám ra đời ngay bên cạnh, được xem là trường đại học đầu tiên của Việt Nam, ban đầu dành cho con em hoàng tộc, về sau mở rộng cho cả người học giỏi trong dân.",
        { h2: "Những tấm bia trên lưng rùa" },
        "Trong khuôn viên còn 82 tấm bia tiến sĩ, mỗi tấm đặt trên lưng một con rùa đá. Bia ghi tên, quê quán của những người đỗ đạt trong các khoa thi từ thế kỷ mười lăm đến thế kỷ mười tám. Hệ thống bia này đã được UNESCO ghi danh là Di sản tư liệu thế giới.",
        { image: "van-mieu-stelae" },
        "Học trò xưa có lệ xoa đầu rùa cầu may trước kỳ thi. Ngày nay các bia được rào lại để bảo vệ, nhưng mỗi mùa thi, sân Văn Miếu vẫn đông học sinh đến thắp hương, mang theo những tờ giấy xin chữ.",
      ],
    },
    en: {
      title: "The Temple of Literature and its 82 doctors' stelae", slug: "temple-of-literature-82-doctors-stelae",
      excerpt: "Nearly a thousand years old, Vietnam's first university still keeps its graduates' names in stone.",
      body: [
        "The Temple of Literature was built in 1070 under the Lý dynasty, dedicated to Confucius. Six years later the Imperial Academy opened beside it, regarded as Vietnam's first university: at first for princes and the sons of nobles, later for gifted students from all walks of life.",
        { h2: "Stelae on the backs of turtles" },
        "In the grounds stand 82 stelae of doctors, each on the back of a stone turtle. They record the names and home villages of those who passed the royal examinations from the fifteenth to the eighteenth century. UNESCO has inscribed them in its Memory of the World Register.",
        { image: "van-mieu-stelae" },
        "Students once rubbed the turtles' heads for luck before an exam. The stelae are fenced off now to protect them, but every exam season the courtyards still fill with young people lighting incense and asking calligraphers for a lucky word.",
      ],
    },
  },

  // ---------------------------------------------------------------- What's on
  {
    category: "whatson", hero: "den-ong-sao", authors: ["bich"], tags: ["festivals"], publishedAt: "2026-11-25T07:00:00Z", featured: true,
    vi: {
      title: "Trung thu trên phố Hàng Mã", slug: "trung-thu-tren-pho-hang-ma",
      excerpt: "Mỗi năm, trước rằm tháng Tám, con phố nhỏ ở Hà Nội đỏ rực đèn lồng, đèn ông sao và mặt nạ giấy.",
      body: [
        "Tết Trung thu rơi vào ngày rằm tháng Tám âm lịch. Khoảng hai tuần trước đó, phố Hàng Mã trong khu phố cổ Hà Nội biến thành một khu chợ đèn: đèn ông sao năm cánh, đèn kéo quân, đèn lồng giấy, mặt nạ và trống con.",
        { h2: "Nên đi lúc nào" },
        "Buổi tối các ngày trong tuần là dễ đi nhất. Cuối tuần sát rằm, phố đông đến mức khó nhích bước, nhưng đó cũng là lúc vui nhất, với những đoàn múa lân và tiếng trống rộn ràng.",
        "Đừng quên mua bánh nướng, bánh dẻo ở các tiệm lâu năm quanh đó, và nếu có trẻ con đi cùng, một chiếc đèn ông sao làm bằng tre và giấy bóng kính là món quà chẳng bao giờ cũ.",
      ],
    },
    en: {
      title: "Mid-Autumn on Hàng Mã Street", slug: "mid-autumn-on-hang-ma-street",
      excerpt: "Every year, before the full moon of the eighth lunar month, a small Hà Nội street glows with lanterns, star lights and paper masks.",
      body: [
        "The Mid-Autumn Festival falls on the fifteenth day of the eighth lunar month. For about two weeks before it, Hàng Mã Street in Hà Nội's Old Quarter turns into a lantern market: five-pointed star lanterns, spinning shadow lanterns, paper lanterns, masks and little drums.",
        { h2: "When to go" },
        "Weekday evenings are the easiest. On the weekend before the full moon the street is so crowded you can barely move, but that's also when it's most fun, with lion dance troupes and drums.",
        "Pick up mooncakes from the old bakeries nearby, and if you have children with you, a star lantern of bamboo and cellophane is a present that never goes out of style.",
      ],
    },
  },

  // ---------------------------------------------------------------- Photography
  {
    category: "photography", hero: "hoi-an-bridge", authors: ["dung"], tags: ["nature"], publishedAt: "2026-11-14T07:00:00Z",
    vi: {
      title: "Việt Nam qua năm khung hình", slug: "viet-nam-qua-nam-khung-hinh",
      excerpt: "Từ đèo cao phía Bắc đến rừng tràm miền Tây: năm bức ảnh, năm khoảnh khắc.",
      body: [
        "Một bức ảnh đẹp không chỉ là phong cảnh đẹp. Đó là ánh sáng đúng lúc, là con người trong khung hình, là câu chuyện mà người xem tự kể tiếp. Năm bức ảnh dưới đây được chụp ở năm vùng đất rất khác nhau.",
        { image: "ma-pi-leng" },
        "Trên đèo Mã Pí Lèng, con đường trở thành một nét vẽ trên vách núi.",
        { image: "trang-an" },
        "Ở Tràng An, những chiếc đò xếp hàng chờ khách như những nốt nhạc trên mặt nước.",
        { image: "hue-thien-mu" },
        "Chùa Thiên Mụ, nhìn từ dưới lên giữa những tán phượng.",
        { image: "cai-rang" },
        "Chợ nổi Cái Răng: thương lượng diễn ra giữa hai mạn ghe.",
        { image: "tra-su" },
        "Và rừng tràm Trà Sư, nơi màu xanh dường như không có điểm dừng.",
      ],
    },
    en: {
      title: "Vietnam in five frames", slug: "vietnam-in-five-frames",
      excerpt: "From a northern mountain pass to a Mekong cajuput forest: five photos, five moments.",
      body: [
        "A good photograph is more than good scenery. It is light at the right moment, a person in the frame, a story the viewer carries on. These five pictures were taken in five very different places.",
        { image: "ma-pi-leng" },
        "On the Mã Pí Lèng pass, the road becomes a pencil line across the cliff.",
        { image: "trang-an" },
        "At Tràng An, rowing boats wait in line for passengers like notes on a stave.",
        { image: "hue-thien-mu" },
        "Thiên Mụ Pagoda, seen from below through the flame trees.",
        { image: "cai-rang" },
        "Cái Răng floating market: the bargaining happens between two hulls.",
        { image: "tra-su" },
        "And the Trà Sư cajuput forest, where the green seems to go on forever.",
      ],
    },
  },

  // ---------------------------------------------------------------- Videos (reading-pages R13, R14)
  {
    category: "videos", hero: "ha-long-kayaks", authors: ["dung"], tags: ["heritage", "nature"], publishedAt: "2026-11-21T07:00:00Z",
    vi: {
      title: "Video: Vịnh Hạ Long, di sản thiên nhiên thế giới", slug: "video-vinh-ha-long-di-san-thien-nhien-the-gioi",
      excerpt: "Một thước phim ngắn về những đảo đá vôi đã đưa Hạ Long vào danh sách di sản của UNESCO.",
      body: [
        "Nếu chưa có dịp đến Hạ Long, thước phim dưới đây là một khởi đầu tốt: những đảo đá vôi nhìn từ trên cao, các hang động và mặt vịnh lúc yên ả.",
        { youtube: "B6ZkJ3MN6lg", caption: "Ha Long Bay – UNESCO World Heritage Site · World Heritage Journey / YouTube" },
        "Đọc thêm bài viết của chúng tôi về chèo kayak giữa những đảo đá của vịnh.",
      ],
    },
    en: {
      title: "Video: Hạ Long Bay, a natural World Heritage Site", slug: "video-ha-long-bay-natural-world-heritage-site",
      excerpt: "A short film about the limestone islands that put Hạ Long on UNESCO's list.",
      body: [
        "If you haven't been to Hạ Long yet, this short film is a good start: the limestone islands from above, the caves, and the bay at its calmest.",
        { youtube: "B6ZkJ3MN6lg", caption: "Ha Long Bay – UNESCO World Heritage Site · World Heritage Journey / YouTube" },
        "Read our story about kayaking among the bay's islands, too.",
      ],
    },
  },
  {
    category: "videos", hero: "water-puppets", authors: ["chau"], tags: ["crafts"], publishedAt: "2026-11-10T07:00:00Z",
    vi: {
      title: "Video: Du lịch giữ cho rối nước sống tiếp", slug: "video-du-lich-giu-cho-roi-nuoc-song-tiep",
      excerpt: "Phóng sự ngắn của AFP về những nghệ nhân rối nước và khán giả đến từ khắp nơi.",
      body: [
        "Rối nước từng là trò diễn của làng quê sau mùa gặt. Ngày nay, nhờ du khách, các nhà hát ở Hà Nội diễn nhiều suất mỗi ngày, và nghề có thêm người trẻ theo học.",
        { youtube: "HLsyXkjMNHI", caption: "Tourism keeps Vietnam's ancient water puppets afloat · AFP News Agency / YouTube" },
      ],
    },
    en: {
      title: "Video: Tourism keeps water puppetry afloat", slug: "video-tourism-keeps-water-puppetry-afloat",
      excerpt: "A short AFP report on water puppeteers and the audiences who come from all over the world.",
      body: [
        "Water puppetry was once a village entertainment after the harvest. Today, thanks to visitors, Hà Nội's theatres play several shows a day, and young people are taking up the craft.",
        { youtube: "HLsyXkjMNHI", caption: "Tourism keeps Vietnam's ancient water puppets afloat · AFP News Agency / YouTube" },
      ],
    },
  },
];

/** TEST FIXTURE: a Vietnamese-only draft (no English row), never public. */
export const draft: SeedArticle = {
  category: "travel", hero: null, authors: ["an"], tags: ["nature"], publishedAt: "2026-11-30T07:00:00Z",
  vi: {
    title: "Đà Lạt mùa hoa dã quỳ", slug: "da-lat-mua-hoa-da-quy", status: "draft",
    excerpt: "Bản nháp.",
    body: ["Bản nháp: cuối thu, dã quỳ nở vàng các triền đồi quanh Đà Lạt."],
  },
};
