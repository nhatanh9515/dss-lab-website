import type { Metadata } from 'next'
import { getCategories, getProducts, getSiteSettings } from '@/lib/queries'
import { getShopContact } from '@/lib/contact'
import { richTextToPlain } from '@/lib/format'
import { normalizeSearch } from '@/lib/catalog'
import { SITE_NAME } from '@/lib/site'
import { ProductCard } from '@/components/product/ProductCard'
import { ProductCatalog, type CatalogEntry } from '@/components/product/ProductCatalog'

type SearchParams = Promise<{ category?: string; q?: string }>

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams
}): Promise<Metadata> {
  const { category, q } = await searchParams
  const categories = await getCategories()
  const activeCat = categories.find((c) => c.slug === category)

  // Trang lọc/tìm kiếm trỏ canonical về "/" để tránh trùng lặp nội dung.
  if (q) {
    return {
      title: `Tìm kiếm: ${q}`,
      alternates: { canonical: '/' },
      robots: { index: false, follow: true },
    }
  }
  if (activeCat) {
    return {
      title: activeCat.name,
      description: `Sản phẩm ${activeCat.name} — ${SITE_NAME}.`,
      alternates: { canonical: '/' },
    }
  }
  return { alternates: { canonical: '/' } }
}

/**
 * Trang chủ = danh sách sản phẩm. Server render SẴN TOÀN BỘ SP (dữ liệu lấy từ cache),
 * bộ lọc danh mục / tìm kiếm chạy ngay trên trình duyệt (ProductCatalog) — bấm lọc không gọi máy chủ.
 * Bộ lọc trên URL lúc mở trang (?category= / ?q=) được áp ngay khi render nên không bị chớp.
 *
 * LƯU Ý: trang này cố ý để DYNAMIC (đọc searchParams). Đã thử build tĩnh nhưng router của
 * Next 16 nhớ URL có ?category= của lần mở đầu tiên rồi chuyển ngược về đó khi bấm link "/"
 * (logo, menu "Sản phẩm") → lỗi. Banner lớn đã bỏ (yêu cầu PM); dữ liệu banner trong CMS vẫn giữ.
 */
export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const { category, q } = await searchParams
  const [categories, products, settings] = await Promise.all([
    getCategories(),
    getProducts(),
    getSiteSettings(),
  ])
  const shop = getShopContact(settings)

  const entries: CatalogEntry[] = products.map((p) => {
    const cat = typeof p.category === 'object' && p.category ? p.category : null
    return {
      key: String(p.id),
      category: cat?.slug ?? '',
      text: normalizeSearch(
        [p.title, p.seo?.description, richTextToPlain(p.description), cat?.name]
          .filter(Boolean)
          .join(' '),
      ),
      card: <ProductCard product={p} shop={shop} />,
    }
  })

  return (
    <main className="mx-auto max-w-content px-4 py-6 md:px-9 md:py-8">
      <ProductCatalog
        categories={categories
          .filter((c) => c.slug)
          .map((c) => ({ slug: c.slug as string, name: c.name }))}
        entries={entries}
        initialFilter={{ category: category ?? '', q: (q ?? '').trim() }}
        defaultTitle={settings.defaultSeo?.title || `${SITE_NAME} — Mỹ phẩm chăm sóc da`}
      />
    </main>
  )
}
