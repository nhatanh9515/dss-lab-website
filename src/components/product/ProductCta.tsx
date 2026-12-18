'use client'

import { useEffect, useState } from 'react'
import type { ProductCtaTarget } from '@/lib/contact'
import {
  trackAttrs,
  type TrackLocation,
  type TrackPlatform,
  type TrackProduct,
} from '@/lib/tracking'
import { formatPrice } from '@/lib/format'
import { CARD_BTN_SIZE } from './card-button'

const LABEL: Record<ProductCtaTarget['kind'], string> = {
  shopee: 'Mua ngay',
  messenger: 'Liên hệ mua',
  zalo: 'Liên hệ mua',
  call: 'Liên hệ mua',
}

/** Kênh chat → tên app hiển thị trong hướng dẫn dán tin nhắn. */
const CHAT_APP: Partial<Record<ProductCtaTarget['kind'], string>> = {
  messenger: 'Messenger',
  zalo: 'Zalo',
}

/** Kênh CTA → data-platform (GTM). Shopee là mua (buy_click), còn lại là liên hệ (contact_click). */
const TRACK_PLATFORM: Record<ProductCtaTarget['kind'], TrackPlatform> = {
  shopee: 'shopee',
  messenger: 'messenger',
  zalo: 'zalo',
  call: 'call',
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
  product,
  size = 'sm',
  location,
}: {
  cta: ProductCtaTarget
  product: TrackProduct
  size?: 'sm' | 'lg'
  /** Vị trí nút — gắn vào data-location cho GTM. */
  location: TrackLocation
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 6000)
    return () => clearTimeout(t)
  }, [copied])

  const chatApp = CHAT_APP[cta.kind]

  const onClick = () => {
    if (chatApp) {
      const url = `${window.location.origin}/san-pham/${product.id}`
      copyText(
        `Chào shop, mình muốn mua sản phẩm này:\n${product.name} – ${formatPrice(product.price ?? 0)}\n${url}`,
      )
      setCopied(true)
    }
  }

  const isTel = cta.kind === 'call'
  const sizeCls =
    size === 'lg'
      ? 'px-6 py-3 text-sm tracking-[.3px]'
      : CARD_BTN_SIZE

  return (
    <>
      <a
        href={cta.href}
        target={isTel ? undefined : '_blank'}
        rel={isTel ? undefined : 'noopener noreferrer'}
        onClick={onClick}
        {...trackAttrs({
          event: cta.kind === 'shopee' ? 'buy_click' : 'contact_click',
          platform: TRACK_PLATFORM[cta.kind],
          location,
          product,
        })}
        className={`flex w-full min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-pill border border-ink bg-ink font-medium text-bg transition-opacity hover:opacity-90 ${sizeCls}`}
      >
        {LABEL[cta.kind]}
        {size === 'lg' && <span aria-hidden>→</span>}
      </a>

      {size === 'lg' && chatApp && (
        <p className="mt-2 text-center text-[11.5px] text-muted">
          Thông tin sản phẩm sẽ được copy sẵn, bạn chỉ cần dán vào khung chat {chatApp}.
        </p>
      )}

      {copied && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-24 z-[70] mx-auto max-w-sm rounded bg-ink px-4 py-3 text-center text-[13px] leading-relaxed text-bg shadow-md"
        >
          Đã copy thông tin sản phẩm. Dán vào khung chat {chatApp} để gửi shop nhé!
        </div>
      )}
    </>
  )
}
