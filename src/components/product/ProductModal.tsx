'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { X } from 'lucide-react'

/**
 * Khung popup sản phẩm, dùng thẻ <dialog> gốc của trình duyệt
 * (tự khoá phần nền, giữ focus trong popup, phím Esc để đóng).
 * Mobile: trượt lên từ đáy màn hình. Desktop: hộp giữa màn hình.
 * Đóng = quay lại trang trước (router.back) → nút Back của điện thoại cũng đóng popup.
 */
export function ProductModal({
  title,
  children,
  footer,
}: {
  title: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  const router = useRouter()
  const ref = useRef<HTMLDialogElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    // showModal() tự focus vào nút ✕ đầu tiên → hiện vòng viền focus khó chịu.
    // Chuyển focus vào vùng nội dung (cũng giúp cuộn bằng phím mũi tên trên desktop).
    bodyRef.current?.focus({ preventScroll: true })

    // Không cho trang phía sau cuộn theo khi đang lướt nội dung popup.
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    return () => {
      html.style.overflow = prev
    }
  }, [])

  const close = () => router.back()

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      // Bấm vào vùng tối bên ngoài popup để đóng.
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      className="mx-0 mb-0 mt-auto max-h-[92dvh] w-full max-w-full flex-col overflow-hidden rounded-t-xl border-0 bg-bg p-0 text-ink shadow-lg animate-in fade-in-0 slide-in-from-bottom-6 duration-200 backdrop:bg-overlay open:flex md:m-auto md:max-h-[88vh] md:max-w-[640px] md:rounded-xl md:slide-in-from-bottom-2"
    >
      <button
        type="button"
        onClick={close}
        aria-label="Đóng"
        className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full border border-line-strong bg-bg text-ink shadow-sm transition-colors hover:bg-surface"
      >
        <X size={18} />
      </button>

      <div
        ref={bodyRef}
        tabIndex={-1}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none"
      >
        {children}
      </div>

      {footer && (
        <div className="border-t border-line-subtle bg-bg px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 md:px-6">
          {footer}
        </div>
      )}
    </dialog>
  )
}
