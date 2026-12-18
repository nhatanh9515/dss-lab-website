'use client'

import {
  Suspense,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { Check, ChevronDown, SlidersHorizontal } from 'lucide-react'
import { CATALOG_SEARCH_EVENT, catalogUrl, matchesSearch } from '@/lib/catalog'
import { SITE_NAME } from '@/lib/site'
import { ALL_CATEGORY, LIST_ALL, LIST_SEARCH, trackAttrs } from '@/lib/tracking'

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

/**
 * Bộ lọc loại da dạng dropdown (nút + danh sách link), đặt cùng hàng tiêu đề danh sách.
 * Không dùng <select> gốc: GTM đo filter_category qua cú BẤM vào phần tử [data-track],
 * mà chọn trong <select> không tạo cú bấm lên <option>.
 * Danh sách luôn nằm trong DOM (đóng = class hidden) → link danh mục vẫn được Google đọc,
 * và phần tử khách vừa bấm không bị gỡ khỏi trang trước khi GTM đọc thuộc tính.
 */
function CategoryDropdown({
  categories,
  active,
  onSelect,
}: {
  categories: { slug: string; name: string }[]
  /** slug đang lọc ('' = tất cả) */
  active: string
  onSelect: (slug: string) => (e: MouseEvent<HTMLAnchorElement>) => void
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  // Bấm ra ngoài / phím Esc → đóng.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  // Bộ lọc đổi từ nơi khác (Back/Forward, tìm kiếm) → đóng.
  useEffect(() => setOpen(false), [active])

  const options = [{ slug: '', name: 'Tất cả' }, ...categories]
  const current = options.find((o) => o.slug === active) ?? options[0]

  return (
    <nav ref={rootRef} aria-label="Lọc theo loại da" className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-1.5 rounded-pill border px-3.5 py-2 text-[13px] text-ink transition-colors hover:bg-surface focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
          active ? 'border-ink' : 'border-line-strong'
        } ${open ? 'bg-surface' : ''}`}
      >
        <SlidersHorizontal size={14} aria-hidden className="shrink-0" />
        <span className="sr-only sm:not-sr-only">Loại da:</span>
        <span className="max-w-[9.5rem] truncate font-medium">{current.name}</span>
        <ChevronDown
          size={15}
          aria-hidden
          className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <ul
        id={menuId}
        className={`absolute right-0 top-full z-30 mt-2 min-w-[13rem] overflow-hidden rounded border border-line bg-bg py-1 shadow-lg ${
          open ? '' : 'hidden'
        }`}
      >
        {options.map((o) => {
          const isActive = o.slug === active
          return (
            <li key={o.slug || ALL_CATEGORY}>
              <a
                href={o.slug ? catalogUrl({ category: o.slug }) : '/'}
                onClick={(e) => {
                  onSelect(o.slug)(e)
                  setOpen(false)
                }}
                aria-current={isActive ? 'true' : undefined}
                {...trackAttrs({
                  event: 'filter_category',
                  location: 'filter_bar',
                  category: o.slug || ALL_CATEGORY,
                })}
                className={`flex items-center justify-between gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface focus:outline-none focus-visible:bg-surface ${
                  isActive ? 'font-medium text-ink' : 'text-ink-soft'
                }`}
              >
                {o.name}
                {isActive && <Check size={15} aria-hidden className="shrink-0" />}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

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

  // Gõ ô tìm kiếm ở header → lọc ngay (URL ?q= được cập nhật sau, xem SearchBox).
  useEffect(() => {
    const onSearch = (e: Event) => onUrlChange({ category: '', q: (e as CustomEvent<string>).detail })
    window.addEventListener(CATALOG_SEARCH_EVENT, onSearch)
    return () => window.removeEventListener(CATALOG_SEARCH_EVENT, onSearch)
  }, [onUrlChange])

  const { category, q } = filter
  const activeCat = categories.find((c) => c.slug === category)

  const isVisible = (e: CatalogEntry) =>
    (!category || e.category === category) && (!q || matchesSearch(e.text, q))
  const visibleCount = entries.filter(isVisible).length

  const heading = q ? `Kết quả tìm kiếm: “${q}”` : activeCat ? activeCat.name : 'Tất cả sản phẩm'

  // Tên tab trình duyệt theo bộ lọc (vd "Da mụn | DSS Lab"); bỏ qua khi popup SP đang mở.
  const titleFor = (f: Filter) => {
    const cat = categories.find((c) => c.slug === f.category)
    return f.q ? `Tìm kiếm: ${f.q} | ${SITE_NAME}` : cat ? `${cat.name} | ${SITE_NAME}` : defaultTitle
  }
  const title = titleFor(filter)
  useEffect(() => {
    if (pathname === '/' && document.title !== title) document.title = title
  }, [pathname, title])

  const select = (slug: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    // Cmd/Ctrl/Shift-click: để trình duyệt mở tab mới như link thường.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    const next = { category: slug, q: '' }
    setFilter(next)
    // Đổi tên tab TRƯỚC khi đổi URL để lượt xem trang GA4 (ghi khi URL đổi) có đúng tiêu đề.
    document.title = titleFor(next)
    window.history.pushState(null, '', catalogUrl(next))
  }

  // data-list-name / data-index (vị trí từ 1 trong danh sách ĐANG HIỆN) cho sự kiện select_item.
  // Thẻ SP render trên server nên gắn trực tiếp vào DOM mỗi khi bộ lọc đổi.
  const listName = q ? LIST_SEARCH : activeCat ? activeCat.name : LIST_ALL
  const gridRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    let index = 0
    for (const wrap of Array.from(gridRef.current?.children ?? [])) {
      if (wrap.classList.contains('hidden')) continue
      index++
      wrap.querySelectorAll<HTMLElement>('[data-track="select_item"]').forEach((el) => {
        el.dataset.listName = listName
        el.dataset.index = String(index)
      })
    }
  }, [listName, category, q])

  let emptyMessage = 'Chưa có sản phẩm nào.'
  if (q) emptyMessage = `Không tìm thấy sản phẩm nào cho “${q}”.`
  else if (activeCat) emptyMessage = `Chưa có sản phẩm nào trong danh mục “${activeCat.name}”.`

  return (
    <div data-catalog>
      <Suspense fallback={null}>
        <UrlSync onChange={onUrlChange} />
      </Suspense>

      <div>
        {/* Tiêu đề danh sách + bộ lọc loại da (dropdown) cùng một hàng */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 className="min-w-0 break-words font-heading text-lg font-medium tracking-[2px] md:text-xl">
            {heading}
          </h1>
          <CategoryDropdown categories={categories} active={q ? '' : category} onSelect={select} />
        </div>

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
        <div ref={gridRef} className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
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
