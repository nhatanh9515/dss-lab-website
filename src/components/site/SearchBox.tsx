'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Search } from 'lucide-react'
import { catalogUrl } from '@/lib/catalog'
import { trackSearch } from '@/lib/tracking'

/** Gõ xong (ngừng gõ) bao lâu thì mới ghi 1 lượt tìm kiếm — tránh ghi từng chữ cái. */
const SEARCH_TRACK_DELAY = 1500

/**
 * Ô tìm kiếm ở header.
 * - Đang ở trang chủ: gõ tới đâu lọc tới đó (chỉ đổi URL ?q=, danh sách tự lọc trên trình duyệt).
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
  const [value, setValue] = useState(urlQ)
  const onHome = pathname === '/'
  const trackTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const lastTracked = useRef('')

  const flushTrack = (term: string) => {
    clearTimeout(trackTimer.current)
    const t = term.trim()
    if (t.length < 2 || t === lastTracked.current) return
    lastTracked.current = t
    trackSearch(t)
  }

  useEffect(() => () => clearTimeout(trackTimer.current), [])

  // URL đổi từ nơi khác (bấm chip danh mục, Back, ô tìm kiếm còn lại) → cập nhật chữ trong ô.
  useEffect(() => {
    setValue((v) => (v.trim() === urlQ.trim() ? v : urlQ))
  }, [urlQ])

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value
    setValue(v)
    if (!onHome) return
    clearTimeout(trackTimer.current)
    trackTimer.current = setTimeout(() => flushTrack(v), SEARCH_TRACK_DELAY)
    // Chữ đầu tiên → tạo mục lịch sử mới (Back quay về danh sách trước khi tìm); gõ tiếp → thay thế.
    const url = catalogUrl({ q: v.trim() })
    if (urlQ) window.history.replaceState(null, '', url)
    else window.history.pushState(null, '', url)
  }

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const q = value.trim()
    flushTrack(q)
    if (onHome) {
      // Đã lọc sẵn khi gõ; Enter chỉ ẩn bàn phím (mobile) và cuộn lên đầu danh sách.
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
        placeholder="Tìm sản phẩm…"
        className="w-full min-w-0 bg-transparent text-sm text-ink placeholder:text-muted-3 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        aria-label="Tìm sản phẩm"
      />
    </form>
  )
}
