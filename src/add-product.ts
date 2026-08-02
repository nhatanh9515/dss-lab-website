/**
 * Thêm/cập nhật MỘT sản phẩm vào CMS mà KHÔNG xoá gì cả.
 * (Khác với import-products.ts — script đó xoá sạch rồi tạo lại toàn bộ.)
 *
 * Cách dùng: sửa hằng số `product` bên dưới rồi chạy `npx tsx src/add-product.ts`.
 * Nếu slug đã tồn tại thì cập nhật, chưa có thì tạo mới — chạy lại nhiều lần vẫn an toàn.
 */
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const { loadEnvConfig } = require('@next/env') as typeof import('@next/env')
loadEnvConfig(process.cwd())

// ---- Helper tạo richText Lexical (giống import-products.ts) ----------------
const paragraph = (text: string) => ({
  type: 'paragraph',
  format: '' as const,
  indent: 0,
  version: 1,
  direction: 'ltr' as const,
  textFormat: 0,
  children: [
    { type: 'text', format: 0, style: '', mode: 'normal', detail: 0, text, version: 1 },
  ],
})

const richFromParagraphs = (paragraphs: string[]) => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: paragraphs.map(paragraph),
  },
})

const clean = (t: string) =>
  t
    .replace(/\\\./g, '.')
    .replace(/[ \t]+/g, ' ')
    .trim()

const paragraphsOf = (text: string): string[] => {
  const c = clean(text)
  if (c.includes('•')) {
    return c
      .split('•')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => '• ' + s)
  }
  const steps = c
    .split(/(?=\b\d\.\s)/)
    .map((s) => s.trim())
    .filter(Boolean)
  if (steps.length > 1) return steps
  return [c]
}

const richText = (text: string) => richFromParagraphs(paragraphsOf(text))
const richBenefits = (congDung: string, moTa: string) =>
  richFromParagraphs([clean(congDung), ...paragraphsOf(moTa)])

// ---- Sản phẩm cần thêm -----------------------------------------------------
const product = {
  title: 'Power Bleach',
  slug: 'power-bleach',
  short: 'Serum chấm thâm nồng độ cao',
  category: 'Da tăng sắc tố',
  congDung: 'Chấm thâm tại chỗ — làm mờ thâm mụn, đốm nâu, vùng da sạm màu',
  moTa: 'Serum chấm thâm nồng độ cao, tấn công vết thâm theo nhiều hướng cùng lúc. Glycolic acid 8% (đã trung hoà) đẩy nhanh quá trình thay mới tế bào, bào mòn lớp sừng sạm màu giúp vết thâm mờ nhanh hơn và mở đường cho hoạt chất thấm sâu. Bộ ba ức chế tyrosinase — Alpha-Arbutin 5%, Kojic Dipalmitate 4% và EAA 5% (3-O-Ethyl Ascorbic Acid, dẫn xuất Vitamin C bền vững) — chặn quá trình sinh melanin ngay từ gốc, đồng thời chống oxy hoá và làm sáng. Tranexamic acid 4% cắt tín hiệu viêm gây tăng sắc tố, đặc biệt hiệu quả với thâm sau mụn và thâm đỏ. Retinol bọc liposome đẩy nhanh tái tạo bề mặt mà giảm tối đa kích ứng. Chiết xuất Hoa cúc (Chamomile) và Cam thảo (Licorice) làm dịu, giảm đỏ; Dimethyl isosorbide giúp hoạt chất thấm sâu và đều hơn; Vitamin E chống oxy hoá, bảo vệ da.',
  hdsd: 'Dùng BUỔI TỐI, trên da sạch và khô hoàn toàn (chờ 5–10 phút sau rửa mặt). 1. Chấm một lượng nhỏ lên đúng vết thâm hoặc vùng da sạm màu — không cần thoa toàn mặt. 2. Chờ thấm 10–15 phút rồi thoa kem dưỡng ẩm phục hồi (Ultrasilky). Tần suất: bắt đầu 2–3 tối/tuần, sau 2–3 tuần da quen thì tăng dần lên hằng đêm. Kiên trì tối thiểu 8–12 tuần để thấy kết quả rõ rệt. BAN NGÀY BẮT BUỘC dùng kem chống nắng SPF 50+.',
  thanhPhan:
    'Glycolic acid 8%, Alpha-Arbutin 5%, EAA (3-O-Ethyl Ascorbic Acid) 5%, Tranexamic acid 4%, Kojic Dipalmitate 4%, Chamomile extract 2%, Licorice extract 2%, Retinol liposome 0.5%, Tocopherols (Vitamin E) 0.2%',
  luuY: '• Sản phẩm chứa AHA nồng độ cao và Retinol — BẮT BUỘC dùng kem chống nắng SPF 50+ ban ngày, nếu không vết thâm có thể đậm hơn. • KHÔNG dùng cho phụ nữ mang thai và cho con bú (chứa Retinol). • Nên test trên vùng da nhỏ (quai hàm/sau tai) trước lần đầu sử dụng. • Châm chích nhẹ trong vài phút đầu là phản ứng bình thường; nếu rát nhiều thì rửa lại và giảm tần suất. • Không dùng chung cùng buổi với Tretinoin (Spotless, Retinolift), Retinol (Finewine) hoặc AHA/BHA nồng độ cao khác. • Tránh vùng mắt, khoé mũi, khoé miệng và vùng da đang tổn thương hở.',
  price: 980000,
  volume: '30ml',
  stock: 100,
  published: true,
}

// ---- Chạy ------------------------------------------------------------------
const run = async () => {
  const [{ getPayload }, { default: config }] = await Promise.all([
    import('payload'),
    import('./payload.config'),
  ])
  const payload = await getPayload({ config })

  // Tìm danh mục theo tên
  const cat = await payload.find({
    collection: 'categories',
    where: { name: { equals: product.category } },
    limit: 1,
    depth: 0,
  })
  if (cat.docs.length === 0) {
    throw new Error(`Không tìm thấy danh mục "${product.category}"`)
  }

  // Đặt sortOrder xuống cuối danh sách
  const all = await payload.find({ collection: 'products', limit: 1000, depth: 0 })
  const maxOrder = all.docs.reduce((m, d) => Math.max(m, d.sortOrder ?? 0), 0)

  const data = {
    title: product.title,
    slug: product.slug,
    description: richText(product.short),
    benefits: richBenefits(product.congDung, product.moTa),
    ingredients: clean(product.thanhPhan),
    howToUse: richText(product.hdsd),
    cautions: richText(product.luuY),
    price: product.price,
    volume: product.volume,
    stock: product.stock,
    category: cat.docs[0].id,
    published: product.published,
    seo: {
      // KHÔNG thêm "| DSS HOMELAB" — layout đã tự nối tên thương hiệu vào rồi
      // (title.template trong app/(frontend)/layout.tsx), thêm nữa sẽ bị lặp 2 lần.
      title: product.title,
      description: product.short,
    },
  }

  const existing = all.docs.find((d) => d.slug === product.slug)
  if (existing) {
    await payload.update({ collection: 'products', id: existing.id, data })
    payload.logger.info(`✓ Đã CẬP NHẬT sản phẩm: ${product.title}`)
  } else {
    await payload.create({
      collection: 'products',
      data: { ...data, sortOrder: maxOrder + 1 },
    })
    payload.logger.info(`✓ Đã TẠO MỚI sản phẩm: ${product.title}`)
  }

  process.exit(0)
}

run().catch((err) => {
  console.error('Lỗi:', err)
  process.exit(1)
})
