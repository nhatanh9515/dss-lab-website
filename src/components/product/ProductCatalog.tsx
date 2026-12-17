'use client'

import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { catalogUrl, matchesSearch } from '@/lib/catalog'
import { SITE_NAME } from '@/lib/site'

export type CatalogEntry = {
  key: string
  /** slug danh mục của SP ('' nếu chưa gán) */
  category: string
  /** tên + mô tả đã chuẩn hoá (normalizeSearch) để tìm kiếm */
  text: string
  /** thẻ SP đã render sẵn trên server */
  card: ReactNode
}

type Filter = { category: string; q: string }

/**
 * Đọc ?category= / ?q= trên URL rồi báo cho danh sách.
 * Tách riêng + bọc <Suspense> vì useSearchParams: nhờ vậy phần còn lại của trang chủ
 * vẫn build tĩnh (HTML có sẵn toàn bộ SP, CDN trả ngay).
 * Bắt được mọi kiểu đổi URL: bấm chip (pushState), gõ tìm kiếm, nút Back/Forward, link "/".
 */
function UrlSync({ onChange }: { onChange: (f: Filter) => void }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const category = searchParams.get('category') ?? ''
  const q = (searchParams.get('q') ?? '').trim()

  useLayoutEffect(() => {
    // Popup SP đang mở (URL /san-pham/…): giữ nguyên bộ lọc của danh sách phía sau.
    if (pathname !== '/') return
    onChange({ category, q })
  }, [pathname, category, q, onChange])

  return null
}

const chipClass = (active: boolean) =>
  `rounded-pill border px-4 py-2 text-[13px] transition-colors focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
    active ? 'border-ink bg-ink text-bg' : 'border-line-strong text-ink hover:bg-surface'
  }`

/**
 * Danh sách SP trang chủ: tải sẵn tất cả, bấm bộ lọc / gõ tìm kiếm chỉ ẩn-hiện thẻ ngay
 * trên trình duyệt — không gọi máy chủ, không tải lại trang. URL vẫn đổi để chia sẻ & Back.
 */
export function ProductCatalog({
  categories,
  entries,
  initialFilter,
  defaultTitle,
}: {
  categories: { slug: string; name: string }[]
  entries: CatalogEntry[]
  /** bộ lọc trên URL lúc mở trang (server đọc sẵn → render đúng ngay, không chớp) */
  initialFilter: Filter
  /** tên tab mặc định của trang chủ (khi bỏ lọc) */
  defaultTitle: string
}) {
  const pathname = usePathname()
  const [filter, setFilter] = useState<Filter>(initialFilter)

  const onUrlChange = useCallback((next: Filter) => {
    setFilter((prev) => (prev.category === next.category && prev.q === next.q ? prev : next))
  }, [])

  const { category, q } = filter
  const activeCat = categories.find((c) => c.slug === category)

  const isVisible = (e: CatalogEntry) =>
    (!category || e.category === category) && (!q || matchesSearch(e.text, q))
  const visibleCount = entries.filter(isVisible).length

  const heading = q ? `Kết quả tìm kiếm: “${q}”` : activeCat ? activeCat.name : 'Tất cả sản phẩm'

  // Tên tab trình duyệt theo bộ lọc (vd "Da mụn | DSS Lab"); bỏ qua khi popup SP đang mở.
  const title = q
    ? `Tìm kiếm: ${q} | ${SITE_NAME}`
    : activeCat
      ? `${activeCat.name} | ${SITE_NAME}`
      : defaultTitle
  useEffect(() => {
    if (pathname === '/' && document.title !== title) document.title = title
  }, [pathname, title])

  const select = (slug: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    // Cmd/Ctrl/Shift-click: để trình duyệt mở tab mới như link thường.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    const next = { category: slug, q: '' }
    setFilter(next)
    window.history.pushState(null, '', catalogUrl(next))
  }

  let emptyMessage = 'Chưa có sản phẩm nào.'
  if (q) emptyMessage = `Không tìm thấy sản phẩm nào cho “${q}”.`
  else if (activeCat) emptyMessage = `Chưa có sản phẩm nào trong danh mục “${activeCat.name}”.`

  return (
    <div data-catalog>
      <Suspense fallback={null}>
        <UrlSync onChange={onUrlChange} />
      </Suspense>

      {/* Bộ lọc danh mục */}
      <nav aria-label="Lọc theo danh mục" className="flex flex-wrap gap-2">
        <a
          href="/"
          onClick={select('')}
          aria-current={!category && !q ? 'true' : undefined}
          className={chipClass(!category && !q)}
        >
          Tất cả
        </a>
        {categories.map((c) => {
          const active = !q && category === c.slug
          return (
            <a
              key={c.slug}
              href={catalogUrl({ category: c.slug })}
              onClick={select(c.slug)}
              aria-current={active ? 'true' : undefined}
              className={chipClass(active)}
            >
              {c.name}
            </a>
          )
        })}
      </nav>

      <div className="mt-6">
        <h1 className="mb-4 font-heading text-lg font-medium tracking-[2px] md:text-xl">
          {heading}
        </h1>

        {visibleCount === 0 && (
          <div className="rounded-lg bg-surface px-4 py-12 text-center">
            <p className="text-sm text-ink-soft">{emptyMessage}</p>
            <a
              href="/"
              onClick={select('')}
              className="mt-3 inline-block text-[13px] text-brand-blue hover:underline"
            >
              ← Xem tất cả sản phẩm
            </a>
          </div>
        )}

        {/* Thẻ SP render sẵn hết; SP không khớp chỉ bị ẩn (ảnh của SP ẩn không tải). */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {entries.map((e) => (
            <div key={e.key} className={isVisible(e) ? 'contents' : 'hidden'}>
              {e.card}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
