// Sample content for `pnpm db:seed`: original text in Vietnamese and English, with photos
// from Wikimedia Commons and the Khuổi Hoa team (scripts/seed-media/, credits in manifest.json).
// The e2e tests rely on a few fixtures, marked "TEST FIXTURE" below; keep their titles,
// slugs and statuses.

export type Block = string | { h2: string } | { quote: string } | { image: string } | { youtube: string; caption?: string };
type Text = { title: string; slug: string; excerpt: string; body: Block[]; status?: "published" | "draft" };

// Khuổi Hoa's sections, from the team's Content Mapping (reading-pages K3).
export type CategoryKey =
  | "sections" | "roots" | "threads" | "firekeeper" | "newCurrents" | "globalJourney"
  | "photography"
  | "videos"
  | "special" | "beyondPages" | "creativeWorks" | "fieldNotes" | "making";
export type AuthorKey = "an" | "bich" | "chau" | "dung" | "ha" | "khuoiHoa" | "kimLinh";
export type TagKey = "heritage" | "nature" | "festivals" | "crafts" | "riverLife";

export const categories: { key: CategoryKey; parent?: CategoryKey; position: number; vi: [string, string]; en: [string, string]; description?: [string, string] }[] = [
  { key: "sections", position: 0, vi: ["Chuyên mục", "chuyen-muc"], en: ["Sections", "sections"], description: ["Năm chuyên mục của Khuổi Hoa, từ mạch nguồn của nghề dệt đến hành trình của di sản.", "Khuổi Hoa's five sections, from the roots of the weaving craft to heritage's journey."] },
  { key: "roots", parent: "sections", position: 0, vi: ["Mạch nguồn", "mach-nguon"], en: ["The Roots", "the-roots"] },
  { key: "threads", parent: "sections", position: 1, vi: ["Kể chuyện bằng sợi và màu", "ke-chuyen-bang-soi-va-mau"], en: ["The Cipher of Threads", "the-cipher-of-threads"] },
  { key: "firekeeper", parent: "sections", position: 2, vi: ["Những người thức cùng khung cửi", "nhung-nguoi-thuc-cung-khung-cui"], en: ["The Firekeeper", "the-firekeeper"] },
  { key: "newCurrents", parent: "sections", position: 3, vi: ["Gieo hoa văn vào dòng chảy mới", "gieo-hoa-van-vao-dong-chay-moi"], en: ["Heritage in New Currents", "heritage-in-new-currents"] },
  { key: "globalJourney", parent: "sections", position: 4, vi: ["Chuyến đi của di sản", "chuyen-di-cua-di-san"], en: ["The Global Journey", "the-global-journey"] },
  { key: "photography", position: 1, vi: ["Chùm ảnh", "chum-anh"], en: ["Photography", "photography"], description: ["Di sản qua ống kính.", "Heritage through the lens."] },
  { key: "videos", position: 2, vi: ["Video", "video"], en: ["Video", "video"], description: ["Khám phá qua thước phim.", "Watch and discover."] },
  { key: "special", position: 3, vi: ["Mở rộng", "mo-rong"], en: ["Special+", "special"], description: ["Những góc nhìn mở rộng quanh tạp chí.", "More around the magazine."] },
  { key: "beyondPages", parent: "special", position: 0, vi: ["Ngoài trang báo", "ngoai-trang-bao"], en: ["Beyond the Pages", "beyond-the-pages"] },
  { key: "creativeWorks", parent: "special", position: 1, vi: ["Tác phẩm sáng tạo", "tac-pham-sang-tao"], en: ["Creative Works", "creative-works"] },
  { key: "fieldNotes", parent: "special", position: 2, vi: ["Ghi chép hành trình", "ghi-chep-hanh-trinh"], en: ["Field Notes & Journey", "field-notes-journey"] },
  { key: "making", parent: "special", position: 3, vi: ["Hậu trường Khuổi Hoa", "hau-truong-khuoi-hoa"], en: ["The Making of Khuổi Hoa", "the-making-of-khuoi-hoa"] },
];

