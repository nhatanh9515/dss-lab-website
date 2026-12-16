'use client'

import { useEffect, useState } from 'react'
import type { ProductCtaTarget } from '@/lib/contact'
import { trackBuyClick } from '@/lib/gtag'
import { formatPrice } from '@/lib/format'

const LABEL: Record<ProductCtaTarget['kind'], string> = {
  shopee: 'Mua ngay',
  zalo: 'Liên hệ mua',
  call: 'Liên hệ mua',
}

/**
 * Copy chữ vào clipboard. Dùng Clipboard API nếu có; nếu không (một số trình duyệt
 * trong app Facebook/TikTok) thì dùng cách cũ với textarea ẩn.
 * Khi popup (<dialog>) đang mở, phần ngoài dialog bị "khoá" nên textarea phải gắn vào trong dialog.
 */
const copyText = (text: string) => {
  const fallback = () => {
    const host = document.querySelector('dialog[open]') ?? document.body
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.top = '0'
    ta.style.opacity = '0'
    host.appendChild(ta)
    ta.select()
    ta.setSelectionRange(0, text.length)
    try {
      document.execCommand('copy')
    } catch {
      // Không copy được thì thôi — khách vẫn vào được Zalo.
    }
    ta.remove()
  }

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(fallback)
  } else {
    fallback()
  }
}

export function ProductCta({
  cta,
  slug,
  title,
  price,
  size = 'sm',
}: {
  cta: ProductCtaTarget
  slug: string
  title: string
  price: number
  size?: 'sm' | 'lg'
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 6000)
    return () => clearTimeout(t)
  }, [copied])

  const onClick = () => {
    trackBuyClick(cta.kind, slug)
    if (cta.kind === 'zalo') {
      const url = `${window.location.origin}/san-pham/${slug}`
      copyText(
        `Chào shop, mình muốn mua sản phẩm này:\n${title} – ${formatPrice(price)}\n${url}`,
      )
      setCopied(true)
    }
  }

  const isTel = cta.kind === 'call'
  const sizeCls =
    size === 'lg'
      ? 'px-6 py-3 text-sm'
      : 'px-2 py-2 text-[11px] leading-none md:text-[12px]'
  // "Liên hệ mua" màu xanh; "Mua ngay" (Shopee) giữ nút đen primary.
  const colorCls =
    cta.kind === 'shopee'
      ? 'border-ink bg-ink hover:opacity-90'
      : 'border-brand-blue bg-brand-blue hover:border-brand-blue-hover hover:bg-brand-blue-hover'

  return (
    <>
      <a
        href={cta.href}
        target={isTel ? undefined : '_blank'}
        rel={isTel ? undefined : 'noopener noreferrer'}
        onClick={onClick}
        className={`flex w-full min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-pill border font-medium tracking-[.3px] text-bg transition-colors ${sizeCls} ${colorCls}`}
      >
        {LABEL[cta.kind]}
        {size === 'lg' && <span aria-hidden>→</span>}
      </a>

      {size === 'lg' && cta.kind === 'zalo' && (
        <p className="mt-2 text-center text-[11.5px] text-muted">
          Thông tin sản phẩm sẽ được copy sẵn, bạn chỉ cần dán vào khung chat Zalo.
        </p>
      )}

      {copied && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-24 z-[70] mx-auto max-w-sm rounded bg-ink px-4 py-3 text-center text-[13px] leading-relaxed text-bg shadow-md"
        >
          Đã copy thông tin sản phẩm. Dán vào khung chat Zalo để gửi shop nhé!
        </div>
      )}
    </>
  )
}
