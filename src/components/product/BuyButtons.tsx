'use client'

import { ShoppingBag, Music2, MessageCircle, Facebook, Phone } from 'lucide-react'
import type { Product } from '@/payload-types'
import {
  trackAttrs,
  type TrackEvent,
  type TrackPlatform,
  type TrackProduct,
} from '@/lib/tracking'
import { externalHref } from '@/lib/format'
import type { ProductCtaTarget } from '@/lib/contact'
import { ProductCta } from './ProductCta'

type Links = NonNullable<Product['links']>

/** Nút mua / liên hệ ở trang chi tiết SP (data-location = product_detail). */
export function BuyButtons({
  links,
  product,
  isOutOfStock,
  cta,
}: {
  links?: Links | null
  product: TrackProduct
  isOutOfStock: boolean
  /** CTA chung (resolveCta) — dùng cho nút "Liên hệ mua" khi SP không bán trên Shopee. */
  cta: ProductCtaTarget | null
}) {
  const l = links || {}

  // Kênh mua chính trên sàn — ẨN khi hết hàng (không hiện trạng thái kho ra web,
  // PM yêu cầu 2026-12); khách vẫn còn các nút liên hệ bên dưới.
  const purchase = (isOutOfStock ? [] : [
    {
      key: 'shopee',
      event: 'buy_click' as TrackEvent,
      platform: 'shopee' as TrackPlatform,
      href: externalHref(l.shopee),
      label: 'Mua trên Shopee',
      icon: ShoppingBag,
      style: 'bg-channel-shopee text-white',
    },
    {
      key: 'tiktok',
      event: 'buy_click' as TrackEvent,
      platform: 'tiktok' as TrackPlatform,
      href: externalHref(l.tiktok),
      label: 'Mua trên TikTok Shop',
      icon: Music2,
      style: 'bg-channel-tiktok text-white',
    },
  ]).filter((b) => b.href)

  // Kênh liên hệ — luôn hiển thị để khách hỏi, kể cả khi hết hàng.
  const contact = [
    {
      key: 'zalo',
      event: 'contact_click' as TrackEvent,
      platform: 'zalo' as TrackPlatform,
      href: externalHref(l.zalo),
      label: 'Chat Zalo',
      icon: MessageCircle,
      style: 'bg-accent text-ink',
    },
    {
      key: 'facebook',
      event: 'contact_click' as TrackEvent,
      // "Nhắn Facebook" = nhắn tin qua Messenger
      platform: 'messenger' as TrackPlatform,
      href: externalHref(l.facebook),
      label: 'Nhắn Facebook',
      icon: Facebook,
      style: 'border border-line-strong text-ink',
    },
    {
      key: 'call',
      event: 'contact_click' as TrackEvent,
      platform: 'call' as TrackPlatform,
      href: l.hotline ? `tel:${l.hotline}` : undefined,
      label: l.hotline ? `Gọi ${l.hotline}` : 'Gọi điện',
      icon: Phone,
      style: 'border border-line-strong text-ink',
    },
  ].filter((b) => b.href)

  // SP không bán trên Shopee (hoặc hết hàng): nút "Liên hệ mua" giống thẻ SP / popup
  // (mở Messenger ?ref=<slug>, tự copy tin nhắn) — để khách luôn có đường đặt hàng.
  const contactCta = cta && cta.kind !== 'shopee' ? cta : null

  const hasAny = purchase.length > 0 || contact.length > 0 || contactCta

  if (!hasAny) {
    return (
      <p className="rounded-lg bg-surface px-4 py-3 text-sm text-ink-soft">
        Liên hệ shop để đặt sản phẩm này.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Nút mua trên sàn */}
      {purchase.map((b) => {
        const Icon = b.icon
        return (
          <a
            key={b.key}
            href={b.href as string}
            target="_blank"
            rel="noopener noreferrer"
            {...trackAttrs({
              event: b.event,
              platform: b.platform,
              location: 'product_detail',
              product,
            })}
            className={`flex items-center justify-center gap-2 rounded-pill px-5 py-3 text-sm font-medium transition-opacity hover:opacity-90 ${b.style}`}
          >
            <Icon size={17} /> {b.label}
          </a>
        )
      })}

      {/* Liên hệ mua (SP không bán trên Shopee / hết hàng) */}
      {contactCta && (
        <div>
          <ProductCta cta={contactCta} product={product} size="lg" location="product_detail" />
        </div>
      )}

      {/* Nút liên hệ */}
      {contact.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {contact.map((b) => {
            const Icon = b.icon
            const isTel = b.key === 'call'
            return (
              <a
                key={b.key}
                href={b.href as string}
                target={isTel ? undefined : '_blank'}
                rel={isTel ? undefined : 'noopener noreferrer'}
                {...trackAttrs({
              event: b.event,
              platform: b.platform,
              location: 'product_detail',
              product,
            })}
                className={`flex items-center justify-center gap-1.5 rounded-pill px-3 py-2.5 text-[13px] font-medium transition-opacity hover:opacity-90 ${b.style}`}
              >
                <Icon size={15} /> {b.label}
              </a>
            )
          })}
        </div>
      )}
    </div>
  )
}
