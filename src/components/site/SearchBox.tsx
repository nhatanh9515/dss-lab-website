'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Search } from 'lucide-react'
import { CATALOG_SEARCH_EVENT, catalogUrl } from '@/lib/catalog'

/** Ngừng gõ bao lâu thì mới ghi từ khoá lên URL (?q=). */
const URL_COMMIT_DELAY = 1000

/**
 * Ô tìm kiếm ở header.
 * - Đang ở trang chủ: gõ tới đâu lọc tới đó (báo thẳng cho danh sách qua CATALOG_SEARCH_EVENT,
 *   không gọi máy chủ). URL ?q= chỉ đổi khi ngừng gõ 1s / Enter / rời ô — GA4 đọc ?q= khi URL đổi
 *   để ghi từ khoá tìm kiếm, nên không được đổi URL theo từng chữ cái.
 * - Trang khác: Enter → về trang chủ với ?q=.
 */
export function SearchBox({
  className = '',
  onSubmitted,
}: {
  className?: string
  onSubmitted?: () => void
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const urlQ = searchParams.get('q') ?? ''
  const urlKey = searchParams.toString()
  const [value, setValue] = useState(urlQ)
  const onHome = pathname === '/'
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  /** Từ khoá đã lọc nhưng chưa ghi lên URL (null = không có). */
  const pending = useRef<string | null>(null)

  const commit = () => {
    clearTimeout(timer.current)
    const q = pending.current
    pending.current = null
    if (q === null || window.location.pathname !== '/') return
    const current = new URLSearchParams(window.location.search).get('q') ?? ''
    if (current === q) return
    const url = catalogUrl({ q })
    // Lần đầu tìm → tạo mục lịch sử mới (Back quay về danh sách trước khi tìm); sau đó → thay thế.
    if (current) window.history.replaceState(null, '', url)
    else window.history.pushState(null, '', url)
  }

  // URL đổi từ nơi khác (bấm chip danh mục, Back, ô tìm kiếm còn lại) → bỏ từ khoá đang chờ
  // và cập nhật chữ trong ô.
  useEffect(() => {
    if (pending.current !== null && pending.current !== urlQ.trim()) {
      clearTimeout(timer.current)
      pending.current = null
    }
    setValue((v) => (v.trim() === urlQ.trim() ? v : urlQ))
  }, [urlKey, urlQ])

  useEffect(() => () => clearTimeout(timer.current), [])

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value
    setValue(v)
    if (!onHome) return
    const q = v.trim()
    window.dispatchEvent(new CustomEvent(CATALOG_SEARCH_EVENT, { detail: q }))
    pending.current = q
    clearTimeout(timer.current)
    timer.current = setTimeout(commit, URL_COMMIT_DELAY)
  }

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const q = value.trim()
    if (onHome) {
      // Đã lọc sẵn khi gõ; Enter ghi URL ngay, ẩn bàn phím (mobile) và cuộn lên đầu danh sách.
      commit()
      ;(document.activeElement as HTMLElement | null)?.blur()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      router.push(catalogUrl({ q }))
    }
    onSubmitted?.()
  }

  return (
    <form
      role="search"
      onSubmit={submit}
      className={`flex items-center gap-2 rounded-pill border border-line-strong px-3 py-1.5 ${className}`}
    >
      <Search size={15} className="shrink-0 text-muted-2" />
      <input
        type="search"
        enterKeyHint="search"
        value={value}
        onChange={onChange}
        // Rời ô (vd bấm vào 1 SP) → ghi URL ngay để popup/Back giữ đúng kết quả tìm.
        onBlur={commit}
        placeholder="Tìm sản phẩm…"
        className="w-full min-w-0 bg-transparent text-sm text-ink placeholder:text-muted-3 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        aria-label="Tìm sản phẩm"
      />
    </form>
  )
}