export const authors: { key: AuthorKey; name: string; slug: string; bio: [string, string] }[] = [
  { key: "an", name: "Nguyễn Văn An", slug: "nguyen-van-an", bio: ["Nhà báo du lịch sống ở Đà Nẵng, viết về miền Trung và những cung đường ven biển.", "Travel writer based in Đà Nẵng, covering the central coast and its roads."] },
  { key: "bich", name: "Trần Thị Bích", slug: "tran-thi-bich", bio: ["Cây bút ẩm thực ở Hà Nội. Tin rằng mỗi món ăn ngon đều có một người đứng sau.", "Hà Nội food writer who believes every good dish has a person behind it."] },
  { key: "chau", name: "Lê Minh Châu", slug: "le-minh-chau", bio: ["Nhà nghiên cứu văn hóa dân gian, sinh ra và lớn lên ở Huế.", "Folk culture researcher, born and raised in Huế."] },
  { key: "dung", name: "Phạm Quốc Dũng", slug: "pham-quoc-dung", bio: ["Nhiếp ảnh gia và người viết, dành phần lớn thời gian trên những con đèo phía Bắc.", "Photographer and writer who spends most of his time on the northern mountain passes."] },
  { key: "ha", name: "Võ Thanh Hà", slug: "vo-thanh-ha", bio: ["Lớn lên bên sông Hậu, viết về Sài Gòn và miền Tây sông nước.", "Grew up on the Hậu River; writes about Saigon and the Mekong Delta."] },
  { key: "khuoiHoa", name: "Nhóm Khuổi Hoa", slug: "nhom-khuoi-hoa", bio: ["Nhóm sinh viên lớp Thông tin đối ngoại K43, Học viện Báo chí và Tuyên truyền, thực hiện tạp chí văn hóa song ngữ Khuổi Hoa.", "International Communication students (Cohort 43) at the Academy of Journalism and Communication, making the bilingual cultural magazine Khuổi Hoa."] },
  { key: "kimLinh", name: "Kim Linh", slug: "kim-linh", bio: ["Thành viên nhóm Khuổi Hoa, viết về nghề dệt thổ cẩm Luống Nọi.", "Member of the Khuổi Hoa team, writing about Luống Nọi brocade weaving."] },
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
  // Articles 2–9: the Khuổi Hoa team's photos; captions from their draft (or written from its photo notes).
  "luong-noi-spinning": { vi: ["Người phụ nữ Tày mặc áo chàm ngồi bên guồng quay sợi bằng gỗ trong xưởng dệt", "Người phụ nữ Tày thực hiện công đoạn quay sợi bằng dụng cụ thủ công làm từ gỗ và tre"], en: ["A Tày woman in indigo clothes sitting beside a wooden spinning wheel in a weaving workshop", "A Tày woman spinning thread using a handmade tool crafted from wood and bamboo"] },
  "luong-noi-warping": { vi: ["Đôi tay luồn những sợi trắng qua khung cửi gỗ", "Người thợ thực hiện công đoạn mắc khung, chuẩn bị hệ thống sợi cho quá trình dệt thổ cẩm"], en: ["Hands threading white warp yarn through a wooden loom", "A weaver warping the loom, preparing the yarn system for brocade weaving"] },
  "luong-noi-khau-slung": { vi: ["Người phụ nữ Tày sắp các que tre trên khung Khau Slung, cạnh những búi sợi màu", "Nghệ nhân bố trí các que tre trên Khau Slung theo trình tự định trước để tạo hoa văn"], en: ["A Tày woman arranging bamboo sticks on the Khau Slung beside skeins of colored yarn", "An artisan arranging bamboo sticks on the Khau Slung in a predetermined sequence to create patterns"] },
  "luong-noi-shuttle": { vi: ["Người phụ nữ Tày ngồi dệt bên khung cửi trong xưởng có nhiều khung cửi", "Người thợ sử dụng thoi dệt để đưa sợi ngang qua hệ thống sợi trên khung cửi"], en: ["A Tày woman weaving at a loom in a workshop full of looms", "A weaver using the shuttle to pass weft threads through the warp on the loom"] },
  "luong-noi-weaving-hands": { vi: ["Cận cảnh đôi tay người thợ đưa sợi trên khung cửi, cạnh những búi sợi đỏ", "Đôi tay người thợ điều khiển các sợi màu, từng bước tạo nên họa tiết trên mặt vải"], en: ["Close-up of a weaver’s hands working the yarn on a loom beside red skeins", "The weaver’s hands guide colored threads, step by step forming motifs across the fabric"] },
  "luong-noi-brocade": { vi: ["Tấm thổ cẩm hoa văn hình thoi đỏ và xanh lá đang dệt trên khung cửi", "Thổ cẩm Tày ở Cao Bằng, thành quả của lao động thủ công, kết tinh trong từng đường sợi và họa tiết"], en: ["A strip of brocade with red and green diamond motifs being woven on a loom", "Tày brocade in Cao Bằng, the fruit of manual labor, crystallized in every strand and motif"] },
  "luong-noi-club-loom": { vi: ["Khung cửi gỗ căng sợi trắng, bên cạnh treo những búi sợi vàng, cam, xanh", "Khung cửi dệt thổ cẩm Luống Nọi, nơi những người còn gắn bó với nghề tiếp tục thực hành kỹ thuật dệt truyền thống"], en: ["A wooden loom strung with white warp, with skeins of yellow, orange and green yarn hanging beside it", "A Luống Nọi brocade loom, where those still devoted to the craft keep traditional weaving techniques alive"] },
  "luong-noi-loom-cloth": { vi: ["Những khung cửi gỗ trong xưởng dệt, vải đỏ đang dệt dở và các búi sợi màu", "Khung cửi và những phần vải đang được hoàn thiện trong quá trình dệt thổ cẩm"], en: ["Wooden looms in the weaving workshop, with red cloth in progress and skeins of colored yarn", "A loom and partially completed brocade cloth during the weaving process"] },
  "luong-noi-products": { vi: ["Túi xách và vỏ gối thổ cẩm hoa văn đỏ, xanh lá trên nền vải chàm", "Các sản phẩm thổ cẩm được làm ra từ hoạt động dệt của người dân Luống Nọi"], en: ["Brocade bags and cushion covers with red and green motifs on indigo cloth", "Handwoven brocade products made by the people of Luống Nọi"] },
  "luong-noi-motifs": { vi: ["Cận cảnh tấm thổ cẩm hoa văn hình thoi đỏ, xanh lá trên khung cửi", "Cận cảnh hoa văn trên tấm thổ cẩm Luống Nọi: màu sắc, hình khối và cách sắp xếp họa tiết"], en: ["Close-up of brocade with red and green diamond motifs on a loom", "Close-up of the patterns on Luống Nọi brocade: their colors, shapes and arrangement"] },
  "luong-noi-weaver": { vi: ["Người thợ kéo sợi hồng trên khung cửi căng những sợi trắng", "Người thợ đang dệt bên khung cửi tại Luống Nọi"], en: ["A weaver pulling pink yarn at a loom strung with white warp", "A weaver at the loom in Luống Nọi"] },
  "luong-noi-product-detail": { vi: ["Chiếc túi thổ cẩm hoa văn xanh lam, đỏ, xanh lá treo trong tủ kính", "Một sản phẩm thổ cẩm Luống Nọi đã hoàn thiện"], en: ["A brocade bag with blue, red and green motifs hanging in a glass cabinet", "A finished Luống Nọi brocade product"] },
  "luong-noi-product": { vi: ["Chiếc túi thổ cẩm hoa văn ô vuông đỏ, xanh lá và tím, có tua đỏ, đặt trên thanh gỗ khung cửi", "Túi thổ cẩm Luống Nọi với hoa văn truyền thống"], en: ["A brocade pouch with red, green and purple square motifs and red tassels, laid on a loom beam", "A Luống Nọi brocade pouch with traditional motifs"] },
  "luong-noi-raquel": { vi: ["Người phụ nữ nước ngoài mặc áo kẻ sọc ngồi bên khung cửi, tay cầm que tre", "Họa sĩ người Tây Ban Nha Raquel tìm hiểu thổ cẩm tại Luống Nọi"], en: ["A foreign woman in a striped top sitting at a loom, holding a bamboo stick", "Spanish painter Raquel exploring brocade in Luống Nọi"] },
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
    category: "globalJourney", hero: "ha-long", authors: ["dung"], tags: ["heritage", "nature"], publishedAt: "2026-11-26T07:00:00Z", featured: true,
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
    category: "globalJourney", hero: "mu-cang-chai", authors: ["dung"], tags: ["nature"], publishedAt: "2026-11-12T07:00:00Z", featured: true,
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
    category: "globalJourney", hero: "trang-an", authors: ["an"], tags: ["heritage", "nature"], publishedAt: "2026-10-30T07:00:00Z",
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
    category: "globalJourney", hero: "hanoi-old-quarter", authors: ["bich"], tags: ["heritage"], publishedAt: "2026-10-18T07:00:00Z",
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
    category: "globalJourney", hero: "ma-pi-leng", authors: ["dung"], tags: ["nature"], publishedAt: "2026-10-06T07:00:00Z",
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
    category: "globalJourney", hero: "hoi-an-lanterns", authors: ["an"], tags: ["heritage"], publishedAt: "2026-11-28T07:00:00Z", featured: true, oldEnSlug: "hoi-an-at-night",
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
    category: "globalJourney", hero: "hue-meridian-gate", authors: ["chau"], tags: ["heritage"], publishedAt: "2026-11-20T07:00:00Z", featured: true,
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
    category: "globalJourney", hero: "phong-nha", authors: ["an"], tags: ["heritage", "nature"], publishedAt: "2026-11-08T07:00:00Z",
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
    category: "globalJourney", hero: "my-son", authors: ["chau"], tags: ["heritage"], publishedAt: "2026-10-24T07:00:00Z",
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
    category: "globalJourney", hero: "hai-van", authors: ["an"], tags: ["nature"], publishedAt: "2026-10-12T07:00:00Z",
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
    category: "globalJourney", hero: "cai-rang", authors: ["ha"], tags: ["riverLife"], publishedAt: "2026-11-22T07:00:00Z", featured: true,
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
    category: "globalJourney", hero: "saigon-post-office", authors: ["ha"], tags: ["heritage"], publishedAt: "2026-10-28T07:00:00Z",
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
    category: "globalJourney", hero: "tra-su", authors: ["ha"], tags: ["nature", "riverLife"], publishedAt: "2026-09-30T07:00:00Z",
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
    category: "newCurrents", hero: "pho-bo", authors: ["bich", "an"], tags: [], publishedAt: "2026-11-24T07:00:00Z",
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
    category: "newCurrents", hero: "banh-mi", authors: ["ha"], tags: [], publishedAt: "2026-11-16T07:00:00Z",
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
    category: "newCurrents", hero: "giang-cafe", authors: ["bich"], tags: [], publishedAt: "2026-11-02T07:00:00Z",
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
    category: "newCurrents", hero: "bun-bo-hue", authors: ["chau"], tags: [], publishedAt: "2026-10-20T07:00:00Z",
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
    category: "threads", hero: "banh-chung", authors: ["chau"], tags: ["festivals"], publishedAt: "2026-11-18T07:00:00Z", featured: true,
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
    category: "threads", hero: "ao-dai", authors: ["bich"], tags: [], publishedAt: "2026-10-10T07:00:00Z",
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
    category: "firekeeper", hero: "water-puppets", authors: ["chau"], tags: ["crafts"], publishedAt: "2026-11-04T07:00:00Z",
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
    category: "firekeeper", hero: "dong-ho", authors: ["chau"], tags: ["crafts", "festivals"], publishedAt: "2026-10-14T07:00:00Z", featured: true,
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
    category: "roots", hero: "luong-noi-loom", authors: ["khuoiHoa"], tags: ["heritage", "crafts"], publishedAt: "2026-12-06T07:00:00Z", featured: true,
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
  {
    // Khuổi Hoa, bài 2: text and photos from the team's Google Doc.
    category: "roots", hero: "luong-noi-club-loom", authors: ["kimLinh"], tags: ["heritage", "crafts"], publishedAt: "2026-12-07T07:00:00Z",
    vi: {
      title: "Trăm năm dệt nên một nếp làng", slug: "tram-nam-det-nen-mot-nep-lang",
      excerpt: "Từ những khung cửi tự cung tự cấp trong mỗi nếp nhà của đồng bào dân tộc Tày tại xóm Cốc Chủ (xã Hà Quảng, tỉnh Cao Bằng), nghề dệt thổ cẩm truyền thống đã trải qua hành trình hơn 500 năm bền bỉ tiếp nối. Giữa nhịp sống hiện đại, ngọn lửa di sản ấy đang được thắp sáng trở lại từ chính đôi tay và tư duy đổi mới của thế hệ trẻ bản địa.",
      body: [
        { h2: "Khởi nguồn từ nếp sinh hoạt gia đình" },
        "Tại cộng đồng người Tày ở xóm Cốc Chủ, nghề dệt thổ cẩm Luống Nọi - trong tiếng bản địa gọi là “tắm thúc” - xuất hiện từ bao đời nay như một nhu cầu thiết yếu của đời sống. Theo tư liệu văn hóa địa phương, trước khi trở thành hàng hóa giao thương, những tấm vải thổ cẩm do phụ nữ trong làng tự tay trồng bông, kéo sợi, nhuộm chàm tự nhiên và dệt nên chủ yếu phục vụ sinh hoạt gia đình. Từ trang phục thường nhật, chăn gối cho đến các vật dụng trọng đại trong lễ cưới, lễ hội Lồng Tồng hay các nghi lễ tâm linh, tất cả đều mang dấu ấn tinh xảo của khung cửi.",
        "Suốt nhiều thập kỷ, nghề dệt được duy trì bền bỉ theo phương thức truyền nghề trực tiếp trong từng nếp nhà. Các bà, các mẹ cầm tay chỉ việc, truyền lại kinh nghiệm cho con cháu thông qua quan sát và thực hành hằng ngày. Không có bất kỳ bản vẽ nào sẵn có, toàn bộ khoảng 20 hệ thống hoa văn đặc trưng đều nằm trọn trong trí nhớ và sự tính toán chuẩn xác của người phụ nữ Tày. Nhờ vậy, khung cửi không chỉ tạo ra vật dụng che chắn mà còn trở thành thước đo sự khéo léo, góp phần định hình nếp sống và bản sắc văn hóa của người Tày vùng biên viễn.",
        "Là thế hệ thứ tư tiếp nối truyền thống gia đình với 52 năm gắn bó bên khung cửi, Nghệ nhân Ưu tú Nông Thị Thược (65 tuổi, xóm Cốc Chủ) khẳng định giá trị cốt lõi của nghề: “Nghề dệt này rất có giá trị bởi từ thời xưa các cụ đã để lại. Đến đời con cháu hiện nay càng cần phải lưu giữ để nghề tồn tại mãi mãi về sau”.",
        { h2: "Thách thức trước làn sóng công nghiệp hóa" },
        "Dòng chảy lịch sử của nghề dệt Luống Nọi không chỉ có những giai đoạn hưng thịnh. Theo ghi nhận tại địa phương, từng có thời kỳ hầu hết các hộ gia đình trong xóm đều đỏ lửa nhuộm chàm và rộn ràng tiếng thoi đưa. Tuy nhiên, bước vào giai đoạn kinh tế thị trường, sự xuất hiện ồ ạt của các sản phẩm dệt may công nghiệp đã tạo ra sức ép lớn đối với nghề thủ công truyền thống.",
        "Vải in hoa văn sản xuất hàng loạt tại các nhà máy có giá thành rẻ, mẫu mã đa dạng và thời gian cung ứng nhanh chóng. Trong khi đó, một tấm thổ cẩm Luống Nọi dệt tay lại đòi hỏi quy trình công phu, tiêu tốn nhiều thời gian và công sức của người thợ. Sự thay đổi trong thói quen tiêu dùng khiến nhiều gia đình dần rời xa khung cửi để chuyển sang các công việc khác mang lại thu nhập tức thì hơn.",
        "Chia sẻ về giai đoạn chuyển mình đầy trăn trở này, Nghệ nhân Ưu tú Nông Thị Thược cho biết bài toán nan giải nhất của người làm nghề hiện nay là đầu ra thị trường. “Nếu làm ra số lượng lớn thì cần có thị trường rộng mở mới có thể bao tiêu hết. Hiện tại, việc tiêu thụ chủ yếu dừng lại ở phạm vi nội địa nên còn nhiều hạn hẹp, chưa thể vươn rộng ra thị trường quốc tế”, bà Thược bộc bạch.",
        "Từ một nghề mang tính tự cung tự cấp, “tắm thúc” tại xóm Cốc Chủ buộc phải bước vào cuộc cạnh tranh khốc liệt của thị trường, đòi hỏi sự thay đổi về tư duy sản xuất và tìm kiếm hướng đi mới để không bị mai một.",
        { h2: "Thế hệ trẻ tiếp lửa di sản trong dòng chảy mới" },
        "Dấu mốc quan trọng khẳng định sức sống của nghề dệt địa phương diễn ra vào năm 2023, khi nghề thủ công truyền thống dệt thổ cẩm Luống Nọi của người Tày tại xã Hà Quảng chính thức được Bộ Văn hóa, Thể thao và Du lịch đưa vào Danh mục Di sản văn hóa phi vật thể quốc gia. Danh hiệu này không chỉ tôn vinh giá trị lịch sử của làng nghề mà còn tạo cú hích mạnh mẽ để cộng đồng bản địa, đặc biệt là lớp trẻ, nhìn nhận lại giá trị kho tàng văn hóa ngay trên chính quê hương mình.",
        "Những năm gần đây, với sự hỗ trợ của chính quyền địa phương và tâm huyết của các nghệ nhân đi trước, nhiều lớp truyền dạy nghề đã được mở ra ngay tại xóm Cốc Chủ. Không chỉ dừng lại ở việc học kỹ thuật luồn sợi, tạo hoa văn, thanh thiếu niên trong bản còn được lắng nghe những câu chuyện văn hóa gắn với từng tấm vải của dân tộc mình. Đáng mừng hơn, nhiều bạn trẻ sau khi thành thạo tay nghề đã bắt đầu mang tư duy năng động của thời đại mới để thổi luồng sinh khí cho khung cửi truyền thống.",
        "Chị Nông Thị Thanh Mai (22 tuổi) - một trong những học viên trẻ tích cực gắn bó với xưởng dệt tại xóm Cốc Chủ - chia sẻ rằng ban đầu việc làm quen với khung cửi đòi hỏi sự kiên nhẫn rất lớn, bởi chỉ cần sai một nhịp sợi là hỏng cả mảng hoa văn. “Thế nhưng càng làm, tôi càng thấy tự hào vì mỗi tấm vải không chỉ là sản phẩm thủ công mà còn gói ghém cả ký ức, bản sắc của người Tày. Chúng tôi mong muốn từ kỹ thuật truyền thống của các bà, các mẹ, người trẻ có thể sáng tạo thêm nhiều mẫu mã nhỏ gọn, tiện dụng như túi xách, khăn choàng hay phụ kiện du lịch, đồng thời tận dụng mạng xã hội để giới thiệu thổ cẩm Luống Nọi tới bạn bè khắp nơi”, chị Mai bày tỏ.",
        "Sự nhập cuộc của người trẻ cũng chính là mảnh ghép quan trọng giúp hiện thực hóa định hướng phát triển bền vững của địa phương. Song song với việc giữ gìn các sản phẩm truyền thống, thổ cẩm Luống Nọi đang từng bước được đa dạng hóa mẫu mã, ứng dụng linh hoạt vào đời sống đương đại và kết nối chặt chẽ với tuyến du lịch Công viên địa chất toàn cầu UNESCO Non nước Cao Bằng. Khi người trẻ có thể sống được bằng nghề và tự hào khẳng định bản sắc dân tộc qua từng sản phẩm sáng tạo, khoảng cách thế hệ bên khung cửi dần được thu hẹp.",
        "Hành trình trăm năm của nghề dệt Luống Nọi là minh chứng cho sức bền của văn hóa truyền thống trước những biến thiên của thời đại. Để nếp nghề không đứt đoạn, sự đồng hành của các cấp quản lý trong việc mở rộng thị trường tiêu thụ cùng ý thức gìn giữ của cộng đồng bản địa sẽ là chìa khóa giúp tiếng thoi đưa tiếp tục ngân vang trong tương lai.",
      ],
    },
    en: {
      title: "Centuries of Weaving a Village Tradition", slug: "centuries-of-weaving-a-village-tradition",
      excerpt: "From self-sufficient looms in every Tày ethnic household in Cốc Chủ hamlet (Hà Quảng commune, Cao Bằng province), traditional brocade weaving has endured an unbroken journey of more than 500 years. Amid modern life, that heritage flame is being rekindled through the hands and innovative mindset of the local younger generation.",
      body: [
        { h2: "Rooted in Family Life" },
        "Within the Tày community in Cốc Chủ hamlet, the Luống Nọi brocade weaving craft—known in the local language as tắm thúc—has existed for generations as an essential need of daily life. According to local cultural records, before becoming a commercial commodity, brocade fabrics—for which village women grew cotton, spun yarn, dyed with natural indigo, and wove by hand—primarily served household needs. From everyday attire and bedding to ceremonial items for weddings, the Lồng Tồng Festival, and spiritual rituals, all bore the refined imprint of the loom.",
        "For decades, the craft was steadfastly maintained through direct, hands-on transmission within each household. Grandmothers and mothers guided their daughters and granddaughters step by step, passing down experience through daily observation and practice. Without any pre-drawn patterns, all roughly 20 characteristic pattern systems were held entirely in the memory and precise calculations of Tày women. As a result, the loom not only produced protective garments and coverings, but also became a measure of skill, helping shape the way of life and cultural identity of the Tày people in the borderlands.",
        "Representing the fourth generation continuing her family’s tradition with 52 years dedicated to the loom, Outstanding Artisan Nông Thị Thược (65 years old, Cốc Chủ hamlet) affirms the craft’s core value: “This weaving craft is deeply valuable because it was passed down by our ancestors from long ago. In our children’s and grandchildren’s generation today, it is even more vital to preserve it so the craft endures forever.”",
        { h2: "Challenges Amid the Wave of Industrialization" },
        "The historical flow of Luống Nọi weaving has not only seen periods of prosperity. According to local accounts, there was once a time when nearly every household in the hamlet kept indigo dye fires burning and echoed with the lively clack of shuttles. However, upon entering the market economy, the massive influx of industrial textiles placed immense pressure on traditional handicrafts.",
        "Mass-produced printed fabrics from factories offer low prices, diverse designs, and rapid supply. In contrast, a handwoven Luống Nọi brocade demands an elaborate process that consumes considerable time and effort from the weaver. Shifting consumer habits led many families to gradually step away from the loom in favor of other jobs offering more immediate income.",
        "Sharing her thoughts on this anxious period of transition, Outstanding Artisan Nông Thị Thược noted that the toughest challenge facing weavers today is market access. “If we produce in large quantities, we need a broad market to sell everything. At the moment, consumption is mostly limited to the domestic market, so it remains quite narrow and has not yet expanded to international markets,” Ms. Thược confided.",
        "From a self-sufficient craft, tắm thúc in Cốc Chủ hamlet has been forced to enter fierce market competition, demanding a shift in production mindset and new directions to avoid fading away.",
        { h2: "The Younger Generation Carries the Heritage Torch Forward" },
        "A major milestone affirming the vitality of the local weaving craft came in 2023, when the traditional Tày brocade weaving craft of Luống Nọi in Hà Quảng commune was officially inscribed by the Ministry of Culture, Sports and Tourism into the National Intangible Cultural Heritage List. This recognition not only honors the craft village’s historical value, but also provides a powerful impetus for the indigenous community—especially young people—to reappraise the cultural treasure right in their own homeland.",
        "In recent years, with support from local authorities and the dedication of veteran artisans, many craft-transmission classes have been opened right in Cốc Chủ hamlet. Rather than stopping at learning how to thread yarn and form patterns, local youths also listen to the cultural stories tied to each piece of their people’s cloth. Encouragingly, once proficient in the craft, many young people have begun bringing the dynamic mindset of a new era to breathe fresh vitality into the traditional loom.",
        "Nông Thị Thanh Mai (22 years old)—one of the active young trainees committed to the weaving workshop in Cốc Chủ hamlet—shared that getting acquainted with the loom initially demanded tremendous patience, as a single misplaced thread could ruin an entire section of pattern. “Yet the more I weave, the prouder I feel, because every piece of cloth is not merely a handmade product—it holds the memory and identity of the Tày people. Building on the traditional techniques of our grandmothers and mothers, we young people hope to create more compact, practical designs such as handbags, scarves, or travel accessories, while leveraging social media to introduce Luống Nọi brocade to friends everywhere,” Mai expressed.",
        "The engagement of young people is also a crucial piece in realizing the locality’s sustainable development orientation. Alongside preserving traditional items, Luống Nọi brocade is gradually diversifying its designs, finding flexible applications in contemporary life, and linking closely with the tourism route of the Non Nước Cao Bằng UNESCO Global Geopark. When young people can earn a living from the craft and proudly affirm their ethnic identity through each creative product, the generational gap at the loom steadily narrows.",
        "The centuries-long journey of Luống Nọi weaving stands as testimony to the resilience of traditional culture amid changing times. To keep the craft’s thread unbroken, the companionship of management authorities in expanding consumer markets, together with the indigenous community’s commitment to preservation, will be the key to ensuring the shuttle’s rhythm continues to resonate into the future.",
      ],
    },
  },
  {
    // Khuổi Hoa, bài 3: text and photos from the team's Google Doc.
    category: "threads", hero: "luong-noi-shuttle", authors: ["khuoiHoa"], tags: ["heritage", "crafts"], publishedAt: "2026-12-08T07:00:00Z",
    vi: {
      title: "Cao Bằng: cách người Tày gửi ký ức văn hóa vào từng hoa văn thổ cẩm", slug: "cao-bang-cach-nguoi-tay-gui-ky-uc-van-hoa-vao-tung-hoa-van-tho-cam",
      excerpt: "Không có bản vẽ sẵn hay máy móc hỗ trợ, những tấm thổ cẩm ở xóm Cốc Chủ (xã Hà Quảng, tỉnh Cao Bằng) thành hình trọn vẹn từ đôi tay cần mẫn và trí nhớ tinh tường của người phụ nữ Tày. Đi qua bốn công đoạn công phu từ se sợi đến đưa thoi, từng đường chỉ đã kết tinh thành diện mạo và bản sắc của một nghề thủ công truyền thống.",
      body: [
        { h2: "Từ sợi bông thô đến đường chỉ đầu tiên" },
        "Một tấm thổ cẩm hoàn chỉnh không bắt đầu từ những mảng màu rực rỡ trên mặt vải, mà khởi nguồn từ những sợi bông nhỏ bé được chuẩn bị qua nhiều công đoạn nối tiếp. Ở xóm Cốc Chủ, Cao Bằng, hành trình ấy đi qua từng vòng quay sợi, những thanh tre trên khung dệt và nhịp thoi đưa đều đặn. Mỗi bước đều cần sự tỉ mỉ, kiên nhẫn cùng kinh nghiệm tích lũy qua thời gian của người phụ nữ Tày.",
        "Hành trình dệt thổ cẩm bắt đầu từ công đoạn quay sợi. Những nắm bông thô được đưa vào guồng quay thủ công làm từ gỗ và tre, gồm vòng quay, tay quay và trục giữ sợi. Người thợ mắc bông vào trục, một tay giữ và kéo sợi, tay còn lại đều đặn điều khiển vòng quay từ trái sang phải. Theo từng chuyển động tròn, sợi bông dần được kéo căng và se xoắn lại thành những sợi chỉ mảnh nhưng chắc.",
        { image: "luong-noi-spinning" },
        "Vòng quay nối tiếp vòng quay, đôi tay người phụ nữ Tày đều đặn giữ và điều chỉnh sợi. Chỉ cần lực kéo thiếu ổn định hoặc nhịp tay vội vàng, sợi dễ bị rối hoặc đứt giữa chừng. Những sợi bông đạt độ đều và dẻo dai sau khi quay sẽ được chuẩn bị cho các bước tiếp theo của quy trình.",
        { h2: "Mắc khung – sắp từng đường sợi" },
        "Sau khi chuẩn bị sợi, người thợ chuyển sang công đoạn mắc khung. Đây là bước mắc dàn sợi và luồn sợi qua các khâu tấm, sắp xếp chúng theo trật tự cần thiết trước khi bắt đầu dệt.",
        "Trên khung, từng đường sợi được căng và bố trí ngay ngắn. Người thợ vừa quan sát, vừa điều chỉnh để các sợi nằm đúng vị trí, tạo thành hệ thống liên kết chặt chẽ. Những đường sợi song song trải dài trên khung, tạo nên phần nền ban đầu của tấm vải. Dù chưa xuất hiện hoa văn, đây lại là công đoạn quan trọng, đặt nền tảng cho toàn bộ quá trình dệt phía sau.",
        { image: "luong-noi-warping" },
        { h2: "Tạo hình hoa văn trên Khau slung" },
        "Nếu mắc khung tạo nên nền tảng cho tấm vải thì tạo hoa văn là công đoạn thể hiện rõ nét sự khéo léo và óc sáng tạo của người dệt. Sáu màu len chủ đạo gồm xanh, đỏ, vàng, tím, trắng và đen được phối hợp với các sắc độ đậm, nhạt, tạo nên bảng màu đa dạng cho sản phẩm.",
        "Để tạo hoa văn, người thợ sử dụng các que tre trên Khau Slung, sắp xếp chúng theo trình tự đã định trước nhằm bố trí hệ thống sợi. Từng thao tác đòi hỏi sự tỉ mỉ và khả năng ghi nhớ thứ tự, bởi cách sắp đặt này quyết định vị trí và sự kết hợp của các sợi trong quá trình dệt.",
        { image: "luong-noi-khau-slung" },
        { h2: "Nhịp thoi đưa, dệt nên mặt vải" },
        "Khi các công đoạn chuẩn bị hoàn tất, tấm thổ cẩm bắt đầu thành hình trên khung cửi. Người thợ sử dụng “thầu” (hay còn gọi là thoi dệt), để đưa sợi theo chiều ngang, đan xen với hệ thống sợi đã được bố trí trên khung.",
        { image: "luong-noi-shuttle" },
        "Đôi tay người thợ liên tục điều khiển thoi, đưa sợi ngang luồn qua hệ thống sợi dọc. Mỗi lượt đưa thoi lại tạo thêm một đường dệt, từng chút một làm dày mặt vải. Người phụ nữ vừa thao tác vừa quan sát, điều chỉnh vị trí các sợi để bảo đảm chúng đan xen đúng trình tự. Ở những phần có hoa văn, việc phối hợp các màu sợi càng đòi hỏi sự tập trung và chính xác.",
        { image: "luong-noi-weaving-hands" },
        "Những lượt thoi nối tiếp nhau, đưa các sợi chỉ rời rạc dần kết nối thành một mặt vải thống nhất. Từ những đường nét đầu tiên đến các mảng hoa văn hiện rõ, thành quả của quá trình chuẩn bị công phu dần hiện hình dưới đôi tay người thợ. Nhịp dệt có thể lặp lại qua nhiều lượt, nhưng mỗi thao tác đều cần sự kiên nhẫn và thuần thục được tích lũy qua thời gian.",
        { h2: "Từ sợi chỉ đến dấu ấn văn hóa" },
        { image: "luong-noi-brocade" },
        "Từ quay sợi, mắc khung đến tạo hoa văn và dệt vải, mỗi công đoạn đều góp phần làm nên diện mạo của tấm thổ cẩm. Nếu quay sợi đòi hỏi sự khéo léo, mắc khung cần độ chính xác thì tạo hoa văn thể hiện trí tưởng tượng, còn dệt vải là sự kết hợp giữa kỹ thuật và nhịp điệu lao động.",
        "Một tấm thổ cẩm hoàn chỉnh không chỉ là thành quả của đôi tay cần mẫn, mà còn chứa đựng tri thức và kinh nghiệm thủ công được tích lũy qua thời gian. Từ cách chuẩn bị sợi, sắp đặt khung dệt đến phối màu, tạo hình hoa văn, người phụ nữ Tày đã gửi gắm vào từng đường dệt dấu ấn sáng tạo và bản sắc văn hóa của cộng đồng.",
      ],
    },
    en: {
      title: "Cao Bằng: How the Tày People Weave Cultural Memory into Every Brocade Pattern", slug: "cao-bang-how-the-tay-people-weave-cultural-memory-into-every-brocade-pattern",
      excerpt: "Without pre-drawn patterns or mechanical assistance, the brocade textiles in Cốc Chủ hamlet (Hà Quảng commune, Cao Bằng province) take shape entirely from the diligent hands and sharp memory of Tày women. Passing through four elaborate stages from spinning thread to throwing the shuttle, every strand crystallizes into the form and identity of a traditional handicraft",
      body: [
        { h2: "From Raw Cotton to the First Thread" },
        "A finished piece of brocade does not begin with vivid blocks of color across the cloth; it originates from tiny cotton fibers prepared through a sequence of connected stages. In Cốc Chủ hamlet, Cao Bằng, that journey moves through every turn of the spinning wheel, the bamboo rods on the loom, and the steady rhythm of the shuttle. Every step requires meticulous care, patience, and experience accumulated over time by Tày women.",
        "The brocade weaving journey begins with spinning. Handfuls of raw cotton are fed into a manual spinning wheel crafted from wood and bamboo, consisting of a wheel, a crank handle, and a spindle to hold the fiber. The weaver attaches the cotton to the spindle, holding and drawing out the fiber with one hand while steadily turning the wheel from left to right with the other. With each circular motion, the cotton fibers are gradually stretched and twisted into fine yet sturdy threads.",
        { image: "luong-noi-spinning" },
        "Turn after turn, the Tày woman’s hands steadily hold and regulate the yarn. Should the pulling tension waver or the hand’s rhythm hurry, the thread easily tangles or snaps mid-spin. Cotton threads that achieve uniform thickness and suppleness after spinning are then readied for the subsequent steps of the process.",
        { h2: "Warping the Loom – Arranging Every Strand" },
        "Once the yarn is prepared, the weaver moves on to warping the loom. This stage involves stringing the warp threads and passing them through the heddles, arranging them in the precise order required before weaving begins.",
        "On the loom, every strand is pulled taut and aligned neatly. The weaver observes closely while adjusting each thread into its exact position, forming a tightly structured system. Parallel threads stretch across the loom, creating the initial foundation of the cloth. Though no patterns have yet appeared, this is a vital stage that lays the groundwork for the entire weaving process to follow.",
        { image: "luong-noi-warping" },
        { h2: "Shaping Patterns on the Khau Slung" },
        "If warping establishes the fabric’s foundation, pattern-making is the stage that vividly showcases the weaver’s dexterity and creative imagination. Six primary yarn colors—green, red, yellow, purple, white, and black—are combined in varying light and dark shades, creating a rich palette for each piece.",
        "To form the motifs, the weaver uses bamboo sticks on the Khau Slung, arranging them in a predetermined sequence to organize the yarn system. Each movement demands precision and the ability to memorize the exact order, as this arrangement dictates the placement and interplay of threads during weaving.",
        { image: "luong-noi-khau-slung" },
        { h2: "The Rhythm of the Shuttle, Weaving the Fabric" },
        "Once the preparatory stages are complete, the brocade begins to take shape on the loom. The weaver uses the thầu (the weaving shuttle) to pass weft threads horizontally, interlacing them with the warp system arranged on the loom.",
        { image: "luong-noi-shuttle" },
        "The weaver’s hands continuously guide the shuttle, passing the horizontal weft through the vertical warp threads. Each throw of the shuttle adds another woven line, gradually building the density of the fabric. Working and watching at once, the woman adjusts thread positions to ensure they interlace in the proper sequence. In patterned sections, coordinating the colored threads demands even greater focus and accuracy.",
        { image: "luong-noi-weaving-hands" },
        "Successive passes of the shuttle gradually bind separate strands into a unified textile. From the first outlines to clearly defined patterned sections, the fruit of painstaking preparation emerges beneath the weaver’s hands. Though the weaving rhythm repeats over countless passes, every motion relies on patience and mastery honed over time.",
        { h2: "From Thread to Cultural Imprint" },
        { image: "luong-noi-brocade" },
        "From spinning and warping to pattern-making and weaving, every stage contributes to the character of a brocade textile. If spinning demands dexterity and warping requires precision, pattern-making reflects imagination, while weaving unites technical skill with the cadence of labor.",
        "A completed piece of brocade is not merely the product of diligent hands; it embodies craft knowledge and experience accumulated over generations. Through the way she prepares the yarn, sets up the loom, blends colors, and shapes patterns, the Tày woman weaves her creative imprint and her community’s cultural identity into every line of cloth.",
      ],
    },
  },
  {
    // Khuổi Hoa, bài 4: text and photos from the team's Google Doc.
    category: "threads", hero: "luong-noi-motifs", authors: ["kimLinh"], tags: ["heritage", "crafts"], publishedAt: "2026-12-09T07:00:00Z",
    vi: {
      title: "Nét độc đáo trong hoa văn thổ cẩm Luống Nọi", slug: "net-doc-dao-trong-hoa-van-tho-cam-luong-noi",
      excerpt: "Trên những tấm thổ cẩm của đồng bào Tày (xóm Cốc Chủ, xã Hà Quảng, tỉnh Cao Bằng), hoa văn không đơn thuần là yếu tố thẩm mỹ mà là một hệ thống ký hiệu văn hóa gắn chặt với phong tục và đời sống tinh thần bản địa. Trong bối cảnh di sản ngày càng thu hút sự quan tâm của giới nghiên cứu quốc tế và thị trường sáng tạo đương đại, việc giải mã và bảo toàn nguyên vẹn tầng ý nghĩa phía sau mỗi hoa văn trở thành yêu cầu cốt lõi để bản sắc dân tộc không bị biến dạng.",
      body: [
        { h2: "Hệ thống ký hiệu lưu giữ ký ức và phong tục cộng đồng" },
        "Tại cộng đồng người Tày ở xóm Cốc Chủ - nơi nằm trong vùng Công viên địa chất toàn cầu UNESCO Non nước Cao Bằng - nghề dệt thổ cẩm truyền thống Luống Nọi (tiếng bản địa gọi là “tắm thúc”) là kết tinh từ kỹ năng thủ công tinh xảo và tri thức dân gian tích lũy qua nhiều thế hệ. Khác với cách tiếp cận thuần túy về màu sắc hay đường nét trang trí bên ngoài, trong đời sống truyền thống của người Tày, từng hoa văn dệt trên vải đều gắn với những quy ước văn hóa và hoàn cảnh sử dụng nghiêm ngặt.",
        "Nghệ nhân Ưu tú Nông Thị Thược (65 tuổi, người có 52 năm gắn bó với khung cửi tại Luống Nọi) cho biết, trên nền vải thổ cẩm truyền thống của người Tày lưu giữ hệ thống hoa văn phong phú nhưng có cấu trúc riêng biệt: “Trên nền vải thổ cẩm tất nhiên có rất nhiều loại hoa văn, nhưng có 20 loại hoa văn đặc trưng. Nó có ý nghĩa vừa tâm linh, vừa bản sắc văn hóa của ngày cưới, ngày hỉ đều có trên nền vải thổ cẩm hết.” Theo bà Thược, hoa văn dành cho lễ hội, ngày cưới hay các nghi lễ tâm linh đều mang thông điệp riêng, đòi hỏi người dệt phải phân định rạch ròi và tuyệt đối không tùy tiện pha trộn.",
        "Phân tích dưới góc độ nghiên cứu văn hóa dân tộc thiểu số, Tiến sĩ Lý Viết Trường nhận định thổ cẩm của người Tày là phương tiện phản chiếu tri thức xã hội và nhân sinh quan của cộng đồng. Thông qua các mô-típ hình học cổ xưa như hình quả trám, hình vuông, hình tròn hay hình tượng cây cối, hoa quả, người Tày gửi gắm tư duy về thế giới tự nhiên, trời đất cũng như quan niệm về thế giới siêu nhiên - “mường trời, mường then”. Không chỉ phục vụ nhu cầu sinh hoạt, mỗi tấm vải còn là vật phẩm lưu giữ đạo lý và ký ức gia đình - tiêu biểu như tấm “khăn khô ướt” người mẹ Tày trao tặng con gái trong ngày xuất giá, nhắc nhở con cháu về công ơn dưỡng dục và sợi dây gắn kết với cội nguồn.",
        "Bởi vậy, việc tiếp cận hoa văn thổ cẩm Tày không thể tách rời khỏi môi trường văn hóa đã sản sinh ra nó; mọi ý nghĩa biểu tượng chỉ được lý giải chính xác khi đặt trong chính bối cảnh phong tục của người Tày.",
        { h2: "Tri thức tạo hình nằm trong trí nhớ, không nằm trên bản vẽ" },
        "Một đặc điểm làm nên giá trị độc bản của hoa văn thổ cẩm Luống Nọi nằm ở phương thức tạo tác. Theo lời kể của Nghệ nhân Ưu tú Nông Thị Thược, toàn bộ quá trình dệt hoa văn của người Tày không dựa trên bất kỳ bản vẽ mẫu hay sơ đồ hướng dẫn nào có sẵn trên giấy. Người thợ phải tự hình dung bố cục trong đầu, tính toán số lượng sợi chỉ và nhịp luồn sợi sao cho các chi tiết đối xứng, trùng khớp chuẩn xác ngay trên khung cửi.",
        "“Cái khó khăn nhất là tạo hoa văn. Để tạo nên một bông hoa trên vải, người nghệ nhân phải có ý tưởng thật cao mới làm được, bởi nó không theo bài bản, không bản vẽ nào hết. Mọi thứ phải nằm trong ý tưởng của mình hết, lên hoa văn phải trùng khớp thì mới tạo nên giá trị riêng của thổ cẩm Cao Bằng”, bà Thược chia sẻ.",
        "Thực tế này cho thấy tri thức tạo hình hoa văn của người Tày không tồn tại dưới dạng văn bản tĩnh, mà được lưu giữ sống động trong trí nhớ thị giác và kỹ năng thực hành của người nghệ nhân. Nhìn thấy một hoa văn đã hoàn thiện và tự tay kiến tạo nên hoa văn ấy từ những sợi chỉ rời rạc là hai tầng trải nghiệm hoàn toàn khác nhau. Kỹ năng ấy khó có thể chuẩn hóa thành công thức sản xuất hàng loạt, bởi ẩn sau từng nhịp thoi đưa là sự tích lũy của hàng chục năm quan sát, thực hành và cảm nhận văn hóa bản địa.",
        { h2: "Giữ nguyên giá trị nguyên bản trong dòng chảy giao lưu và sáng tạo" },
        "Ngày nay, sức hấp dẫn của di sản dệt thủ công Việt Nam đã vượt ra khỏi không gian bản làng, thu hút sự quan tâm của giới nghiên cứu quốc tế lẫn lĩnh vực sáng tạo đương đại. Trong chuyến nghiên cứu 3 tháng về hàng dệt may truyền thống Việt Nam theo học bổng Erasmus của Liên minh Châu Âu, bà Raquel - họa sĩ, nhà nghiên cứu người Tây Ban Nha - bày tỏ sự trân trọng đối với giá trị di sản phi vật thể của nghề dệt thủ công Việt Nam: “Tôi rất quan tâm đến loại vải thổ cẩm mà người phụ nữ này làm ra, tôi cũng rất thích kỹ thuật nhuộm chàm cũng như các hình vẽ và hoa văn tạo hình bằng sáp ong.” Dù mối quan tâm của nhà nghiên cứu bao quát nhiều kỹ thuật dệt nhuộm truyền thống khác nhau tại Việt Nam, góc nhìn từ một học giả quốc tế cho thấy sức hút bền bỉ của những tri thức thủ công bản địa trước làn sóng công nghiệp hóa.",
        "Tuy nhiên, khi hoa văn truyền thống được đưa ra khỏi không gian sinh hoạt gốc để quảng bá rộng rãi hoặc ứng dụng vào các sản phẩm thiết kế hiện đại, bài toán đặt ra là làm thế nào để giữ trọn ý nghĩa văn hóa ban đầu, tránh tình trạng giản lược hay biến dạng giá trị nguyên bản.",
        "Theo Tiến sĩ Lý Viết Trường, việc phát triển thổ cẩm thành các sản phẩm mang hơi thở thời đại là hướng đi cần thiết để văn hóa truyền thống gắn liền với sinh kế và phát triển bền vững. Song ông lưu ý nguy cơ “lai căng” hoặc làm sai lệch tính thiêng nếu người làm sáng tạo bóc tách hoa văn một cách tùy tiện mà thiếu hiểu biết về cội nguồn. Ông dẫn chứng bài học từ chiếc khăn piêu của người Thái - vốn là tín vật tình yêu thiêng liêng dùng để đội đầu, nhưng từng có trường hợp do thiếu tìm hiểu nên bị sử dụng sai mục đích, vô tình làm giảm giá trị biểu tượng vốn có. Với thổ cẩm người Tày cũng vậy, mỗi hoa văn vốn có vị trí và quy tắc ứng xử riêng; nếu chỉ cắt ghép hình họa như một yếu tố trang trí bề mặt mà bỏ qua ngữ cảnh văn hóa, những ký hiệu giàu chiều sâu của cộng đồng rất dễ bị tách rời khỏi hồn cốt ban đầu.",
        "Đồng quan điểm này từ góc nhìn kiến trúc và thiết kế ứng dụng, Kiến trúc sư Vũ Duy Hoàng nhấn mạnh rằng việc khai thác chất liệu văn hóa dân tộc để sáng tạo sản phẩm mới hay giới thiệu ra quốc tế phải bắt đầu từ sự thấu hiểu chiều sâu thay vì sao chép hình thức bề ngoài: “Câu chuyện đầu tiên chúng ta phải hiểu về sản phẩm, hiểu về giá trị văn hóa chiều sâu của họ mang lại, lối sống cũng như các nét đặc thù của cộng đồng đó. Khi lột tả được câu chuyện trước khi sản phẩm hình thành - tấm vải được tạo ra từ đâu, dân tộc nào làm ra và họ gửi gắm điều gì cho con cháu - thì sản phẩm mới có chiều sâu và chạm tới sự đồng cảm của công chúng.”",
        { h2: "Giải mã hoa văn từ chính tiếng nói của chủ thể văn hóa" },
        "Từ chia sẻ của nghệ nhân và các chuyên gia, có thể thấy hệ thống hoa văn trên thổ cẩm người Tày Luống Nọi chứa đựng nhiều lớp thông tin giá trị về phong tục, tín ngưỡng và ký ức cộng đồng. Tuy nhiên, việc giải mã những ký hiệu ấy đòi hỏi sự thận trọng khoa học: tuyệt đối không suy diễn hay tự ý gán ghép biểu tượng cho từng hình họa nếu thiếu căn cứ xác thực từ chính chủ thể văn hóa và tư liệu điền dã cụ thể.",
        "Trong tiến trình hội nhập và phát huy giá trị di sản hiện nay, bảo tồn hoa văn thổ cẩm không thể chỉ dừng lại ở việc lưu giữ hình ảnh hay mô phỏng họa tiết trên các ấn phẩm truyền thông. Quan trọng hơn cả là phải khảo cứu, ghi chép bài bản tên gọi bản địa, hoàn cảnh sử dụng, kỹ thuật tạo hình và những câu chuyện văn hóa gắn với từng hoa văn thông qua chính lời kể của những nghệ nhân giữ nghề. Khi tiếng nói và tri thức của cộng đồng được đặt ở vị trí trung tâm, mỗi hoa văn thổ cẩm Luống Nọi mới tiếp tục được hiểu đúng, trân trọng và lan tỏa bền vững trong đời sống đương đại.",
      ],
    },
    en: {
      title: "The Distinctive Patterns of Luống Nọi Brocade", slug: "the-distinctive-patterns-of-luong-noi-brocade",
      excerpt: "On the brocade woven by the Tày people in Cốc Chủ hamlet, Hà Quảng commune, Cao Bằng province, motifs are far more than mere decoration. They form a system of cultural symbols closely tied to local customs and spiritual life. As heritage increasingly draws attention from international researchers and the contemporary creative market, decoding and preserving the full meaning behind each motif has become essential to keep ethnic identity from being distorted.",
      body: [
        { h2: "A Symbol System Preserving Community Memory and Customs" },
        "Within the Tày community of Cốc Chủ hamlet—located inside the Non Nước Cao Bằng UNESCO Global Geopark—traditional Luống Nọi brocade weaving (known locally as tam thuc) crystallizes refined craftsmanship and folk knowledge accumulated over generations. Unlike approaches focused purely on color or surface ornament, every pattern woven into traditional Tày cloth is governed by strict cultural conventions and contexts of use.",
        "Meritorious Artisan Nông Thị Thược, 65, who has spent 52 years at the loom in Luống Nọi, notes that traditional Tày brocade holds a rich yet distinctly structured repertoire of motifs. \"Brocade naturally has many patterns, yet there are 20 signature motifs,\" she says. \"They carry spiritual meaning as well as the cultural identity of weddings and celebratory occasions—all of it is present on the brocade.\" According to Ms. Thược, motifs meant for festivals, weddings, or spiritual rituals each convey a distinct message, requiring weavers to draw clear boundaries and never mix them arbitrarily.",
        "Analyzing the craft from an ethnic minority studies perspective, Dr. Lý Viết Trường observes that Tày brocade reflects the community's social knowledge and worldview. Through ancient geometric motifs—such as lozenges, squares, and circles—alongside plant and floral imagery, the Tày express their understanding of nature, heaven and earth, and the supernatural realm of muong troi, muong then. Beyond everyday utility, each piece of cloth preserves family ethics and memory, exemplified by the khan kho uot (a ceremonial cloth gifted by a Tày mother to her daughter upon marriage), reminding descendants of parental sacrifice and their ties to their roots.",
        "Accordingly, approaching Tày brocade motifs cannot be separated from the cultural environment that produced them; symbolic meanings can be interpreted accurately only within the Tày people's own customary context.",
        { h2: "Design Knowledge Lives in Memory, Not on Paper" },
        "What makes Luống Nọi brocade patterns one of a kind is how they are made. According to Meritorious Artisan Nông Thị Thược, the entire Tày weaving process relies on no paper patterns or printed diagrams. Weavers must visualize the layout in their minds, calculating thread counts and shuttle passes so that motifs align with symmetry and precision right on the loom.",
        "\"The hardest part is creating the patterns. To weave a flower into the cloth, an artisan must have a very strong vision, because there are no set templates or drawings,\" Thược shares. \"Everything has to be in your own mind, and the motifs have to line up cleanly to create the distinct value of Cao Bằng brocade.\"",
        "This shows that Tày pattern-making knowledge does not exist as static text, but lives dynamically in the artisan's visual memory and hands-on practice. Seeing a finished pattern and building it from loose threads are two entirely different experiences. That skill resists standardization into mass-production formulas because behind every pass of the shuttle lie decades of observation, practice, and feel for local culture.",
        { h2: "Preserving Authenticity Amid Exchange and Creative Adaptation" },
        "Today, the appeal of Vietnam's handwoven heritage reaches well beyond mountain villages, drawing interest from international scholars and contemporary creative sectors alike. During a three-month research stay on traditional Vietnamese textiles under a European Union Erasmus scholarship, Spanish artist and researcher Raquel expressed appreciation for the intangible heritage value of Vietnamese handweaving. \"I am very interested in the brocade cloth this woman makes, and I also really like the indigo dyeing technique as well as the drawings and patterns formed with beeswax,\" she said. Although her research spans various traditional weaving and dyeing methods across Vietnam, a foreign scholar's perspective underscores the enduring pull of indigenous craft knowledge amid industrialization.",
        "Yet when traditional motifs leave their original living spaces for wider promotion or modern design products, the challenge is keeping their original cultural meaning intact without flattening or distorting authentic value.",
        "Dr. Lý Viết Trường notes that developing brocade into contemporary products is a necessary path to link traditional culture with livelihoods and sustainable development. At the same time, he warns against \"hybridization\" or eroding sacred meaning if creators detach motifs casually without understanding their origins. He points to the lesson of the Thai pieu scarf—a sacred token of love worn on the head—which in some cases was misused due to a lack of research, unintentionally diminishing its symbolic weight. The same holds true for Tày brocade: each motif has its own place and rules of conduct. Simply cutting and pasting graphics as surface decoration while ignoring cultural context easily severs deep community symbols from their core spirit.",
        "Echoing this view from architecture and applied design, architect Vũ Duy Hoàng stresses that drawing on ethnic cultural materials for new products or international outreach must start with deep understanding rather than surface imitation. \"The first story we must understand is about the product—understanding the deep cultural value it brings, the way of life, and the distinctive traits of that community,\" he says. \"When we convey that story before the product takes shape—where the cloth came from, which ethnic group made it, and what they pass down to their children—only then does the product have depth and reach public empathy.\"",
        { h2: "Decoding Motifs Through the Voices of Cultural Bearers" },
        "Insights from artisans and specialists make clear that the motif system on Luống Nọi Tày brocade carries rich layers of information on customs, beliefs, and collective memory. Decoding those symbols, however, calls for scientific care: researchers and creators must not speculate or assign meanings to shapes arbitrarily without verified grounding from cultural bearers and concrete fieldwork.",
        "In today's process of integration and heritage promotion, safeguarding brocade motifs cannot stop at archiving photos or mimicking patterns in media publications. Above all, it requires systematic research and documentation of local names, contexts of use, weaving techniques, and cultural stories tied to each motif through the words of the artisans who keep the craft alive. Only when community voices and knowledge sit at the center can each Luống Nọi brocade motif continue to be understood accurately, respected, and carried forward sustainably in contemporary life.",
      ],
    },
  },
  {
    // Khuổi Hoa, bài 5: text and photos from the team's Google Doc.
    category: "firekeeper", hero: "luong-noi-loom-cloth", authors: ["khuoiHoa"], tags: ["heritage", "crafts"], publishedAt: "2026-12-10T07:00:00Z",
    vi: {
      title: "Chạm vào đời sống mới của làng nghề dệt thổ cẩm Luống Nọi", slug: "cham-vao-doi-song-moi-cua-lang-nghe-det-tho-cam-luong-noi",
      excerpt: "Giữa những đổi thay của đời sống hiện nay, nghề dệt thổ cẩm Luống Nọi vẫn đang được duy trì tại xóm Cốc Chủ, xã Hà Quảng, tỉnh Cao Bằng. Những khung cửi gỗ vẫn đều đặn cất tiếng thoi đưa qua bàn tay người thợ, nhưng lực lượng làm nghề, không gian thực hành và cách người dân sắp xếp thời gian để giữ nghề đã mang một diện mạo hoàn toàn khác trước.",
      body: [
        { h2: "Diện mạo nghề dệt thổ cẩm Luống Nọi hiện nay" },
        "Với đồng bào Tày ở vùng biên viễn Hà Quảng, tấm vải thổ cẩm từng là một phần không thể tách rời của nếp nhà. Từ chiếc địu con, bộ trang phục ngày hội cho đến chiếc chăn, tấm màn trong lễ cưới hỏi của người con gái khi về nhà chồng, tất cả đều đi qua đôi bàn tay cần mẫn của những người phụ nữ bên khung cửi. Nghề dệt khi ấy không chỉ là một kỹ năng thủ công, mà là thước đo sự khéo léo và là nhịp sinh hoạt quen thuộc của hầu hết các gia đình trong bản.",
        "Tuy nhiên, bức tranh ấy nay đã thu hẹp lại đáng kể. Nghề dệt thổ cẩm Luống Nọi không còn hiện diện phổ biến trong từng nếp nhà như trước. Hoạt động dệt và thực hành trọn vẹn các công đoạn truyền thống hiện chủ yếu gắn với gia đình nghệ nhân Nông Thị Thược cùng những truyền nhân được bà trực tiếp cầm tay chỉ việc. Ở không gian ấy, từng quy trình thủ công từ kéo sợi, mắc khung, tạo hoa văn cho đến hoàn thiện mặt vải vẫn được gìn giữ như một mạch nguồn bền bỉ giữa bản làng.",
        "Sự thu hẹp về quy mô bắt nguồn từ những chuyển dịch tất yếu của đời sống kinh tế – xã hội địa phương. Nhiều người dân trong độ tuổi lao động, đặc biệt là lớp trẻ, đã rời bản để tìm kiếm cơ hội việc làm tại các khu công nghiệp, đô thị lớn hoặc những địa phương khác. Khi nguồn thu nhập chính của gia đình gắn với dây chuyền nhà máy và nhịp sống công nghiệp, việc ngồi hàng giờ bên khung cửi không còn là lựa chọn sinh kế chủ đạo. Dệt thổ cẩm dần lùi khỏi vị trí công việc thường nhật của số đông, chỉ còn tập trung ở những người thực sự nặng lòng với nghề và có điều kiện sắp xếp thời gian.",
        { image: "luong-noi-club-loom" },
        { h2: "Nghề dệt giữa guồng quay cuộc sống" },
        "Khi bài toán mưu sinh chiếm phần lớn quỹ thời gian trong ngày, người làm nghề ở Luống Nọi buộc phải tìm cách thích nghi thay vì giữ nguyên phương thức lao động cũ. Những người đi làm ăn xa khó có thể gắn bó thường xuyên với khung cửi; với họ, việc dệt vải chỉ diễn ra vào những ngày nghỉ phép, dịp lễ Tết hoặc những khoảng thời gian ngắn ngủi trở về quê nhà. Ngay cả với những người ở lại địa phương, công việc đồng áng và các hoạt động dịch vụ, làm thuê khác cũng khiến việc dệt thổ cẩm chuyển dịch sang hình thức bán thời gian, tùy thuộc vào lịch sinh hoạt của từng cá nhân.",
        "Trong bối cảnh đó, mô hình sinh hoạt của câu lạc bộ dệt thổ cẩm tại địa phương trở thành điểm tựa quan trọng để kết nối những người còn yêu nghề. Thay vì dệt đơn lẻ trong từng gia đình như xưa, các thành viên câu lạc bộ thường hẹn nhau tập trung vào dịp cuối tuần. Suốt những ngày trong tuần, mỗi người vẫn bận rộn với công việc mưu sinh riêng, chỉ tranh thủ chuẩn bị sợi hoặc dệt từng đoạn ngắn khi rảnh rỗi. Đến cuối tuần, khi gác lại việc riêng, họ mới có điều kiện ngồi lại bên nhau, cùng trao đổi kỹ thuật, chỉnh sửa từng đường hoa văn và duy trì không khí lao động tập thể của làng nghề.",
        { image: "luong-noi-loom-cloth" },
        "Chính sự phân hóa trong cách tham gia đã tạo nên một nhịp vận hành mới cho thổ cẩm Luống Nọi. Người giữ nghề cốt lõi thì duy trì khung cửi đều đặn để truyền dạy và giữ chuẩn kỹ thuật; người bận rộn mưu sinh thì tham gia ngắt quãng, góp phần giữ cho thoi đưa không bị đứt đoạn. Dù thời gian dành cho nghề ít hơn trước, mỗi tấm vải được hoàn thiện hôm nay lại mang thêm giá trị của sự chắt chiu và ý thức tự giác bảo tồn bản sắc văn hóa dân tộc.",
        { image: "luong-noi-products" },
        "Từ một nghề thủ công gắn liền với nhu cầu tự cung tự cấp của cả cộng đồng, dệt thổ cẩm Luống Nọi đang đi qua giai đoạn chuyển mình lặng lẽ nhưng thực tế. Sự tiếp nối của gia đình nghệ nhân Nông Thị Thược, các thế hệ truyền nhân cùng những buổi sinh hoạt cuối tuần của người dân đã giữ cho nghề dệt không rơi vào quên lãng. Giữa guồng quay hiện đại, khung cửi Luống Nọi vẫn hiện diện theo cách phù hợp với điều kiện sống hôm nay – chậm rãi, chắt lọc hơn nhưng vẫn bền bỉ nối dài ký ức văn hóa của vùng đất Hà Quảng.",
      ],
    },
    en: {
      title: "Stepping into the New Rhythm of Luống Nọi Brocade Weaving Village", slug: "stepping-into-the-new-rhythm-of-luong-noi-brocade-weaving-village",
      excerpt: "Amid the shifts of modern life, the Luống Nọi brocade weaving craft continues to endure in Cốc Chủ Hamlet, Hà Quảng Commune, Cao Bằng Province. Wooden looms still click steadily beneath artisans' hands, yet the workforce, practice spaces, and ways villagers carve out time for the craft have taken on an entirely new form.",
      body: [
        { h2: "The Changing Face of Luống Nọi Brocade Today" },
        "For the Tày people in the borderland area of Hà Quảng, handwoven brocade was once an inseparable part of household life. From baby carriers and festival attire to blankets and curtains prepared for a bride's wedding dowry, every piece passed through the diligent hands of women at the loom. Back then, weaving was more than a manual skill; it was a measure of dexterity and the familiar daily rhythm of nearly every family in the village.",
        "Today, however, that picture has narrowed considerably. Luống Nọi brocade weaving is no longer a widespread presence in every household as it once was. Full-scale weaving and the practice of every traditional stage now center largely around the family of artisan Nông Thị Thược and the apprentices she mentors hands-on. Within that space, each manual step—from spinning yarn and warping the loom to forming motifs and finishing the cloth—is preserved like a steady undercurrent running through the village.",
        "This contraction in scale stems from inevitable socio-economic shifts in the locality. Many working-age residents, particularly young people, have left the village to seek jobs in industrial zones, major cities, or other provinces. When a family's primary income is tied to factory assembly lines and industrial schedules, sitting at a loom for hours is no longer a viable main livelihood. Brocade weaving has gradually stepped back from being the daily work of the majority, remaining concentrated among those deeply devoted to the craft who can manage the time to sustain it.",
        { image: "luong-noi-club-loom" },
        { h2: "Weaving Amid the Rush of Modern Livelihoods" },
        "As earning a living takes up most hours of the day, artisans in Luống Nọi have been forced to adapt rather than cling to old labor patterns. Migrant workers can rarely stay regularly attached to the loom; for them, weaving happens only during annual leave, Tet holidays, or brief trips back to their hometown. Even for those who remain in the village, farm work, service jobs, and hired labor have shifted brocade weaving into a part-time pursuit shaped around individual schedules.",
        "Against that backdrop, the local brocade weaving club has become an anchor connecting those who still love the craft. Rather than weaving in isolation inside individual homes as in the past, club members gather on weekends. Throughout the week, each member stays busy with their own livelihood, squeezing in time to prepare yarn or weave short sections whenever a spare moment opens up. Only when the weekend arrives and daily obligations are set aside can they sit together, exchange techniques, refine motif lines, and keep alive the collective working spirit of a craft village.",
        { image: "luong-noi-loom-cloth" },
        "This divergence in participation has created a new operational rhythm for Luống Nọi brocade. Core practitioners maintain their looms steadily to pass down the craft and uphold technical standards, while those busy earning a living participate intermittently, helping ensure the shuttle never comes to a complete halt. Though far less time is devoted to the craft than before, every piece of fabric finished today carries the added weight of quiet dedication and conscious preservation of ethnic cultural identity.",
        { image: "luong-noi-products" },
        "From a manual trade tied to the self-sufficient needs of an entire community, Luống Nọi brocade weaving is undergoing a quiet yet practical transformation. The continuity upheld by artisan Nông Thị Thược's family, younger generations of apprentices, and villagers' weekend gatherings has kept the craft from fading into obscurity. Amid the rush of modernity, the Luống Nọi loom endures in a way suited to contemporary life—slower and more selective, yet steadfastly extending the cultural memory of Hà Quảng.",
      ],
    },
  },
  {
    // Khuổi Hoa, bài 6: text and photos from the team's Google Doc.
    category: "firekeeper", hero: "luong-noi-weaver", authors: ["kimLinh"], tags: ["heritage", "crafts"], publishedAt: "2026-12-11T07:00:00Z",
    vi: {
      title: "Nghệ nhân Nông Thị Thược – người giữ hồn thổ cẩm Luống Nọi", slug: "nghe-nhan-nong-thi-thuoc-nguoi-giu-hon-tho-cam-luong-noi",
      excerpt: "Gắn bó với khung cửi suốt 52 năm, Nghệ nhân Ưu tú Nông Thị Thược (65 tuổi, xóm Cốc Chủ, xã Hà Quảng, tỉnh Cao Bằng) là thế hệ thứ tư tiếp nối nghề dệt thổ cẩm Luống Nọi của người Tày. Dẫu nghề đã được ghi danh Di sản văn hóa phi vật thể quốc gia, trăn trở lớn nhất của bà vẫn là khoảng trống thế hệ kế cận trước nguy cơ đứt gãy tri thức dân gian.",
      body: [
        "Học dệt từ năm 13 tuổi dưới sự chỉ dạy của bà và mẹ, bà Thược gắn bó suốt hơn nửa thế kỷ với nghề dệt thổ cẩm - mà người Tày địa phương gọi là “tắm thúc”. Năm 2025, những cống hiến bền bỉ ấy được ghi nhận khi bà vinh dự nhận danh hiệu Nghệ nhân Ưu tú.",
        "Phía sau niềm tự hào về di sản là câu hỏi day dứt của người nghệ nhân 65 tuổi: Ai sẽ là thế hệ thứ năm ngồi vào khung cửi? Thực tế tại địa phương, số người nắm trọn quy trình thủ công từ trồng bông, kéo sợi, nhuộm chàm đến dệt hoa văn ngày càng ít và đa số đã cao tuổi.",
        { h2: "Nỗi niềm đau đáu phía sau “những tri thức không nằm trên bản vẽ”" },
        "Theo Tiến sĩ Lý Viết Trường (chuyên gia nghiên cứu văn hóa dân tộc thiểu số), thổ cẩm người Tày là kết tinh của tri thức nghề nghiệp và nhân sinh quan tộc người - tiêu biểu như tấm “khăn khô ướt” mẹ trao con gái ngày xuất giá, nhắc nhở đạo lý uống nước nhớ nguồn.",
        "Thế nhưng, hơn 20 hệ thống hoa văn cổ của thổ cẩm Luống Nọi hoàn toàn không có bản vẽ kỹ thuật trên giấy. Bà Thược chia sẻ: “Để tạo nên một bông hoa trên vải rất khó, mọi thứ phải nằm trong ý tưởng và trí nhớ của mình hết, không theo bài bản nào cả. Khi dệt, từng sợi chỉ phải tính toán sao cho hoa văn trùng khớp, cân đối”. Kỹ thuật truyền miệng, qua trí nhớ và đôi tay khiến nguy cơ thất truyền càng lớn khi thiếu lớp trẻ theo học.",
        "Nguyên nhân cốt lõi khiến người trẻ ít mặn mà với khung cửi nằm ở bài toán kinh tế. Trước sức ép của hàng dệt may công nghiệp giá rẻ, thổ cẩm thủ công tốn nhiều công sức đang chật vật về đầu ra. Bà Thược thẳng thắn: “Hiện tại sản phẩm mới chỉ gói gọn trong thị trường nội địa nên sức tiêu thụ còn hạn hẹp, chưa mở rộng ra được nước ngoài. Muốn nghề tồn tại lâu dài và thế hệ trẻ theo nghề thì giá thành sản phẩm phải nâng lên tương xứng với công sức bỏ ra, đầu ra phải ổn định”.",
        "Ở góc nhìn khác, người trẻ không quay lưng với di sản mà tiếp cận qua sáng tạo hiện đại. Bạn Nguyễn Thùy Linh, sinh viên ngành Nội thất (Trường Đại học Kiến trúc Hà Nội), từng đưa họa tiết Tày vào đồ án thiết kế và nhận định: “Người trẻ có thể đưa họa tiết truyền thống vào đời sống qua những hình thức mới mẻ như poster sự kiện âm nhạc hay đồ án nội thất, thời trang để văn hóa dân tộc đi sâu vào tiềm thức thế hệ Gen Z”.",
        "Tuy nhiên, khoảng cách giữa thiết kế họa tiết trên đồ án với việc kiên nhẫn dệt tay không bản vẽ tại Luống Nọi vẫn rất lớn. Thiếu kết nối thực chất, di sản dễ xuất hiện nhiều trên truyền thông nhưng lại vắng bóng người kế nghiệp tại quê nhà.",
        { h2: "Gắn bảo tồn di sản với sinh kế bền vững" },
        "Tiến sĩ Lý Viết Trường cho rằng truyền thống chỉ thực sự sống khi thích ứng với đời sống đương đại và gắn với lợi ích kinh tế của cộng đồng. Có sinh kế vững vàng, người dân và lớp trẻ mới có động lực giữ nghề.",
        "Tại Luống Nọi, chính quyền và nghệ nhân đang mở lớp truyền dạy ngay tại bản, kết hợp xưởng dệt với tuyến du lịch Công viên địa chất toàn cầu UNESCO Non nước Cao Bằng. Trong từng buổi học, bà Thược vừa dạy mắc sợi, dệt hoa văn vừa kể ý nghĩa tâm linh của từng nếp vải.",
        "“Bản thân tôi luôn đau đáu suy nghĩ làm sao để bảo tồn và nâng cao giá trị nghề, lúc nào cũng mong có các thế hệ kế cận sau này, mở ra thật nhiều lớp đào tạo thêm để cho con cháu mai sau giữ được nghề tồn tại lâu dài”, bà Thược bộc bạch.",
        "Sau hơn nửa thế kỷ bên khung cửi, điều bà Thược mong giữ lại nhất không chỉ là những tấm thổ cẩm hoàn mỹ, mà là ngọn lửa nghề tiếp tục sáng trong đôi tay thế hệ mai sau.",
      ],
    },
    en: {
      title: "Artisan Nông Thị Thược: Keeping the Soul of Luống Nọi Brocade Alive", slug: "artisan-nong-thi-thuoc-keeping-the-soul-of-luong-noi-brocade-alive",
      excerpt: "Having spent 52 years at the loom, Meritorious Artisan Nông Thị Thược, 65, of Cốc Chủ hamlet, Hà Quảng commune, Cao Bằng province, represents the fourth generation carrying on the Tày people's Luống Nọi brocade weaving craft. Even though the trade has been inscribed as a National Intangible Cultural Heritage, her deepest concern remains the generational gap threatening a break in folk knowledge.",
      body: [
        "Learning to weave at age 13 under the guidance of her grandmother and mother, Thược has dedicated more than half a century to brocade weaving—known locally among the Tày as tam thuc. In 2025, her decades of perseverance were formally recognized when she was awarded the title of Meritorious Artisan.",
        "Behind the pride in her heritage lies a lingering question for the 65-year-old artisan: Who will become the fifth generation to sit at the loom? Locally, the number of people who master the entire manual process—from growing cotton and spinning yarn to indigo dyeing and weaving intricate patterns—has dwindled, with most remaining practitioners now elderly.",
        { h2: "The Deep Concern Behind \"Knowledge Not Written on Paper\"" },
        "According to Dr. Lý Viết Trường, a specialist in ethnic minority cultural studies, Tày brocade is the crystallization of craft expertise and an ethnic worldview—exemplified by the khan kho uot, a ceremonial cloth a mother presents to her daughter on her wedding day as a reminder of filial gratitude and remembering one's roots.",
        "Yet Luống Nọi brocade's repertoire of more than 20 ancient motif systems exists entirely without technical drawings on paper. \"Creating a single flower on the fabric is very difficult; everything has to reside in your own vision and memory, with no set blueprints,\" Thược shares. \"While weaving, every thread must be calculated so the patterns align symmetrically.\" Because the technique is passed down orally, through memory, and by hand, the risk of the craft disappearing grows sharper without younger apprentices stepping forward.",
        "The core reason young people show little enthusiasm for the loom comes down to economics. Under pressure from cheap, mass-produced industrial textiles, labor-intensive handwoven brocade struggles to find market outlets. \"Right now, our products are confined largely to the domestic market, so sales remain limited and haven't expanded overseas,\" Thược says candidly. \"For the craft to survive long term and attract younger generations, product prices must rise to match the labor invested, and market demand must be stable.\"",
        "From another perspective, young people are not turning their backs on heritage, but rather engaging with it through contemporary creativity. Nguyễn Thùy Linh, an interior design student at Hanoi University of Architectural Design, incorporated Tày motifs into her design project and notes: \"Young people can bring traditional motifs into daily life through fresh formats such as music event posters, interior design, or fashion, allowing ethnic culture to sink naturally into Gen Z's consciousness.\"",
        "Still, a wide gap remains between adapting motifs in design projects and patiently hand-weaving without patterns in Luống Nọi. Without meaningful connection between the two, heritage risks appearing frequently in the media while lacking successors back in its home village.",
        { h2: "Linking Heritage Preservation with Sustainable Livelihoods" },
        "Dr. Lý Viết Trường argues that tradition truly lives only when it adapts to contemporary life and ties directly to community economic interests. With secure livelihoods, local residents and young people gain real incentive to keep the craft alive.",
        "In Luống Nọi, local authorities and artisans are holding training classes right inside the village while linking weaving workshops to tourism routes within the Non Nước Cao Bằng UNESCO Global Geopark. In every session, Thược teaches students how to warp threads and weave motifs alongside the spiritual meaning behind each fold of fabric.",
        "\"I constantly think about how to preserve and elevate the value of this craft,\" Thược confides. \"I always hope for future generations to carry it on, and for many more training classes to open so our descendants can keep this trade alive for the long run.\"",
        "After more than half a century beside the loom, what Thược hopes to preserve most is not merely flawless bolts of brocade, but the flame of craftsmanship burning on in the hands of generations to come.",
      ],
    },
  },
  {
    // Khuổi Hoa, bài 7.1: text and photos from the team's Google Doc.
    category: "newCurrents", hero: "luong-noi-spinning", authors: ["kimLinh"], tags: ["heritage", "crafts"], publishedAt: "2026-12-12T07:00:00Z",
    vi: {
      title: "Thổ cẩm Tày Luống Nọi và bài toán sinh kế giữa thị trường hiện đại", slug: "tho-cam-tay-luong-noi-va-bai-toan-sinh-ke-giua-thi-truong-hien-dai",
      excerpt: "Trước áp lực cạnh tranh từ hàng dệt may công nghiệp giá rẻ, nghề dệt thổ cẩm truyền thống của người Tày ở xóm Cốc Chủ (xã Hà Quảng, tỉnh Cao Bằng) đang nỗ lực tìm hướng đi mới. Gắn kết bảo tồn di sản với du lịch trải nghiệm và mở rộng đầu ra thương mại được xem là chìa khóa để giữ lửa khung cửi.",
      body: [
        { h2: "Thách thức đầu ra trước hàng công nghiệp" },
        "Sự bùng nổ của ngành dệt may công nghiệp đã làm thay đổi căn bản thói quen mua sắm của người tiêu dùng. Các sản phẩm sản xuất hàng loạt chiếm ưu thế tuyệt đối về giá thành rẻ, mẫu mã đa dạng và khả năng cung ứng nhanh. Trong khi đó, mỗi tấm thổ cẩm thủ công của người Tày phải trải qua hàng loạt công đoạn kỳ công từ trồng bông, kéo sợi, nhuộm chàm tự nhiên đến dệt tay trên khung cửi gỗ.",
        "Bà Raquel (Tây Ban Nha) - họa sĩ, nhà nghiên cứu về hàng dệt truyền thống Việt Nam nhận xét: “Tôi thấy đây là công việc rất phức tạp và tốn nhiều thời gian. Hiện nay, ở nhiều khu chợ tôi từng ghé thăm, người ta bày bán phổ biến các loại vải dệt in hoa văn làm sẵn từ nhà máy.”",
        "Dù là góc nhìn chung tại các khu chợ, nhận định này đã chỉ ra thách thức trực diện đối với nghề dệt thủ công: khi người mua có quá nhiều lựa chọn tiện lợi, thổ cẩm truyền thống buộc phải khẳng định được giá trị độc bản để tồn tại.",
        "Từ thực tế làm nghề, Nghệ nhân Ưu tú Nông Thị Thược cho biết rào cản lớn nhất hiện nay chính là đầu ra sản phẩm. Bà chia sẻ: “Nếu làm ra số lượng lớn thì cần thị trường rộng mới bao tiêu hết được. Hiện nay đầu ra mới chỉ gói gọn trong nước, sức tiêu thụ còn hạn hẹp, chưa mở rộng ra được thị trường nước ngoài.”",
        "Khi sản phẩm chưa có đầu ra ổn định, người dân khó lòng sống được bằng nghề. Do đó, mở rộng thị trường không chỉ là bài toán doanh thu, mà là điều kiện tiên quyết để nghề dệt không bị đứt gãy.",
        { h2: "Bảo tồn phải gắn với sinh kế" },
        "Nhận thức rõ công tác bảo tồn không thể chỉ dừng ở việc trưng bày bề nổi, chính quyền xã Hà Quảng đang triển khai nhiều giải pháp nhằm biến di sản thành sinh kế bền vững.",
        "Theo bà Bàng Thị Lan, Phó Chủ tịch UBND xã Hà Quảng, xưởng dệt thổ cẩm Luống Nọi tại xóm Cốc Chủ hiện đã trở thành điểm tham quan, trải nghiệm và mua sắm gắn với tuyến du lịch Công viên địa chất Non nước Cao Bằng. Sản phẩm được quảng bá rộng rãi tới du khách qua mạng xã hội và các hội chợ trong, ngoài tỉnh. Đặc biệt, từ ngày 21 đến 24/11, xã Hà Quảng phối hợp tổ chức các hoạt động trải nghiệm “Không gian văn hóa dệt thổ cẩm Luống Nọi” hưởng ứng Ngày Văn hóa Việt Nam, giúp công chúng tiếp cận trực tiếp quy trình làm ra tấm vải thủ công.",
        "Thời gian tới, địa phương xác định triển khai song song hai nhiệm vụ: giữ nghề và phát triển nghề. Bên cạnh việc mở các lớp truyền dạy kỹ thuật dệt, nhuộm chàm và văn hóa Tày cho thanh thiếu niên, xã khuyến khích người dân đa dạng hóa sản phẩm như khăn, túi, khăn trải bàn, chăn ga, địu... để phù hợp hơn với nhu cầu tiêu dùng. Đồng thời, địa phương đẩy mạnh kết nối với doanh nghiệp, đơn vị lữ hành và nâng cấp xưởng dệt để từng bước xây dựng thành làng nghề.",
        "Tuy nhiên, tính hiệu quả của những định hướng này vẫn cần được kiểm chứng bằng thực tiễn: thị trường mở rộng có mang lại đơn hàng đều đặn hay không, sản phẩm mới có cải thiện thu nhập cho người thợ hay không. Với thổ cẩm Luống Nọi, tương lai của di sản không chỉ nằm ở những sản phẩm trên kệ hàng, mà còn ở việc thế hệ trẻ có thực sự tìm thấy cơ hội lập nghiệp và lựa chọn gắn bó với khung cửi hay không.",
      ],
    },
    en: {
      title: "Luống Nọi Tày Brocade and the Livelihood Equation in Today’s Market", slug: "luong-noi-tay-brocade-and-the-livelihood-equation-in-today-s-market",
      excerpt: "Facing competitive pressure from low-cost industrial textiles, the traditional brocade weaving craft of the Tày people in Cốc Chủ hamlet, Hà Quảng commune, Cao Bằng province, is working to chart a new path. Linking heritage preservation with experiential tourism and expanding commercial outlets is seen as key to keeping the looms running.",
      body: [
        { h2: "Market Challenges Against Industrial Goods" },
        "The boom in industrial textiles has fundamentally shifted consumer shopping habits. Mass-produced goods hold clear advantages in low prices, varied designs, and fast supply. Meanwhile, each handwoven piece of Tày brocade goes through demanding stages—from growing cotton and spinning yarn to natural indigo dyeing and handweaving on wooden looms.",
        "Raquel of Spain, a painter and researcher of traditional Vietnamese textiles, observes: \"I find this work very complex and time-consuming. Today, in many markets I have visited, people commonly sell fabrics with pre-printed patterns made in factories.\"",
        "Though a general observation from local markets, the remark points directly to a core challenge for handweaving: when buyers have abundant convenient options, traditional brocade must affirm its one-of-a-kind value to survive.",
        "Drawing on hands-on experience, Meritorious Artisan Nông Thị Thược notes that product outlets remain the biggest hurdle today. \"If we produce in large quantities, we need a broad market to absorb it all,\" she says. \"Right now, sales are confined largely to the domestic market, demand remains limited, and we haven't expanded into foreign markets.\"",
        "Without steady market demand, villagers struggle to earn a living from the craft. Expanding markets is therefore not just a revenue issue, but a prerequisite to keep the weaving tradition from breaking.",
        { h2: "Linking Preservation with Livelihoods" },
        "Recognizing that preservation cannot stop at surface display, local authorities in Hà Quảng commune are rolling out measures to turn heritage into a sustainable livelihood.",
        "According to Bàng Thị Lan, Vice Chairwoman of the Hà Quảng commune People's Committee, the Luống Nọi brocade workshop in Cốc Chủ hamlet has become a site for sightseeing, hands-on experience, and shopping along the Non Nước Cao Bằng Geopark tourism route. Products are promoted widely to visitors through social media and trade fairs inside and outside the province. Notably, from November 21 to 24, Hà Quảng commune coordinated experiential activities under the \"Luống Nọi Brocade Weaving Cultural Space\" in response to Vietnam Cultural Heritage Day, giving the public direct access to how handwoven cloth is made.",
        "Moving forward, the commune plans to pursue two tracks in parallel: preserving the craft and developing it. Alongside opening classes to teach weaving techniques, indigo dyeing, and Tày culture to youth, local authorities are encouraging residents to diversify products—such as scarves, bags, tablecloths, bedding, and baby carriers—to better match consumer demand. At the same time, the locality is strengthening ties with businesses and travel operators while upgrading the workshop toward becoming a recognized craft village.",
        "Even so, the effectiveness of these measures still needs real-world proof: whether broader markets bring steady orders, and whether new products raise incomes for weavers. For Luống Nọi brocade, the future of heritage rests not only on goods on display shelves, but on whether young people truly find career opportunities and choose to stay at the loom.",
      ],
    },
  },
  {
    // Khuổi Hoa, bài 7.2: text and photos from the team's Google Doc.
    category: "newCurrents", hero: "luong-noi-weaving-hands", authors: ["kimLinh"], tags: ["heritage", "crafts"], publishedAt: "2026-12-13T07:00:00Z",
    vi: {
      title: "Thổ cẩm Luống Nọi: để khung cửi không chỉ kể chuyện quá khứ?", slug: "tho-cam-luong-noi-de-khung-cui-khong-chi-ke-chuyen-qua-khu",
      excerpt: "Từ khung cửi truyền thống của người Tày ở Cao Bằng đến những ý tưởng thiết kế đương đại, thổ cẩm Luống Nọi đang đứng trước cơ hội tiếp cận công chúng trẻ và mở rộng thị trường. Tuy nhiên, để sáng tạo thực sự trở thành động lực bảo tồn, việc đổi mới cần bắt đầu từ sự thấu hiểu di sản, gắn với sinh kế và bảo đảm quyền lợi của cộng đồng nắm giữ nghề truyền thống.",
      body: [
        "Làng nghề dệt thổ cẩm Luống Nọi, thuộc xóm Cốc Chủ (xã Hà Quảng, tỉnh Cao Bằng), là nơi lưu giữ nghề dệt thủ công truyền thống lâu đời của người Tày. Được ghi danh là Di sản văn hóa phi vật thể quốc gia và nằm trong vùng Công viên địa chất toàn cầu UNESCO Non nước Cao Bằng, nghề dệt thổ cẩm nơi đây đang có thêm cơ hội phát huy giá trị thông qua việc kết hợp chất liệu truyền thống với các sản phẩm mang ngôn ngữ thiết kế đương đại, qua đó tiếp cận gần hơn với công chúng trẻ.",
        { h2: "Dấu ấn văn hóa Tày trong từng sợi thổ cẩm" },
        "Từ khâu trồng bông, kéo sợi, nhuộm chàm tự nhiên đến dệt tay trên khung cửi gỗ, mỗi tấm thổ cẩm Luống Nọi đều trải qua một quy trình chế tác thủ công tỉ mỉ. Đặc biệt, hệ thống hoa văn không được tạo ra từ những bản vẽ hay khuôn mẫu định sẵn mà hoàn toàn dựa vào trí nhớ và khả năng tạo hình của người phụ nữ Tày. Chính kỹ thuật độc đáo này, cùng những họa tiết mang dấu ấn văn hóa và quan niệm về thế giới của cộng đồng, đã làm nên bản sắc riêng của thổ cẩm Luống Nọi.",
        "Nghệ nhân Ưu tú Nông Thị Thược (65 tuổi, người có 52 năm gắn bó với thổ cẩm Luống Nọi và là thế hệ thứ tư giữ nghề trong gia đình) chia sẻ rằng, công đoạn khó nhất để làm nên hồn cốt của thổ cẩm chính là khâu tạo hoa văn: “Để tạo nên một bông hoa trên vải rất khó, người nghệ nhân phải có ý tưởng thật cao mới làm được bởi nó không theo bài bản, không theo bất kỳ bản vẽ nào mà hoàn toàn nằm trong trí nhớ của mình. Họa tiết phải lên trùng khớp thì mới tạo nên giá trị riêng của thổ cẩm, mang đậm bản sắc của đồng bào dân tộc Tày.”",
        "Trên nền vải chàm trầm mặc phối cùng sắc đỏ, vàng, trắng hài hòa, thổ cẩm người Tày lưu giữ khoảng 20 loại hoa văn đặc trưng - từ các mô-típ hình học cổ xưa như hình vuông, quả trám, hình tròn cho đến hình ảnh chim muông, cây cối, hoa lá gắn liền với quan niệm về “mường trời, mường then” và vũ trụ quan miền biên viễn. Theo Nghệ nhân Ưu tú Nông Thị Thược, mỗi dịp lễ Tết, ngày cưới hay nghi lễ tâm linh đều gắn với một hệ thống hoa văn riêng biệt, tuyệt đối không thể dệt lẫn lộn. Trong đời sống người Tày, tấm thổ cẩm gắn bó xuyên suốt vòng đời con người - tiêu biểu như chiếc “khăn khô ướt” người mẹ trao tặng con gái trong ngày xuất giá với một bên khô dành cho con, một bên ướt mẹ nằm thuở ấu thơ, như lời nhắc nhở về cội nguồn và tình mẫu tử.",
        "Giá trị văn hóa và kỹ thuật thủ công làm nên sức hấp dẫn riêng của thổ cẩm Luống Nọi, nhưng cũng đặt ra bài toán về khả năng cạnh tranh trên thị trường, nơi các sản phẩm công nghiệp có lợi thế về giá thành, sản lượng và thời gian sản xuất.",
        "Trong chuyến nghiên cứu thổ cẩm Luống Nọi kéo dài 3 tháng tại Việt Nam theo học bổng Erasmus của Liên minh Châu Âu, họa sĩ - nhà nghiên cứu người Tây Ban Nha Raquel nhận xét: “Tôi thấy đây là công việc rất phức tạp, tốn nhiều thời gian. Hiện nay, ở nhiều khu chợ tôi từng ghé thăm, người ta bày bán phổ biến các loại vải dệt in hoa văn làm sẵn từ nhà máy vì giá rẻ và nhanh hơn. Cần phải nỗ lực rất nhiều để những kỹ thuật truyền thống này không bị mai một.”",
        "Nghệ nhân Ưu tú Nông Thị Thược thừa nhận rào cản lớn nhất của người làm nghề tại Luống Nọi hiện nay chính là đầu ra thị trường: “Nếu làm ra số lượng lớn thì cần có thị trường rộng lớn mới bao tiêu hết được. Hiện tại sản phẩm mới chỉ gói gọn trong thị trường nội địa nên sức tiêu thụ còn hạn hẹp, chưa mở rộng ra được thị trường nước ngoài. Muốn nghề tồn tại lâu dài và thế hệ trẻ theo nghề, giá thành sản phẩm phải tương xứng với công sức bỏ ra và đầu ra phải ổn định.”",
        { h2: "Khoảng cách từ ý tưởng thiết kế đến khung cửi" },
        "Để thổ cẩm vượt ra khỏi phạm vi trang phục truyền thống, nhiều ý tưởng ứng dụng chất liệu thủ công vào túi xách, phụ kiện thời trang, nội thất hay quà tặng du lịch đã được đặt ra. Với giới trẻ đang theo đuổi các ngành mỹ thuật ứng dụng, kho tàng hoa văn bản địa chính là nguồn cảm hứng dồi dào để tạo dấu ấn riêng.",
        "Nguyễn Thùy Linh, sinh viên ngành Nội thất (Trường Đại học Kiến trúc Hà Nội) chia sẻ rằng ngay từ những năm đầu đại học, hoa văn dân tộc Tày đã gây ấn tượng mạnh với cô bởi cách phối màu rực rỡ nhưng vô cùng hài hòa cùng hình khối mô phỏng thiên nhiên, muông thú và sinh hoạt đời thường. Theo Linh, văn hóa dân gian hoàn toàn có thể đến gần hơn với thế hệ Gen Z qua ngôn ngữ đồ họa hiện đại: “Hiện nay, chúng ta có thể đưa các họa tiết truyền thống vào đời sống theo những hình thức mới mẻ hơn, chẳng hạn như ứng dụng trên poster hay ấn phẩm của các sự kiện âm nhạc. Khi người trẻ nhìn thấy chúng thường xuyên ở nhiều không gian khác nhau, văn hóa truyền thống sẽ tự nhiên đi vào tiềm thức và khơi gợi sự thích thú.”",
        "Góc nhìn này cho thấy hoa văn truyền thống hoàn toàn có khả năng chinh phục công chúng trẻ qua ngôn ngữ đồ họa hiện đại. Tuy nhiên, việc mô phỏng họa tiết trên ấn phẩm và việc phát triển sản phẩm từ chính tấm vải thổ cẩm dệt tay là hai câu chuyện khác nhau. Một tấm poster mang hoa văn Tày giúp quảng bá hình ảnh văn hóa, nhưng chưa chắc đã tạo thêm đầu ra thực chất cho những nghệ nhân ngày ngày ngồi bên khung cửi tại Cốc Chủ.",
        "Muốn sáng tạo thực sự tiếp sức cho làng nghề, cần có sự bắt tay chặt chẽ giữa nhà thiết kế và người sản xuất, nhằm chuyển hóa ý tưởng thành những sản phẩm cụ thể, tiêu thụ được và mang lại nguồn thu trực tiếp cho cộng đồng.",
        { h2: "Sáng tạo có trách nhiệm với di sản" },
        "Trong không gian bảo tồn và phát huy giá trị của Công viên địa chất toàn cầu UNESCO Non nước Cao Bằng, việc đưa chất liệu truyền thống vào sản phẩm hiện đại luôn đặt ra câu hỏi về giới hạn của sự biến đổi. Mẫu mã, màu sắc hay công năng có thể điều chỉnh cho hợp thị hiếu, nhưng nếu chỉ khai thác phần “vỏ” hình thức mà thiếu hiểu biết về cội nguồn, sản phẩm sáng tạo rất dễ tách rời khỏi giá trị nguyên bản.",
        "Kiến trúc sư Vũ Duy Hoàng nhấn mạnh rằng, nét văn hóa thổ cẩm của người Tày có tư duy nghệ thuật đặc thù, giúp các không gian sống và sản phẩm đương đại có chiều sâu thị giác riêng. Tuy nhiên, anh cảnh báo người làm thiết kế không nên chỉ nhìn vào phần diện mạo đã thành hình để thương mại hóa bề nổi: “Khi sử dụng chất liệu văn hóa nghệ thuật của các dân tộc, điều đầu tiên là phải hiểu về sản phẩm, hiểu giá trị văn hóa chiều sâu, lối sống cũng như những nét đặc thù của cộng đồng đó. Phải lột tả được câu chuyện trước khi sản phẩm hình thành: tấm vải được tạo ra từ đâu, dân tộc nào làm ra nó và họ gửi gắm điều gì cho con cháu. Khi có chiều sâu câu chuyện, sản phẩm mới chạm tới sự đồng cảm của công chúng.”",
        "Dưới góc độ mỹ thuật đương đại, họa sĩ Phạm Huy Thông nhìn nhận kho tàng hoa văn của các dân tộc Việt Nam như một “mỏ vàng” quý giá, nơi mỗi hình kỷ hà tưởng chừng chỉ để trang trí thực chất lại là những “mã code” cách điệu ở trình độ cao về chim muông, trăng sao và tự nhiên. Tuy nhiên, theo anh, nghệ sĩ và nhà thiết kế đương đại không nên bê nguyên xi truyền thống để áp đặt một cách máy móc lên sản phẩm mới, mà cần biết tiết chế và điều phối “hàm lượng điểm neo văn hóa” sao cho hài hòa với hơi thở thời đại.",
        "Họa sĩ Phạm Huy Thông phân tích: “Nếu chỉ khai thác hoa văn bề mặt một cách thuần túy, sản phẩm dễ bị đóng khung trong tính địa phương chật hẹp và khó vươn tới sự đồng cảm rộng rãi. Người làm sáng tạo cần nắm chắc kho dữ liệu truyền thống để biết khi nào cần “thả” những điểm neo văn hóa đắt giá, kết hợp với những giá trị phổ quát của đời sống hiện đại. Khi tỷ lệ truyền thống được đặt ở mức hợp lý và có sự chuyển hóa tinh tế, di sản mới thực sự sống tiếp trong tâm thức công chúng hôm nay.”",
        { h2: "Bảo tồn gắn với sinh kế bền vững từ gốc làng nghề" },
        "Nhận thức rõ mối quan hệ hữu cơ giữa sáng tạo và bảo tồn, chính quyền xã Hà Quảng đang từng bước hiện thực hóa định hướng phát triển nghề dệt thổ cẩm Luống Nọi theo hướng bền vững. Theo bà Bàng Thị Lan, Phó Chủ tịch UBND xã Hà Quảng, xưởng dệt thổ cẩm Luống Nọi tại xóm Cốc Chủ hiện đã trở thành điểm tham quan, trải nghiệm và mua sắm gắn với tuyến du lịch Công viên địa chất toàn cầu UNESCO Non nước Cao Bằng. Đặc biệt, từ ngày 21 đến 24/11/2026, địa phương đã phối hợp tổ chức hoạt động trải nghiệm “Không gian văn hóa dệt thổ cẩm Luống Nọi” hưởng ứng Ngày Văn hóa Việt Nam, đưa quy trình dệt thủ công đến gần hơn với người dân và du khách.",
        "Về chiến lược lâu dài, bà Bàng Thị Lan cho biết địa phương triển khai song song hai nhiệm vụ trọng tâm là “giữ nghề” và “phát triển nghề”. Một mặt, xã tiếp tục mở các lớp truyền nghề cho thế hệ trẻ để giữ gìn kỹ thuật dệt, bí quyết xử lý nguyên liệu tự nhiên và những câu chuyện văn hóa của người Tày - cũng là tâm nguyện lớn nhất mà Nghệ nhân Ưu tú Nông Thị Thược luôn đau đáu. Mặt khác, xã định hướng mở rộng quy mô xưởng dệt, nâng cấp không gian trưng bày tiến tới thành lập làng nghề chính thức, đồng thời khuyến khích bà con đa dạng hóa sản phẩm từ khăn, túi xách, khăn trải bàn đến chăn ga, địu… và chủ động kết nối với các nhà thiết kế, doanh nghiệp lữ hành để mở rộng thị trường.",
        "Khẳng định nguyên tắc xuyên suốt của địa phương trong quá trình đổi mới, bà Bàng Thị Lan nhấn mạnh: “Mọi sự sáng tạo phải dựa trên nền tảng kỹ thuật dệt truyền thống, hệ thống hoa văn đặc trưng và tinh thần văn hóa của người Tày.”",
        "Từ những góc nhìn này, vấn đề cốt lõi không phải là có nên thay đổi hay không, mà là thay đổi như thế nào. Một thiết kế mới có thể thổi luồng sinh khí cho thổ cẩm, nhưng quá trình sáng tạo cần có sự tham gia và ghi nhận xứng đáng đối với những người nắm giữ tri thức bản địa. Khi chất liệu văn hóa được thương mại hóa, quyền lợi của cộng đồng tạo ra di sản phải được đặt ở vị trí trung tâm - đúng với tinh thần bảo tồn di sản gắn với phát triển sinh kế bền vững mà UNESCO luôn hướng tới.",
        "Một di sản sống không nhất thiết phải đóng khung trong mọi hình thức của quá khứ. Nhưng sự đổi mới chỉ thực sự có ý nghĩa khi người làm nghề được tham gia vào chuỗi giá trị sản phẩm, cộng đồng được hưởng lợi công bằng và những trầm tích văn hóa trong từng sợi vải tiếp tục được trân trọng, gìn giữ.",
      ],
    },
    en: {
      title: "Luống Nọi Brocade: How Can the Loom Tell More Than Stories of the Past?", slug: "luong-noi-brocade-how-can-the-loom-tell-more-than-stories-of-the-past",
      excerpt: "From traditional Tày looms in Cao Bằng to contemporary design concepts, Luống Nọi brocade stands at a crossroads of reaching younger audiences and expanding its market. Yet for creativity to become a real driver of preservation, innovation must begin with a deep understanding of heritage, tie directly to livelihoods, and safeguard the rights of the community holding the craft.",
      body: [
        "Luống Nọi brocade weaving village, in Cốc Chủ hamlet, Hà Quảng commune, Cao Bằng province, preserves a centuries-old handweaving tradition of the Tày people. Inscribed as a National Intangible Cultural Heritage and situated inside the Non Nước Cao Bằng UNESCO Global Geopark, the craft has gained fresh momentum by pairing traditional textiles with contemporary design language—bringing heritage closer to younger audiences.",
        { h2: "The Tày Cultural Imprint in Every Thread" },
        "From growing cotton, spinning yarn, and natural indigo dyeing to handweaving on wooden looms, every bolt of Luống Nọi brocade goes through meticulous manual craftsmanship. Notably, its motif systems are not drawn from blueprints or pre-made templates, but rely entirely on the visual memory and pattern-making intuition of Tày women. This rare technique, together with motifs reflecting community culture and worldview, defines the distinct identity of Luống Nọi brocade.",
        "Meritorious Artisan Nông Thị Thược, 65—who has spent 52 years at the Luống Nọi loom as her family's fourth-generation weaver—notes that creating patterns is the most demanding step in giving brocade its soul. \"Weaving a single flower onto the cloth is very difficult; an artisan must hold a strong vision because it follows no fixed formula or blueprint—everything lives entirely in memory,\" she says. \"The motifs must align precisely to create the distinct value of brocade, deeply imbued with Tày ethnic identity.\"",
        "Against a subdued indigo ground accented by balanced reds, yellows, and whites, Tày brocade preserves around 20 signature motifs—ranging from ancient geometric forms such as squares, lozenges, and circles to birds, trees, and blossoms tied to beliefs about muong troi, muong then (the celestial and spiritual realms) and a borderland cosmology. According to Thược, every festival, wedding, or spiritual ritual calls for its own distinct set of motifs that must never be mixed. Throughout the Tày life cycle, brocade accompanies every milestone—exemplified by the khan kho uot (literally \"dry-wet cloth\"), a ceremonial textile a mother gives her daughter on her wedding day, featuring a dry side for the child and a wet side where the mother once lay during infancy, serving as a lasting reminder of origins and maternal devotion.",
        "While cultural depth and handcraftsmanship give Luống Nọi brocade its unique appeal, they also pose a tough test of market competitiveness against industrial goods favored by lower prices, high volume, and fast turnaround.",
        "During a three-month study of Luống Nọi brocade in Vietnam under a European Union Erasmus scholarship, Spanish painter and researcher Raquel observed: \"I find this work very complex and time-consuming. Today, in many markets I have visited, people commonly sell factory-made fabrics with pre-printed patterns because they are cheaper and faster. It will take tremendous effort to keep these traditional techniques from fading away.\"",
        "Meritorious Artisan Nông Thị Thược acknowledges that market access remains the single biggest barrier for Luống Nọi weavers today. \"If we produce in large quantities, we need a broad market to absorb it all,\" she says. \"Right now, sales remain confined to the domestic market, where demand is limited, and we haven't broken into overseas markets. For the craft to endure long term and draw younger generations, prices must reflect the labor invested, and market outlets must be steady.\"",
        { h2: "Bridging the Gap Between Design Concepts and the Loom" },
        "To take brocade beyond traditional attire, numerous ideas have emerged to adapt handwoven textiles into handbags, fashion accessories, interior decor, and tourism gifts. For young creatives in applied arts, indigenous motif archives offer a rich wellspring of inspiration.",
        "Nguyễn Thùy Linh, an interior design student at Hanoi University of Architectural Design, says that from her earliest university years, Tày motifs struck her with their vibrant yet harmonious color palettes and forms evoking nature, wildlife, and daily village life. In her view, folk culture can reach Gen Z naturally through modern graphic language: \"Today, we can bring traditional motifs into everyday life in fresher formats, such as on posters or visual materials for music events. When young people encounter them regularly across different spaces, traditional culture enters their subconscious naturally and sparks genuine curiosity.\"",
        "Her perspective shows that traditional motifs can indeed resonate with youth through contemporary graphics. Yet printing adapted patterns onto promotional materials and building products from genuine handwoven brocade are two very different matters. A poster featuring Tày motifs helps promote cultural imagery, but does not automatically generate real orders for artisans sitting daily at looms in Cốc Chủ.",
        "For creativity to genuinely empower the craft village, designers and producers must work hand in hand to translate concepts into tangible, marketable goods that bring direct income to the community.",
        { h2: "Responsible Innovation Rooted in Heritage" },
        "Within the conservation framework of the Non Nước Cao Bằng UNESCO Global Geopark, bringing traditional materials into modern products raises a vital question about the boundaries of adaptation. Styles, colors, and functions can evolve to suit contemporary tastes, yet tapping only surface aesthetics without understanding origins risks detaching creative products from their authentic core.",
        "Architect Vũ Duy Hoàng emphasizes that Tày brocade embodies a distinctive artistic sensibility capable of giving modern living spaces and products rare visual depth. Still, he cautions designers against looking merely at finished surfaces for shallow commercialization: \"When working with ethnic cultural and artistic materials, the first step is understanding the product—understanding its deeper cultural value, way of life, and the specific traits of that community. You have to convey the story before the product takes shape: where the cloth came from, which ethnic group wove it, and what they pass down to their descendants. Only with that narrative depth can a product touch public empathy.\"",
        "From a contemporary fine arts perspective, painter Phạm Huy Thông views Vietnam's ethnic motif repertoire as a \"gold mine,\" where geometric shapes that appear purely decorative are in fact highly stylized visual \"codes\" representing birds, stars, moons, and nature. However, he argues that contemporary artists and designers should not lift tradition wholesale and paste it mechanically onto new objects, but instead calibrate the \"dosage of cultural anchors\" to harmonize with modern sensibilities.",
        "\"If you exploit surface patterns purely as ornament, the work risks being boxed into narrow localism and struggling to reach broader empathy,\" Thông explains. \"Creators need a firm command of traditional archives to know when to drop in resonant cultural anchors alongside universal values of modern life. When tradition is proportioned thoughtfully and transformed with nuance, heritage truly lives on in today's public consciousness.\"",
        { h2: "Preservation Anchored in Sustainable Village Livelihoods" },
        "Recognizing the organic link between creativity and conservation, authorities in Hà Quảng commune are steadily turning sustainable development plans for Luống Nọi brocade into action. According to Bàng Thị Lan, Vice Chairwoman of the Hà Quảng commune People's Committee, the Luống Nọi brocade workshop in Cốc Chủ hamlet now operates as a sightseeing, hands-on experience, and retail destination along the Non Nước Cao Bằng UNESCO Global Geopark tourism route. Notably, from November 21 to 24, 2026, local authorities co-hosted the \"Luống Nọi Brocade Weaving Cultural Space\" experiential event in celebration of Vietnam Cultural Heritage Day, bringing manual weaving closer to residents and visitors.",
        "Outlining the commune's long-term strategy, Lan says the locality pursues two core tasks side by side: \"preserving the craft\" and \"developing the craft.\" On one hand, the commune continues running vocational classes for young people to safeguard weaving techniques, natural material processing, and Tày cultural narratives—fulfilling the deepest wish of Meritorious Artisan Nông Thị Thược. On the other, authorities plan to expand the workshop, upgrade exhibition spaces toward formal recognition as a traditional craft village, encourage residents to diversify products from scarves, handbags, and tablecloths to bedding and baby carriers, and proactively connect with designers and tour operators to broaden markets.",
        "Underscoring the locality's guiding principle throughout innovation, Lan affirms: \"All creativity must rest on the foundation of traditional weaving techniques, signature motif systems, and the cultural spirit of the Tày people.\"",
        "Seen through these lenses, the central question is not whether to change, but how to change. Fresh design can breathe new life into brocade, yet the creative process must include and fairly recognize those who hold indigenous knowledge. When cultural materials enter commercial markets, the rights and benefits of the heritage-bearing community must remain at the center—true to UNESCO's vision of linking heritage safeguarding with sustainable livelihoods.",
        "A living heritage need not stay locked inside every form of the past. Yet innovation carries real meaning only when artisans participate in the value chain, communities share fairly in the returns, and the cultural layers woven into every thread continue to be honored and preserved.",
      ],
    },
  },
  {
    // Khuổi Hoa, bài 8: text and photos from the team's Google Doc.
    category: "globalJourney", hero: "luong-noi-raquel", authors: ["khuoiHoa"], tags: ["heritage", "crafts"], publishedAt: "2026-12-14T07:00:00Z",
    vi: {
      title: "Định vị bản sắc Luống Nọi trên bản đồ văn hóa", slug: "dinh-vi-ban-sac-luong-noi-tren-ban-do-van-hoa",
      excerpt: "Một tấm thổ cẩm không chỉ thu hút ánh nhìn bởi màu sắc và những đường nét hoa văn, mà còn hàm chứa tri thức nghề dệt, quan niệm thẩm mỹ và dấu ấn văn hóa của cộng đồng người Tày. Để thổ cẩm Luống Nọi (xóm Cốc Chủ, xã Hà Quảng, tỉnh Cao Bằng) được biết đến rộng rãi hơn, điều cần giới thiệu không đơn thuần là một sản phẩm thủ công, mà còn là câu chuyện văn hóa làm nên bản sắc của nó.",
      body: [
        { h2: "Không chỉ là những đường nét trên mặt vải" },
        "Nhìn vào một tấm thổ cẩm, người xem có thể nhận ra sự kết hợp của màu sắc, hình khối và những đường nét được sắp xếp theo một trật tự nhất định. Nhưng nếu chỉ dừng lại ở việc thưởng thức vẻ đẹp bên ngoài, những giá trị phía sau sản phẩm vẫn chưa được khám phá đầy đủ. Mỗi tấm vải còn lưu giữ kinh nghiệm lựa chọn nguyên liệu, kỹ thuật xử lý sợi, cách phối màu và tư duy tạo hình được tích lũy qua quá trình thực hành nghề.",
        { image: "luong-noi-motifs" },
        "Theo TS. Lý Viết Trường (giảng viên và nghiên cứu viên dân tộc học người Nùng Phàn Slình tại Viện Việt Nam học và Khoa học phát triển, Đại học Quốc gia Hà Nội), thổ cẩm Tày là một hình thức văn hóa phản ánh tri thức và thế giới quan của cộng đồng. Những hình khối như hình vuông, hình thoi hay đường tròn không đơn thuần là yếu tố trang trí, mà có thể gắn với cách người Tày quan niệm về tự nhiên, không gian sống và thế giới tâm linh. Vì vậy, muốn hiểu một sản phẩm thổ cẩm, cần đặt nó trong mối liên hệ với môi trường văn hóa đã hình thành nên sản phẩm ấy.",
        "Đây cũng là điểm khác biệt giữa việc giới thiệu một món đồ thủ công và kể câu chuyện về một di sản văn hóa. Một tấm vải đẹp có thể thu hút ánh nhìn, nhưng để người xem hiểu được giá trị của nó, cần nhiều hơn những lời mô tả về màu sắc hay kiểu dáng. Đó còn là câu chuyện về người làm ra sản phẩm, kỹ thuật được sử dụng và những kinh nghiệm được trao truyền qua các thế hệ.",
        "Với thổ cẩm Luống Nọi, bản sắc văn hóa không nằm ở những khái niệm xa xôi, mà hiện diện trong chính cách người thợ lựa chọn nguyên liệu, xử lý sợi, phối màu và tạo nên từng tấm vải. Những tri thức ấy làm nên nét riêng của nghề dệt, đồng thời cho thấy mối gắn bó giữa sản phẩm thủ công với đời sống của cộng đồng người Tày.",
        { image: "luong-noi-weaver" },
        { h2: "Đổi mới để di sản tiếp tục hiện diện" },
        "Di sản không nhất thiết phải được giữ nguyên trong hình thức vốn có mới có thể duy trì giá trị. Khi nhu cầu và thói quen sử dụng thay đổi, những chất liệu truyền thống cũng có thể tìm thấy không gian hiện diện mới trong đời sống đương đại. Thổ cẩm có thể trở thành nguồn cảm hứng cho thời trang, mỹ thuật, thiết kế nội thất hay các sản phẩm sáng tạo khác. Tuy nhiên, điều quan trọng không chỉ là tạo ra những sản phẩm mới, mà còn là cách những giá trị văn hóa ban đầu được tiếp nhận và chuyển tải.",
        "Từ góc nhìn của một họa sĩ đương đại, họa sĩ Phạm Huy Thông cho rằng chất liệu văn hóa truyền thống là nguồn cảm hứng phong phú cho sáng tạo nghệ thuật. Người nghệ sĩ có thể kế thừa hình thức, họa tiết và những câu chuyện ẩn sau hoa văn, nhưng không nhất thiết phải sao chép nguyên trạng. Điều quan trọng là tìm được cách diễn đạt mới, để chất liệu truyền thống tiếp tục có tiếng nói trong đời sống hôm nay.",
        "Cách tiếp cận này mở ra hướng phát triển cho thổ cẩm Luống Nọi. Những họa tiết truyền thống có thể được nghiên cứu, chọn lọc và vận dụng vào các sản phẩm phù hợp với nhu cầu hiện nay. Dẫu vậy, đổi mới không đồng nghĩa với việc tách hoa văn khỏi nguồn gốc văn hóa hoặc sử dụng chúng một cách tùy tiện. Người sáng tạo cần hiểu những yếu tố mình đang kế thừa, ý nghĩa của chúng trong đời sống cộng đồng và giới hạn của sự biến đổi.",
        "Bởi lẽ, nếu chỉ xem hoa văn như những chi tiết trang trí bắt mắt, sản phẩm mới có thể giữ lại hình thức bên ngoài nhưng đánh mất mối liên hệ với văn hóa đã tạo nên nó. Ngược lại, khi sự sáng tạo bắt đầu từ quá trình tìm hiểu và tôn trọng những giá trị truyền thống, thổ cẩm có thể bước vào những không gian sử dụng mới mà vẫn giữ được dấu ấn riêng.",
        { image: "luong-noi-product-detail" },
        { image: "luong-noi-product" },
        { h2: "Từ bản sắc địa phương đến đối thoại văn hóa" },
        "Để một sản phẩm văn hóa được công chúng quốc tế đón nhận, việc giới thiệu không thể chỉ dừng ở những thông tin về chất liệu, màu sắc hay kỹ thuật chế tác. Quan trọng hơn, cần giúp người xem hiểu được những giá trị văn hóa và con người phía sau sản phẩm. Đó cũng là cách để một nét văn hóa địa phương vượt ra khỏi phạm vi quen thuộc, tìm thấy sự đồng cảm ở những người đến từ các nền văn hóa khác.",
        "Theo họa sĩ Phạm Huy Thông, khi hướng đến công chúng quốc tế, chất liệu truyền thống có thể tạo dấu ấn nhận diện, nhưng cần có thêm những điểm kết nối rộng hơn để người xem từ các nền văn hóa khác nhau tìm thấy sự đồng cảm. Bản sắc địa phương vì thế cần được giữ gìn trong cách giới thiệu, đồng thời được diễn giải bằng những câu chuyện gần gũi, dễ tiếp cận.",
        "Với họa sĩ người Tây Ban Nha Raquel, sự quan tâm dành cho hàng dệt truyền thống Việt Nam bắt đầu từ chuyến thăm chợ Pà Cò cách đây ba năm. Sau đó, thông qua học bổng Erasmus của Liên minh châu Âu, bà có cơ hội trở lại Việt Nam trong ba tháng để nghiên cứu về các loại hình dệt may truyền thống. Tại Luống Nọi, bà dành sự quan tâm cho thổ cẩm được làm thủ công, kỹ thuật nhuộm chàm và cách tạo hoa văn bằng sáp ong.",
        { image: "luong-noi-raquel" },
        "Từ góc nhìn của một người làm nghệ thuật và nghiên cứu về may mặc, Raquel nhận thấy sự khác biệt giữa những tấm vải được tạo nên bằng kỹ thuật thủ công với các loại vải in hoa văn sản xuất tại nhà máy. Tại những khu chợ bà từng ghé thăm, vải in sẵn được nhiều người lựa chọn bởi thời gian sản xuất nhanh hơn, trong khi dệt thủ công đòi hỏi rất nhiều công sức và thời gian. Bà cho rằng cần có những nỗ lực thiết thực để các kỹ thuật truyền thống không bị mai một, đồng thời khơi dậy sự quan tâm của thế hệ trẻ đối với việc tiếp nối nghề dệt.",
        "Đằng sau sự khác biệt về phương thức sản xuất là những giá trị không thể thay thế chỉ bằng hình thức bên ngoài. Một tấm thổ cẩm thủ công không chỉ mang dấu ấn của người làm ra nó, mà còn chứa đựng kỹ thuật, kinh nghiệm và tri thức được tích lũy qua nhiều thế hệ. Khi những kỹ thuật ấy không còn được thực hành, điều mất đi không đơn thuần là một cách làm vải, mà còn là một phần tri thức văn hóa của cộng đồng.",
        "Bởi vậy, đưa thổ cẩm Luống Nọi đến gần hơn với công chúng bên ngoài cần bắt đầu từ chính những giá trị làm nên sản phẩm: người thợ, kỹ thuật dệt, chất liệu, hoa văn và bối cảnh văn hóa đã nuôi dưỡng nghề. Những câu chuyện được giới thiệu cần xuất phát từ thực tế đời sống, có sự tham gia và tiếng nói của cộng đồng, tránh diễn giải tùy tiện hoặc tách các họa tiết khỏi ý nghĩa vốn có. Người Tày và những người đang thực hành nghề dệt phải luôn là chủ thể trong câu chuyện về di sản của chính mình.",
        "Định vị thổ cẩm Luống Nọi trên bản đồ văn hóa vì thế không đơn thuần là làm cho một sản phẩm được biết đến rộng rãi hơn. Đó còn là quá trình giúp công chúng hiểu vì sao tấm vải ấy có giá trị, những tri thức nào được gửi gắm trong từng công đoạn và cộng đồng nào đang gìn giữ chúng. Khi câu chuyện bản địa được kể bằng sự am hiểu và tôn trọng, thổ cẩm Luống Nọi không chỉ hiện diện như một sản phẩm thủ công đặc trưng, mà còn góp phần giới thiệu chiều sâu và sự đa dạng của văn hóa Tày trong không gian giao lưu quốc tế.",
      ],
    },
    en: {
      title: "Locating the Identity of Places on the Cultural Map", slug: "locating-the-identity-of-places-on-the-cultural-map",
      excerpt: "A piece of brocade fabric not only attracts attention with its colors and patterns but also embodies the weaving skills, aesthetic concepts, and cultural significance of the Tày community. To promote Luống Nọi brocade from Cốc Chủ hamlet in Hà Quảng commune, Cao Bằng province, it is essential to share not only the craftsmanship but also the cultural narrative that defines its unique identity.",
      body: [
        { h2: "It's not just the patterns on the fabric" },
        "A piece of brocade presents a blend of colors, shapes, and lines arranged systematically. However, focusing solely on its external beauty does not fully reveal the underlying values of the product. Each fabric embodies the expertise involved in material selection, fiber processing methods, color coordination, and the creative thinking developed through craftsmanship.",
        { image: "luong-noi-motifs" },
        "According to Dr. Lý Viết Trường (a lecturer and ethnology researcher of the Nùng Phàn Slình people at the Vietnam Institute of Social and Human Sciences, Vietnam National University, Hanoi), Tày brocade is a form of culture that reflects the knowledge and worldview of the community. Shapes like squares, diamonds, or circles are not just decorative elements, but may be connected to how the Tày people perceive nature, living spaces, and the spiritual world. Therefore, to understand a brocade piece, you need to place it in relation to the cultural environment that created it.",
        "This is also what makes a difference between introducing a handicraft and telling the story of a cultural heritage. A beautiful piece of fabric might catch the eye, but for someone to truly understand its value, you need more than just descriptions of its color or design. It's also a story about the person who made it, the techniques used, and the experiences passed down through generations.",
        "With Luống Nọi brocade, the cultural identity isn't in distant concepts, but shows up in how the artisans pick materials, handle the threads, mix colors, and create each piece of fabric. These skills give weaving its unique character and also reflect the close connection between handmade products and the life of the Tày community.",
        { image: "luong-noi-weaver" },
        { h2: "Innovating to keep heritage alive" },
        "Heritage doesn’t necessarily have to be kept in its original form to maintain its value. As needs and usage habits change, traditional materials can also find new spaces to exist in modern life. Brocade can become a source of inspiration for fashion, art, interior design, or other creative products. However, what’s important isn’t just creating new products, but also how the original cultural values are received and conveyed.",
        "From the perspective of a contemporary artist, painter Phạm Huy Thông believes that traditional cultural materials are a rich source of inspiration for artistic creation. An artist can inherit forms, patterns, and the stories behind the designs, but doesn't necessarily have to copy them exactly. What’s important is finding new ways to express them so that traditional materials can continue to have a voice in today's life.",
        "This approach opens up development opportunities for Luống Nọi brocade. Traditional patterns can be studied, selected, and applied to products that fit current needs. However, innovation doesn’t mean separating patterns from their cultural roots or using them arbitrarily. Creators need to understand the elements they are inheriting, their meaning in community life, and the limits of transformation.",
        "Because if we only see patterns as eye-catching decorative details, the product might keep its outer look but lose the connection to the culture that created it. On the other hand, when creativity starts from understanding and respecting traditional values, brocade can step into new spaces while still keeping its unique mark.",
        { image: "luong-noi-product-detail" },
        { image: "luong-noi-product" },
        { h2: "From local identity to cultural dialogue" },
        "For a cultural product to be embraced by an international audience, just introducing information about its material, color, or craftsmanship isn’t enough. More importantly, it’s necessary to help viewers understand the cultural values and people behind the product. That’s also how a local cultural element can go beyond its familiar context and find resonance with people from other cultures.",
        "According to painter Phạm Huy Thông, when aiming at an international audience, traditional materials can create a recognizable mark, but there also need to be broader points of connection so that viewers from different cultures can find empathy. Local identity, therefore, should be preserved in the way it is presented, while also being interpreted through familiar, accessible stories.",
        "For Spanish painter Raquel, her interest in traditional Vietnamese textiles started from a visit to Pà Cò market three years ago. Later, through the European Union's Erasmus scholarship, she had a chance to return to Vietnam for three months to study traditional weaving forms. In Luống Nọi, she focused on handcrafted brocade, indigo dyeing techniques, and ways of creating patterns using beeswax.",
        { image: "luong-noi-raquel" },
        "From the perspective of someone working in art and studying clothing, Raquel noticed the difference between fabrics made by hand and patterned fabrics produced in factories. In the markets she visited, ready-made printed fabrics were more popular because they were faster to produce, while hand-weaving required a lot of effort and time. She believes practical efforts are needed to prevent traditional techniques from fading away, while also sparking young people's interest in carrying on the weaving craft.",
        "Behind the difference in production methods are values that can’t be replaced just by appearance. A handwoven textile not only carries the mark of its maker but also contains techniques, experience, and knowledge accumulated over generations. When these techniques are no longer practiced, what is lost isn’t just a way of making fabric, but also a part of the community’s cultural knowledge.",
        "So, bringing Luống Nọi brocade closer to the public should start with the very values that make up the product: the artisans, weaving techniques, materials, patterns, and the cultural context that nurtured the craft. The stories shared should come from real life, with participation and voices from the community, avoiding arbitrary interpretations or separating motifs from their original meaning. The Tày people and those practicing the craft must always be the central figures in the story of their own heritage.",
        "Positioning Luống Nọi brocade on the cultural map isn’t just about making a product more widely known. It’s also a process that helps the public understand why the fabric is valuable, what knowledge is embedded in each step, and which community is preserving it. When the local story is told with understanding and respect, Luống Nọi brocade isn’t just seen as a distinctive handcrafted product; it also helps showcase the depth and diversity of Tày culture on the international stage.",
      ],
    },
  },
  {
    // Khuổi Hoa, bài 9: text and photos from the team's Google Doc.
    category: "globalJourney", hero: "luong-noi-products", authors: ["khuoiHoa"], tags: ["heritage", "crafts"], publishedAt: "2026-12-15T07:00:00Z",
    vi: {
      title: "Điểm hẹn World EXPO 2027: khi di sản địa phương bước ra thế giới", slug: "diem-hen-world-expo-2027-khi-di-san-dia-phuong-buoc-ra-the-gioi",
      excerpt: "Giữa không gian hội tụ của nhiều nền văn hóa khác nhau, một tấm thổ cẩm có thể mang theo câu chuyện như thế nào? Không chỉ là sản phẩm của đôi bàn tay khéo léo, mỗi tấm vải còn gắn với một miền đất, một cộng đồng và những con người đang tiếp tục làm nên giá trị nghề dệt của đồng bào dân tộc Tày. World Expo 2027 mở ra một không gian để hình dung cuộc gặp gỡ ấy, nơi một di sản địa phương có cơ hội được nhìn ngắm, lắng nghe và khám phá bởi công chúng quốc tế.",
      body: [
        { h2: "Khi thổ cẩm Luống Nọi gặp gỡ công chúng quốc tế" },
        "Hãy thử hình dung một không gian triển lãm, nơi những sản phẩm thủ công từ nhiều vùng đất cùng hiện diện. Giữa những chất liệu, hình thức và câu chuyện văn hóa khác nhau, thổ cẩm Luống Nọi có thể xuất hiện bằng chính vẻ riêng của mình: những mặt vải được dệt thủ công, cách phối màu đặc trưng và những đường nét hoa văn mang dấu ấn của người Tày. Không cần một hình thức phô bày cầu kỳ, đôi khi chính sự mộc mạc của chất liệu và dấu vết lao động trên từng sản phẩm lại tạo nên sức hút.",
        "Ở đó, một tấm thổ cẩm không đứng riêng lẻ như món đồ lưu niệm. Nó đại diện cho một địa danh cụ thể, cho những người đã tạo ra nó và một nếp nghề từng hiện diện trong đời sống cộng đồng. Khách tham quan có thể chưa từng nghe tên Luống Nọi, nhưng qua sản phẩm, họ có cơ hội biết đến một vùng đất ở Cao Bằng, nơi nghề dệt thổ cẩm gắn với văn hóa của người Tày. Sự nhận diện ấy có thể bắt đầu từ một chi tiết rất nhỏ: một mẫu hoa văn khiến người xem dừng lại, một cách phối màu gợi sự tò mò hay một tấm vải khiến họ muốn biết thêm về nguồn gốc.",
        "Tuy nhiên, sự hiện diện của một sản phẩm địa phương trong không gian quốc tế không chỉ nằm ở việc nó được đặt ở đâu hay thu hút bao nhiêu ánh nhìn. Điều đáng quan tâm là người xem có thể nhận ra điều gì qua sản phẩm ấy. Nếu chỉ nhìn thấy một tấm vải đẹp, cuộc gặp gỡ có thể dừng lại ở ấn tượng thị giác. Nhưng khi biết tấm vải đến từ đâu, được làm bởi ai và gắn với đời sống nào, người xem đã có thêm một cách tiếp cận văn hóa khác.",
        { h2: "Để mỗi sản phẩm kể một câu chuyện" },
        "Có những câu chuyện không thể hiện hết qua một tấm biển giới thiệu. Với thổ cẩm Luống Nọi, câu chuyện ấy nằm trong mối liên hệ giữa sản phẩm và người làm ra nó. Một tấm vải hoàn thiện có thể mang theo dấu ấn của người thợ, từ cách lựa chọn màu sắc, sắp xếp hoa văn đến sự kiên nhẫn trong từng công đoạn. Bởi vậy, nếu được giới thiệu trước công chúng quốc tế, sản phẩm sẽ có sức gợi mở hơn khi đi cùng lời kể của chính người thực hành nghề.",
        "Hãy hình dung bên cạnh một sản phẩm là hình ảnh người thợ đã tạo ra nó, cùng vài dòng giới thiệu về tên tuổi, nơi sinh sống và câu chuyện gắn bó với nghề. Những thông tin tưởng chừng giản dị ấy giúp người xem hình dung được con người phía sau thành phẩm. Thay vì chỉ tiếp nhận một sản phẩm được hoàn thiện sẵn, họ có thể hiểu rằng mỗi tấm thổ cẩm đều cần thời gian, kỹ năng và sự tích lũy kinh nghiệm của người làm nghề.",
        "Nếu có cơ hội gặp gỡ trực tiếp, người thợ có thể trở thành cầu nối giữa sản phẩm và khách tham quan. Một lời giải thích về cách sử dụng tấm vải, một câu chuyện gắn với hoa văn hay những chia sẻ về công việc thường ngày có thể mở ra cuộc trò chuyện tự nhiên. Khác biệt ngôn ngữ khi ấy không nhất thiết là khoảng cách quá lớn nếu câu chuyện được hỗ trợ bằng hình ảnh, nội dung song ngữ và cách diễn giải gần gũi.",
        "Điều đáng quý trong cuộc gặp gỡ ấy là người làm nghề không chỉ được giới thiệu như một phần của quá khứ. Họ hiện diện với tư cách những con người đang sống cùng nghề, có trải nghiệm và cách nhìn riêng về sản phẩm mình tạo ra. Một di sản vì thế không còn là khái niệm xa xôi được nhắc đến trong lời thuyết minh, mà trở nên gần gũi qua gương mặt, giọng nói và câu chuyện của người trong cuộc.",
        { h2: "Dư âm của một cuộc gặp gỡ văn hóa" },
        "Một vị khách có thể chỉ dành vài phút trước tấm thổ cẩm, nhưng đôi khi từng ấy thời gian cũng đủ để một cái tên được ghi nhớ. Luống Nọi có thể là địa danh xa lạ với nhiều người, song qua cuộc gặp gỡ với sản phẩm thủ công, cái tên ấy có cơ hội bước vào trí nhớ của công chúng bằng một hình ảnh cụ thể. Người xem có thể muốn biết thêm về vùng đất ấy, về cộng đồng người Tày hay về những nghề thủ công vẫn hiện diện trong đời sống hôm nay.",
        "Tất nhiên, sự chú ý tại một triển lãm không đồng nghĩa với việc di sản lập tức được biết đến rộng rãi hay sản phẩm có thể tìm được thị trường mới. Nhưng một cuộc gặp gỡ được chuẩn bị tốt có thể mở ra những mối quan tâm tiếp nối: một nhà thiết kế muốn tìm hiểu chất liệu, một nhà nghiên cứu quan tâm đến kỹ thuật thủ công, hay một vị khách muốn tìm đến Cao Bằng để khám phá văn hóa địa phương. Những kết nối ấy có thể chưa hình thành ngay, nhưng chính sự tò mò ban đầu là điều khiến câu chuyện có cơ hội được tiếp tục.",
        "World Expo 2027 là một điểm đến hứa hẹn để thổ cẩm Luống Nọi được đến gần hơn với công chúng mới. Sau những ánh nhìn đầu tiên, điều còn lại không chỉ là ấn tượng về một sản phẩm thủ công, mà còn là sự tò mò về nơi sản phẩm ấy được làm ra và những con người đang gắn bó với nghề. Khi cái tên Luống Nọi được nhắc đến bên ngoài phạm vi bản làng, những giá trị văn hóa của người Tày cũng có thêm cơ hội được biết đến, được tìm hiểu và trân trọng. Đó có lẽ là ý nghĩa sâu xa hơn của việc đưa một di sản địa phương ra thế giới: để câu chuyện từ một vùng đất nhỏ có thể tiếp tục được kể trong những không gian rộng lớn hơn.",
      ],
    },
    en: {
      title: "World EXPO 2027 Meeting Point: When Local Heritage Steps into the World", slug: "world-expo-2027-meeting-point-when-local-heritage-steps-into-the-world",
      excerpt: "Amid a space where many different cultures converge, how can a piece of traditional fabric carry a story? It’s not just the work of skilled hands—each piece of cloth is linked to a land, a community, and the people who continue to create the weaving traditions of the Tày ethnic group. World Expo 2027 creates a space to imagine that encounter, where an international audience can see, hear, and discover local heritage.",
      body: [
        { h2: "When Luống Nọi brocade meets the international audience" },
        "Imagine an exhibition space where handcrafted products from various regions come together. Among different materials, forms, and cultural stories, Luống Nọi brocade can stand out in its own way: handwoven fabrics, characteristic color combinations, and patterns bearing the mark of the Tày people. There's no need for an elaborate display; sometimes, it's the simplicity of the material and the traces of labor on each item that make it appealing.",
        "There, a piece of brocade doesn’t stand alone as a simple souvenir. It represents a specific place, the people who made it, and a craft that was once part of community life. Visitors might never have heard of Luống Nọi, but through the product, they get a chance to learn about a region in Cao Bằng, where brocade weaving is tied to Tày culture. That recognition can start from a very small detail: a pattern that makes viewers pause, a color combination that sparks curiosity, or a piece of fabric that makes them want to know more about its origin.",
        "However, the presence of a local product on the international stage isn't just about where it's placed or how many eyes it attracts. What really matters is what viewers can recognize through that product. If they only see a beautiful piece of fabric, the encounter might stop at a visual impression. But when they know where the fabric comes from, who made it, and the life it’s connected to, viewers get a different cultural perspective.",
        { h2: "Let each product tell a story" },
        "Some stories can't be fully shown on a simple introduction board. With Luống Nọi brocade, that story lies in the connection between the product and the person who made it. A finished piece of fabric can carry the mark of the artisan, from color choices and pattern arrangements to the patience put into every step. That's why, when presented to an international audience, the product becomes more evocative when accompanied by the storyteller themselves.",
        "Imagine next to a product there's a picture of the artisan who made it, along with a few lines introducing their name, where they live, and their story with the craft. These seemingly simple details help viewers picture the person behind the finished piece. Instead of just receiving a ready-made product, they can understand that each piece of woven fabric takes time, skill, and accumulated experience from the maker.",
        "If there's a chance to meet in person, the artisan can become a bridge between the product and the visitors. A quick explanation about how to use the fabric, a story connected to the patterns, or sharing about everyday work can naturally start a conversation. Language differences at that point aren’t necessarily a huge barrier if the discussion is supported by images, bilingual content, and relatable explanations.",
        "What’s really valuable in that encounter is that the craftspeople aren’t just presented as a part of the past. They are there as people living with their craft, with experiences and personal perspectives on the products they create. A heritage, therefore, isn’t just a distant concept mentioned in a narration; it becomes tangible through the faces, voices, and stories of those who live it.",
        { h2: "The lingering impression of a cultural encounter" },
        "A visitor might spend only a few minutes in front of a piece of woven fabric, but sometimes that’s enough time for a name to be remembered. Luống Nọi might be an unfamiliar place to many, yet through a meeting with its handicrafts, that name has a chance to enter the public’s memory with a specific image. Viewers might want to learn more about that land, about the Tày community, or about the crafts that still exist in daily life today.",
        "Of course, attention at an exhibition doesn't automatically mean the heritage will become widely known or that the product will find a new market. But a well-prepared meeting can spark follow-up interests: a designer wanting to explore materials, a researcher curious about craftsmanship, or a visitor wanting to go to Cao Bằng to discover the local culture. Those connections might not form immediately, but it's that initial curiosity that gives the story a chance to continue.",
        "World Expo 2027 is a promising destination for Luống Nọi textiles to get closer to a new audience. After those first glances, what remains is not just the impression of a handmade product, but also curiosity about where it was made and the people dedicated to the craft. When the name Luống Nọi is mentioned beyond the village, the cultural values of the Tày people have a better chance of being known, explored, and appreciated. Perhaps that’s the deeper meaning of bringing a local heritage to the world: so that the story from a small place can continue to be told in bigger spaces.",
      ],
    },
  },

  // ---------------------------------------------------------------- History & Books
  {
    category: "roots", hero: "van-mieu-stelae", authors: ["chau"], tags: ["heritage"], publishedAt: "2026-11-27T07:00:00Z", featured: true,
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
    category: "newCurrents", hero: "den-ong-sao", authors: ["bich"], tags: ["festivals"], publishedAt: "2026-11-25T07:00:00Z", featured: true,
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
  category: "globalJourney", hero: null, authors: ["an"], tags: ["nature"], publishedAt: "2026-11-30T07:00:00Z",
  vi: {
    title: "Đà Lạt mùa hoa dã quỳ", slug: "da-lat-mua-hoa-da-quy", status: "draft",
    excerpt: "Bản nháp.",
    body: ["Bản nháp: cuối thu, dã quỳ nở vàng các triền đồi quanh Đà Lạt."],
  },
};
