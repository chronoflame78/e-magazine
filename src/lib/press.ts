import type { Locale } from "./i18n";

// Press coverage shown on the Special+ page: Khuổi Hoa articles published by other outlets.
// Hard-coded on purpose (no admin, no database): the list is short and changes rarely.
// Each card links to the outlet's page in a new tab. Images are the outlets' cover photos,
// copied to public/press/ (800×533 WebP) so the cards don't depend on the outlets' servers.
// Source: the "Special+" tab of the team's Google Doc.

/**
 * Where the press cards show: Special+ and its "Beyond the Pages" subsection, recognised by
 * their slugs in the seed data (renaming either category in the admin hides the cards).
 */
const PRESS_SLUGS: Record<Locale, { special: string; beyond: string }> = {
  vi: { special: "mo-rong", beyond: "ngoai-trang-bao" },
  en: { special: "special", beyond: "beyond-the-pages" },
};

/** "special" for Special+, "beyond" for Beyond the Pages, null for any other category. */
export function pressPage(locale: Locale, slug: string): "special" | "beyond" | null {
  const s = PRESS_SLUGS[locale];
  return slug === s.special ? "special" : slug === s.beyond ? "beyond" : null;
}

/** The Beyond the Pages page in a language, for the label above the cards. */
export const beyondPath = (locale: Locale) => `/${locale}/category/${PRESS_SLUGS[locale].beyond}`;

export const acknowledgement: Record<Locale, { title: string; paragraphs: string[] }> = {
  vi: {
    title: "Lời tri ân",
    paragraphs: [
      "Ban Biên tập Khuổi Hoa xin trân trọng cảm ơn các cơ quan báo chí, các nhà báo và biên tập viên đã đồng hành, hỗ trợ biên tập và đăng tải các tác phẩm thuộc dự án. Sự tin tưởng và sẻ chia của Quý báo đã góp phần đưa những câu chuyện về nghề dệt thổ cẩm Luống Nọi đến gần hơn với công chúng, lan tỏa vẻ đẹp văn hóa của đồng bào Tày Cao Bằng.",
      "Sự đồng hành ấy là nguồn động viên quý báu để những người trẻ làm nên Khuổi Hoa thêm vững tin trên hành trình kể chuyện di sản bằng ngôn ngữ báo chí đương đại.",
    ],
  },
  en: {
    title: "Acknowledgements",
    paragraphs: [
      "The Editorial Board of Khuổi Hoa extends its heartfelt gratitude to the media outlets, journalists and editors who have worked alongside us to refine and publish our stories. Through their generous support, the stories of Luống Nọi’s brocade weavers have reached a wider audience, bringing the rich cultural heritage of the Tày people in Cao Bằng closer to readers near and far.",
      "Their trust and encouragement inspire us, the young voices behind Khuổi Hoa, to continue telling stories of living heritage through the lens of contemporary journalism.",
    ],
  },
};

export type PressItem = {
  url: string;
  outlet: string;
  publishedAt: string;
  image: string;
  vi: { title: string; excerpt: string };
  en: { title: string; excerpt: string };
};

