# DỰ ÁN: Website giới thiệu sản phẩm mỹ phẩm DSS Lab (tên cũ: DSS HOMELAB, đổi 2026-12)

## Mục tiêu
Website catalogue sản phẩm. KHÔNG có giỏ hàng, KHÔNG thanh toán.
Khách xem sản phẩm -> bấm nút chuyển sang Shopee / TikTok Shop / Zalo / Facebook / Gọi điện.
Có CMS để chủ shop tự CRUD sản phẩm.

## Stack (KHÔNG được đổi nếu không hỏi tôi)
- Next.js (App Router, TypeScript)
- Payload CMS 3 nhúng chung repo (route /admin)
- Database: Postgres (Neon)
- Storage ảnh: Cloudflare R2
- UI: Tailwind + shadcn/ui
- Deploy: Vercel

## Design system
Phong cách: tối giản (minimal), nền trắng, nhiều khoảng trắng, điểm nhấn xanh pastel.
Trích từ bản hi-fi trong wireframe (trắng / xám #F2F2F2 / xanh nhạt #EFF9FF).
Mọi màu/font phải khai báo thành CSS variable trong globals.css + tailwind config.
KHÔNG hardcode màu trong component.

### Font
- Heading / tiêu đề / logo / giá tiền: **Jost** (weight 500, 600). Tiêu đề section viết HOA + letter-spacing 2–3px.
- Body / mô tả / nút / text thường: **Mulish** (weight 300–600).
- Nạp qua `next/font/google`. Fallback: `system-ui, sans-serif`.

### Bảng màu (CSS variables đặt trong globals.css)
Nền & bề mặt
- `--bg`            #FFFFFF   (nền trang, nền card)
- `--surface`      #F2F2F2   (nền ảnh placeholder / vùng trung tính)
- `--accent`       #EFF9FF   (xanh pastel: thanh khuyến mãi, nền hero, nút Zalo, chip nổi bật)
- `--accent-strong`#E6F3FD   (xanh đậm hơn 1 nấc, dùng cho hover/hoạ tiết)

Chữ
- `--ink`          #1A1A1A   (chữ chính + nền nút primary)
- `--ink-soft`     #666666   (mô tả, đoạn văn phụ)
- `--muted`        #888888   (chú thích)
- `--muted-2`      #999999   ("Xem tất cả", breadcrumb, caption mờ)
- `--muted-3`      #AAAAAA   (placeholder input, text rất mờ)

Viền & đường kẻ
- `--border`       #E4E4E4   (viền card sản phẩm)
- `--border-strong`#D9D9D9   (viền input, nút icon tròn)
- `--border-subtle`#EEEEEE   (đường kẻ ngăn trong accordion)

Link / chữ tương tác
- `--brand-blue`      #2A78D6
- `--brand-blue-hover`#1A5CB0

### Màu badge tình trạng kho (stockStatus) — bắt buộc, KHÔNG hiện số tồn
Suy ra từ bộ pastel của wireframe, khai thành variable:
- Còn hàng:     nền `--badge-in`  #D9ECD9, chữ #2F6B3D
- Sắp hết hàng: nền `--badge-low` #FBE8C8, chữ #8A5A12
- Hết hàng:     nền `--badge-out` #F2F2F2, chữ #999999

### Màu thương hiệu nút mua (khai thành variable, KHÔNG hardcode)
Đây là màu chính thức của từng kênh, dùng cho icon/viền nút:
- `--shopee`   #EE4D2D
- `--tiktok`   #000000
- `--zalo`     #0068FF  (nhưng nút Zalo trong UI dùng nền `--accent` #EFF9FF cho nhã)
- `--facebook` #1877F2
- `--call`     #1A1A1A  (dùng `--ink`)

### Bo góc (radius)
- `--radius-sm`  10px  (thumbnail ảnh)
- `--radius`     12px  (card nhỏ, popover, ô liên hệ)
- `--radius-lg`  14px  (card sản phẩm, hero, banner)
- `--radius-xl`  16px  (container lớn / khối chính)
- `--radius-pill`22px  (nút CTA dạng viên thuốc)
- Nút icon / avatar: bo tròn 50% (`rounded-full`)

### Đổ bóng (shadow)
- `--shadow-sm`  0 1px 3px rgba(0,0,0,.06)    (card thường)
- `--shadow-md`  0 4px 12px rgba(0,0,0,.08)   (nút nổi quick-contact)
- `--shadow-lg`  0 6px 20px rgba(0,0,0,.07)   (card popover nổi trên ảnh)

### Spacing & layout
- Padding ngang khung nội dung: 36px (desktop) / 16–18px (mobile).
- Khoảng cách grid sản phẩm: gap 16px. Desktop 4 cột, mobile cuộn ngang hoặc 1–2 cột.
- Gap nội bộ trong card: 8px. Nhịp dọc giữa các section: 24–34px.
- Khung nội dung tối đa ~1000px, căn giữa.

### Style nút (button)
- **Primary / CTA** ("Mua ngay", "Liên hệ đặt hàng"): nền `--ink`, chữ trắng, `--radius-pill`,
  padding ~11px 24px, Mulish 14px, letter-spacing .3px, thường kèm mũi tên "→".
  Hover: giảm nhẹ độ đậm (opacity ~.9).
- **Secondary** ("Chi tiết", "Xem tất cả"): nền trong suốt, viền 1px `--ink`, chữ `--ink`,
  bo pill ~16px, cỡ 11.5–12px.
- **Accent / Zalo**: nền `--accent`, chữ `--ink`.
- **Nút icon tròn** (♡ yêu thích, mũi tên slider, nav): viền 1px `--border-strong`, tròn 50%,
  kích thước 28–46px, nền trắng.
- **Hàng nút liên hệ nhanh** (Gọi / Nhắn tin / Zalo): viền 1px `--border`, `--radius`,
  ô Zalo tô nền `--accent`.
- **Quick-contact nổi** (góc phải, cố định): các nút tròn 42–46px, nền trắng, `--shadow-md`,
  riêng Zalo nền `--accent`.

## Data model
Product: title, slug, images[], price, compareAtPrice?, stock(number),
se, category(rel), sortOrder, published(bool),
  links{shopee, tiktok, zalo, facebook, hotline}, seo{title, description, ogImage}
Category: name, slug, sortOrder
SiteSettings (global): logo, hotline, các link social, SEO mặc định, banner trang chủ

## Quy tắc bắt buộc
- Mobile-first. 80% traffic là mobile.
- KHÔNG hiển thị con số tồn kho ra frontend. (2026-12: PM yêu cầu ẨN LUÔN badge còn/sắp hết/hết hàng
  ở mọi nơi — thẻ SP, popup, trang chi tiết. stockStatus vẫn dùng ngầm: hết hàng → ẩn nút mua trên sàn,
  CTA chuyển sang "Liên hệ mua"; JSON-LD availability giữ cho SEO. Component StockBadge giữ lại, chưa dùng.)
- Ngôn ngữ giao diện: tiếng Việt.
- Mọi nút bấm mua/liên hệ/xem SP phải có thuộc tính data-* đo lường (trackAttrs trong src/lib/tracking.ts) theo spec tracking
  của PM (2026-12-18) — xem mục ĐO LƯỜNG ở Sprint 6. (Bỏ cách cũ: event click_* push dataLayer.)
- Sau mỗi tính năng: chạy `npm run build`, tự sửa hết lỗi, rồi git commit với message rõ ràng.
- Không tự cài thêm thư viện lớn nếu chưa hỏi tôi.
- Tôi là PM không biết code. Giải thích ngắn gọn bằng tiếng Việt, luôn nói rõ tôi cần tự tay làm gì (tạo tài khoản, lấy API key, dán biến môi trường...).

## Trạng thái
Sprint 1: ✅ HOÀN THÀNH (backend/CMS, chưa làm frontend cho khách)
- Next.js 16 + Payload 3.86 nhúng chung repo, admin ở /admin, adapter Postgres (Neon)
- Collections: Products, Categories, Media, Users; Global: SiteSettings
- stockStatus tự tính từ stock (readonly); slug tự sinh (bỏ dấu tiếng Việt), sửa tay được
- Upload ảnh lên Cloudflare R2 + resize 4 size (thumbnail/card/feature/og)
- Design tokens (globals.css + tailwind.config) theo mục Design system ở trên
- Đã thêm field `description` (richText) cho Product ngoài data model gốc
- Seed: 1 admin + 2 danh mục + 3 sản phẩm (npm run seed)

Sprint 2: ✅ HOÀN THÀNH (frontend cho khách, mobile-first)
- Lấy dữ liệu bằng Payload Local API trong server component (src/lib/queries.ts), không gọi REST
- Layout chung: Header (logo/menu/hotline + MobileNav drawer), Footer (brand/menu/social), nút Zalo+Call nổi góc phải
- Trang chủ (/): banner từ SiteSettings (có fallback), chip danh mục, grid SP nổi bật
- Danh sách (/san-pham): grid, lọc theo ?category=slug, sắp theo sortOrder
- Chi tiết (/san-pham/[slug]): gallery, giá + giá gạch, badge kho, mô tả, tabs Công dụng/Thành phần INCI/HDSD, khối nút mua, SP liên quan
- <BuyButtons/>: chỉ render nút có link; nút gọi dùng tel:; hết hàng → disable nút mua + hiện "Tạm hết hàng"; bắn GA4 event click_*
- Trang /gioi-thieu (tĩnh) và /lien-he (từ SiteSettings)
- Loading skeleton qua <Suspense> trong trang (2026-12: trang chủ bỏ skeleton vì lọc trên trình duyệt) (KHÔNG dùng loading.tsx vì nó làm notFound() trả 200 thay vì 404), empty state, not-found (404 chuẩn)
- (2026-12: GA4 giờ cấu hình trong GTM, xem Sprint 6) Thêm 3 field cho Product: benefits(richText), ingredients(textarea), howToUse(richText)
- LƯU Ý cho sprint sau: không đặt loading.tsx ở gốc (frontend) hay ở san-pham/ vì sẽ phá HTTP 404 của trang chi tiết

Sprint 3: ✅ HOÀN THÀNH (SEO + Analytics + tối ưu tốc độ)
- generateMetadata động mọi trang (title/description/OG/canonical), fallback SiteSettings; metadataBase
- sitemap.xml + robots.txt tự sinh từ Payload (src/app/sitemap.ts, robots.ts)
- JSON-LD: Organization (layout), Product (offers + availability map từ stockStatus), BreadcrumbList (trang chi tiết)
- Analytics: (2026-12 đã chuyển sang Google Tag Manager — xem mục ĐO LƯỜNG ở Sprint 6)
- Ảnh: next/image + sizes khắp nơi, priority cho banner/gallery hero, lazy dưới màn hình; CLS = 0
- Lighthouse mobile (bản production, cache ấm): Trang chủ perf 92-94, Chi tiết LCP 2.4s;
  SEO 100, a11y 94-96, best-practices 96. Dao động điểm perf local là do tải máy (Chrome nhiều tab),
  production trên Vercel (CDN) sẽ ổn định ≥90.

Sprint 4: ✅ HOÀN THÀNH (tài liệu deploy, chưa deploy — chờ PM tự bấm)
- clientUploads chỉ bật trên Vercel (Boolean(process.env.VERCEL)) để tránh giới hạn 4.5MB
  của serverless khi upload ảnh; local vẫn upload qua server (không cần CORS localhost)
- DATABASE_URI production PHẢI dùng chuỗi Neon POOLED (host có -pooler)
- README.md: chạy local, backup DB (Neon PITR / pg_dump), thêm sản phẩm
- DEPLOY.md: checklist env, GitHub→Vercel, DNS (A @ 76.76.21.21 / CNAME www),
  CORS R2, kiểm tra sau deploy, submit sitemap lên Search Console
- (Cập nhật 2026-12) ĐÃ deploy: remote GitHub nhatanh9515/dss-lab-website, Vercel tự deploy khi push `main`.
  Live: https://dss-lab-website.vercel.app. Theo dõi deploy: `gh api repos/nhatanh9515/dss-lab-website/commits/<sha>/status`.

Sprint 5: ✅ TĂNG TỐC (2026-08)
- Nguyên nhân chậm: (1) mọi request đều query Neon; (2) function Vercel chạy mặc định ở Mỹ
  trong khi Neon ở ap-southeast-1 → mỗi query đi vòng Thái Bình Dương; (3) cold start Payload.
- Fix: `unstable_cache` cho toàn bộ query trong src/lib/queries.ts (tag `payload-content`, TTL 1h)
- src/lib/revalidate.ts + hook afterChange/afterDelete ở Products/Categories/Media/SiteSettings
  → sửa trong /admin là xoá cache ngay (revalidateTag + revalidatePath).
  LƯU Ý: Next 16 đổi chữ ký `revalidateTag(tag, profile)` — bắt buộc truyền profile ('max').
- /san-pham/[slug]: generateStaticParams + `export const revalidate = 3600` → SSG, CDN trả tĩnh.
  Đã kiểm tra slug không tồn tại vẫn trả HTTP 404 đúng.
- vercel.json: `"regions": ["sin1"]`.
- CÒN LẠI: trang chủ "/" vẫn dynamic vì đọc searchParams (?category, ?q). Muốn tĩnh hoàn toàn
  phải tách bộ lọc ra route riêng (vd /danh-muc/[slug]) — chưa làm, cần PM duyệt vì đổi URL.

Sprint 6: ✅ POPUP SẢN PHẨM + NÚT CTA (2026-12)
- Trang chủ bỏ banner lớn (field homeBanners trong CMS vẫn giữ, có ghi chú "đang ẩn").
- Popup sản phẩm = Next "intercepting route": src/app/(frontend)/@modal/(.)san-pham/[slug]
  + @modal/default.tsx + @modal/[...catchAll] (đóng popup khi điều hướng). Layout nhận prop `modal`.
  Bấm SP trong web → popup (<dialog>, mobile trượt từ đáy), URL đổi thành /san-pham/<slug>,
  Back/Esc/bấm nền → đóng. Mở thẳng link/F5 → trang chi tiết đầy đủ (giữ SEO). Đã test 404 vẫn đúng.
- Link mở popup dùng scroll={false} để không nhảy lên đầu trang.
- Nút CTA (src/lib/contact.ts resolveCta + components/product/ProductCta.tsx), dùng ở thẻ SP và popup:
  có links.shopee & còn hàng → "Mua ngay" (Shopee); ngược lại → "Liên hệ mua" mở MESSENGER
  (links.facebook của SP → floatingContact.messengerUrl, gắn ?ref=<slug>), tự copy sẵn tin nhắn
  (tên, giá, link SP) + toast hướng dẫn dán; không có Messenger → Zalo → gọi điện.
  GA4: Messenger bắn click_facebook.
- Token mới: --overlay (nền mờ sau popup/menu).
- Đổi tên thương hiệu DSS HOMELAB → "DSS Lab" (SITE_NAME trong src/lib/site.ts; logo hiển thị
  viết HOA bằng CSS → "DSS LAB"). SEO title sản phẩm KHÔNG nối tên thương hiệu (layout tự nối "| DSS Lab").
  Giữ nguyên tên kỹ thuật: bucket R2 dss-homelab-media, repo, package name, email admin seed.
- Nút nổi góc phải (CMS > Cấu hình website > Nút liên hệ nổi): Messenger + Zalo (zalo.me/0979714503),
  đã TẮT nút gọi điện.
- LƯU Ý CACHE: sửa dữ liệu bằng script (tsx, ngoài Next) KHÔNG xoá cache → web live cập nhật chậm tới 1h.
  Muốn thấy ngay: vào /admin → Cấu hình website → bấm Lưu (hook revalidate chạy trên Vercel).
  Build local cũng giữ cache cũ ở .next.nosync/cache/fetch-cache — xoá thư mục đó trước khi build để test dữ liệu mới.
- Bố cục popup: ảnh nhỏ (120px mobile / 220px desktop) bên trái + thông tin chung bên phải;
  chi tiết (Công dụng/Thành phần/HDSD/Lưu ý) xếp dọc bên dưới. Popup rộng tối đa 640px.
  Sau showModal() chuyển focus vào vùng nội dung để nút ✕ không hiện viền focus.
- Thẻ SP: giá ở trên, hàng dưới gồm "Chi tiết" + CTA cùng dòng, 2 nút RỘNG/CAO BẰNG NHAU (grid-cols-2,
  cỡ chung CARD_BTN_SIZE trong components/product/card-button.ts; màn <340px xếp chồng). Mọi nút CTA nền --ink
  (PM đã thử xanh rồi chọn lại đen).
- Nút nổi Zalo dùng icon Zalo tự vẽ (components/icons/ZaloIcon.tsx — lucide không có icon Zalo).
- Menu (header/mobile/footer) chỉ còn "Sản phẩm" + "Liên hệ". Trang /gioi-thieu ẩn khỏi menu & sitemap
  nhưng vẫn mở được bằng link trực tiếp.
- Trang /lien-he: khối nổi bật đầu trang với nút "Xem danh sách sản phẩm →" về trang chủ.
- Tên miền chính: https://www.dssofficial.com (dssofficial.com tự chuyển sang www). Canonical/OG/sitemap ở production
  dùng hằng PRODUCTION_URL trong src/lib/site.ts (không phụ thuộc biến NEXT_PUBLIC_SERVER_URL trên Vercel).
- BỘ LỌC TỨC THÌ (trang chủ): server render sẵn TOÀN BỘ SP (thẻ SP là server component truyền vào
  client component ProductCatalog). Bấm chip danh mục / gõ ô tìm kiếm ở header chỉ ẩn-hiện thẻ trên trình duyệt
  + đổi URL bằng history.pushState/replaceState (Next tự đồng bộ useSearchParams) → không gọi máy chủ.
  Tìm kiếm không dấu (src/lib/catalog.ts normalizeSearch). UrlSync (useSearchParams, bọc Suspense) bắt Back/Forward
  & link "/"; bỏ qua khi pathname ≠ "/" (popup SP đang mở) để giữ bộ lọc phía sau popup.
  Trang chủ CỐ Ý để dynamic: đã thử build tĩnh nhưng router Next 16 nhớ URL ?category= của lần mở đầu
  và chuyển ngược về đó khi bấm logo/menu "Sản phẩm" → đừng chuyển sang static nếu chưa xử lý được lỗi này.
  Đã xoá ProductList + ProductCardSkeleton (không còn dùng).
- LƯU Ý JSX: viết `{SITE_NAME} qua` cuối dòng bị mất dấu cách khi build → câu có biến thì gộp thành 1 template string.
- ĐO LƯỜNG = GOOGLE TAG MANAGER (container GTM-T6L5TD3N, components/analytics/Analytics.tsx qua @next/third-parties;
  CHỈ nạp khi VERCEL_ENV=production, test local đặt NEXT_PUBLIC_GTM_ID). GA4/Clarity/Meta & TikTok Pixel cấu hình TRONG GTM —
  code KHÔNG cài gtag/pixel/script nào. Theo spec tracking "cách B" của PM (18/12/2026), code chỉ làm 2 việc:
  1) Gắn data-* lên chính thẻ <a>/<button> (helper trackAttrs, src/lib/tracking.ts). GTM khớp CHÍNH XÁC chuỗi:
     data-track ∈ select_item | buy_click | contact_click | social_click | product_tab_click | filter_category;
     data-location ∈ product_card | related_products | product_detail (cả popup) | header | footer | floating_button |
     contact_page | filter_bar; data-platform shopee|messenger|zalo|facebook|tiktok (+instagram/youtube/call nếu CMS bật);
     data-product-id(slug)/-name/-category(slug DM)/-price(số nguyên); data-tab cong-dung|thanh-phan-inci|hdsd|luu-y;
     data-category = slug DM hoặc tat-ca. KHÔNG lồng 2 phần tử [data-track]. Đổi/thêm giá trị → báo PM sửa GTM trước.
     select_item ở trang chủ: data-list-name ("Tất cả sản phẩm" / tên DM / "Kết quả tìm kiếm") + data-index (từ 1, theo
     SP đang hiện) do ProductCatalog gắn thẳng vào DOM mỗi khi lọc (thẻ SP là server component). SP liên quan: list
     "Sản phẩm liên quan". Nút nổi: kèm id+tên SP đang xem (TrackViewItem đăng ký vào store trong tracking.ts).
  2) Push dataLayer view_item (ecommerce GA4, kèm {ecommerce:null} trước) — components/analytics/TrackViewItem, đặt ở
     trang chi tiết VÀ popup; chạy lại khi slug đổi; đợi 'gtm.js' vào dataLayer rồi mới push. KHÔNG push page_view.
  - Link mua bị Next <Link>/chip lọc gọi preventDefault → trigger GTM phải là "All Elements"/closest, không dùng "Just Links"
    có Check Validation.
  - Tìm kiếm: GA4 tự đọc ?q= khi URL đổi → ô tìm kiếm lọc NGAY qua CATALOG_SEARCH_EVENT (src/lib/catalog.ts) nhưng chỉ ghi
    ?q= lên URL khi ngừng gõ 1s / Enter / rời ô (tránh ghi "k","ke","kem"). Tham số là q (spec PM ghi nhầm là search).
  - Trang chi tiết SP không bán Shopee (hoặc hết hàng) có nút "Liên hệ mua" (ProductCta, Messenger ?ref=slug) trong BuyButtons.
  - Trang /lien-he có thêm ô Messenger (floatingContact.messengerUrl).
- BỘ LỌC LOẠI DA = DROPDOWN (2026-12-18, PM yêu cầu) cùng hàng tiêu đề danh sách (CategoryDropdown trong ProductCatalog):
  nút "Loại da: <đang chọn> ▾" + danh sách link. KHÔNG đổi sang <select> gốc — GTM đo filter_category bằng cú bấm vào
  [data-track], chọn <option> không tạo cú bấm. Danh sách luôn trong DOM (đóng = class hidden). Đóng khi bấm ra ngoài / Esc.
  Không đóng menu theo blur (iOS chạm link không focus → menu ẩn trước khi click, click rơi xuống thẻ SP bên dưới).
- Google Search Console: thẻ xác minh google-site-verification nằm trong generateMetadata của (frontend)/layout.tsx
  (field verification.google) — KHÔNG xoá, mất thẻ là Search Console mất quyền xác minh.
  - CHƯA LÀM (chờ PM): thông báo thu thập dữ liệu/cookie theo NĐ 13/2023 — cần câu chữ pháp lý duyệt + trang chính sách.