/** Newest first. */
export const pressItems: PressItem[] = [
  {
    url: "https://petrotimes.vn/net-doc-dao-trong-hoa-van-tho-cam-luong-noi-749864.html",
    outlet: "Petrotimes",
    publishedAt: "2026-12-24T20:00:50+07:00",
    image: "/press/petrotimes.webp", // the article’s first photo: its cover is the same as Sóng Trẻ’s
    vi: {
      title: "Nét độc đáo trong hoa văn thổ cẩm Luống Nọi",
      excerpt: "Trên những tấm thổ cẩm của người Tày ở xóm Cốc Chủ (trước đây là xóm Luống Nọi), xã Hà Quảng, tỉnh Cao Bằng, mỗi hoa văn không chỉ để làm đẹp mà còn là một “mã ký hiệu” gắn chặt với phong tục và đời sống tinh thần bản địa. Khi chất liệu truyền thống ngày càng được quan tâm trong nghiên cứu và thiết kế đương đại, việc tìm hiểu đúng ý nghĩa của từng họa tiết trở thành yêu cầu quan trọng để gìn giữ giá trị văn hóa vốn có.",
    },
    en: {
      title: "The Distinctive Motifs of Luống Nọi Brocade",
      excerpt: "On the brocade of the Tày people in Cốc Chủ hamlet (formerly Luống Nọi hamlet), Hà Quảng commune, Cao Bằng province, each motif is not only decorative but also a “code” closely bound to local customs and spiritual life. As traditional materials draw growing interest in contemporary research and design, understanding the true meaning of each motif has become essential to preserving its cultural value.",
    },
  },
  {
    url: "https://www.giaitrivanhoa.vn/2026/12/tram-nam-det-nen-mot-nep-lang.html",
    outlet: "Giải trí Văn hóa",
    publishedAt: "2026-12-15T12:00:00+07:00",
    image: "/press/gtvh.webp",
    vi: {
      title: "Trăm năm dệt nên một nếp làng",
      excerpt: "Từ những khung cửi tự cung tự cấp trong mỗi nếp nhà của đồng bào dân tộc Tày tại xóm Cốc Chủ (xã Hà Quảng, tỉnh Cao Bằng), nghề dệt thổ cẩm truyền thống đã trải qua hành trình hơn 500 năm bền bỉ tiếp nối. Giữa nhịp sống hiện đại, ngọn lửa di sản ấy đang được thắp sáng trở lại từ chính đôi tay và tư duy đổi mới của thế hệ trẻ bản địa.",
    },
    en: {
      title: "Centuries of Weaving a Village Tradition",
      excerpt: "From self-sufficient looms in every Tày household in Cốc Chủ hamlet (Hà Quảng commune, Cao Bằng province), traditional brocade weaving has endured an unbroken journey of more than 500 years. Amid modern life, that heritage flame is being rekindled through the hands and innovative mindset of the local younger generation.",
    },
  },
  {
    url: "https://songtre.com.vn/nan-giai-bai-toan-thieu-hut-nguoi-ke-can-cua-nghe-det-tho-cam-luong-noi-p37113.html",
    outlet: "Sóng Trẻ",
    publishedAt: "2026-12-04T11:10:57+07:00",
    image: "/press/songtre.webp",
    vi: {
      title: "Nan giải bài toán thiếu hụt người kế cận của nghề dệt thổ cẩm Luống Nọi",
      excerpt: "Gắn bó với khung cửi suốt 52 năm, Nghệ nhân Ưu tú Nông Thị Thược (65 tuổi, xóm Cốc Chủ, xã Hà Quảng, tỉnh Cao Bằng) là thế hệ thứ tư trong gia đình tiếp nối nghề dệt thổ cẩm Luống Nọi truyền thống của người Tày. Dù nghề đã được ghi danh Di sản văn hóa phi vật thể quốc gia, trăn trở lớn nhất của bà vẫn là khoảng trống thế hệ kế cận.",
    },
    en: {
      title: "The Hard Search for Successors to Luống Nọi Brocade Weaving",
      excerpt: "Having spent 52 years at the loom, Meritorious Artisan Nông Thị Thược, 65, of Cốc Chủ hamlet, Hà Quảng commune, Cao Bằng province, is the fourth generation of her family to carry on the Tày people’s Luống Nọi brocade weaving. Even though the craft is now a National Intangible Cultural Heritage, her deepest concern remains the lack of a next generation.",
    },
  },
  {
    url: "https://ngaynay.vn/tho-cam-luong-noi-de-khung-cui-khong-chi-ke-chuyen-qua-khu-post178508.html",
    outlet: "Ngày Nay",
    publishedAt: "2026-11-24T14:48:28+07:00",
    image: "/press/ngaynay.webp",
    vi: {
      title: "Thổ cẩm Luống Nọi: Để khung cửi không chỉ kể chuyện quá khứ",
      excerpt: "Từ khung cửi truyền thống của người Tày ở Cao Bằng đến những ý tưởng thiết kế đương đại, thổ cẩm Luống Nọi đang đứng trước cơ hội tiếp cận công chúng trẻ và mở rộng thị trường. Tuy nhiên, để sáng tạo thực sự trở thành động lực bảo tồn, việc đổi mới cần bắt đầu từ sự thấu hiểu di sản, gắn với sinh kế và bảo đảm quyền lợi của cộng đồng nắm giữ nghề truyền thống.",
    },
    en: {
      title: "Luống Nọi Brocade: So the Loom Tells More Than Stories of the Past",
      excerpt: "From traditional Tày looms in Cao Bằng to contemporary design concepts, Luống Nọi brocade has a chance to reach younger audiences and wider markets. Yet for creativity to truly drive preservation, innovation must begin with a deep understanding of heritage, tie in with livelihoods and safeguard the rights of the community that holds the craft.",
    },
  },
  {
    // Republished from the Ngày Nay article above, under its own title and introduction.
    url: "https://unesco-cep.org.vn/tho-cam-luong-noi-doi-moi-de-di-san-song-cung-thoi-dai/",
    outlet: "UNESCO-CEP",
    publishedAt: "2026-11-24T14:48:00+07:00",
    image: "/press/unesco-cep.webp", // a photo from the article: its cover is the same as Ngày Nay’s
    vi: {
      title: "Thổ cẩm Luống Nọi: Đổi mới để di sản sống cùng thời đại",
      excerpt: "Làng nghề dệt thổ cẩm Luống Nọi, thuộc xóm Cốc Chủ (xã Hà Quảng, tỉnh Cao Bằng), là nơi lưu giữ nghề dệt thủ công truyền thống lâu đời của người Tày. Được ghi danh là Di sản văn hóa phi vật thể quốc gia và nằm trong vùng Công viên địa chất toàn cầu UNESCO Non nước Cao Bằng, nghề dệt thổ cẩm nơi đây đang có thêm cơ hội phát huy giá trị thông qua việc kết hợp chất liệu truyền thống với các sản phẩm mang ngôn ngữ thiết kế đương đại, qua đó tiếp cận gần hơn với công chúng trẻ.",
    },
    en: {
      title: "Luống Nọi Brocade: Innovating So Heritage Lives with the Times",
      excerpt: "The Luống Nọi brocade weaving village in Cốc Chủ hamlet, Hà Quảng commune, Cao Bằng province, preserves a long-standing handweaving tradition of the Tày people. Recognised as National Intangible Cultural Heritage and set within the Non nước Cao Bằng UNESCO Global Geopark, the craft is finding new opportunities by combining traditional materials with products in a contemporary design language, bringing it closer to young audiences.",
    },
  },
  {
    url: "https://kinhtemoitruong.vn/tho-cam-tay-luong-noi-va-bai-toan-sinh-ke-giua-thi-truong-hien-dai-120174.html",
    outlet: "Kinh tế Môi trường",
    publishedAt: "2026-11-23T19:26:52+07:00",
    image: "/press/ktmt.webp",
    vi: {
      title: "Thổ cẩm Tày Luống Nọi và bài toán sinh kế giữa thị trường hiện đại",
      excerpt: "Trước áp lực cạnh tranh từ hàng dệt may công nghiệp giá rẻ, nghề dệt thổ cẩm truyền thống của người Tày ở xóm Cốc Chủ (xã Hà Quảng, tỉnh Cao Bằng) đang nỗ lực tìm hướng đi mới. Gắn kết bảo tồn di sản với du lịch trải nghiệm và mở rộng đầu ra thương mại được xem là chìa khóa để giữ lửa khung cửi.",
    },
    en: {
      title: "Luống Nọi Tày Brocade and the Livelihood Equation in Today’s Market",
      excerpt: "Facing competitive pressure from low-cost industrial textiles, the traditional brocade weaving craft of the Tày people in Cốc Chủ hamlet, Hà Quảng commune, Cao Bằng province, is working to chart a new path. Linking heritage preservation with experiential tourism and expanding commercial outlets is seen as key to keeping the looms running.",
    },
  },
];
