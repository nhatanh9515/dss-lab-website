'use client'

import { useSyncExternalStore, type ComponentType } from 'react'
import { Phone, Facebook } from 'lucide-react'
import { ZaloIcon } from '@/components/icons/ZaloIcon'
import type { SiteSetting } from '@/payload-types'
import {
  getViewedProduct,
  subscribeViewedProduct,
  trackAttrs,
  type TrackPlatform,
} from '@/lib/tracking'
import { externalHref } from '@/lib/format'

type Item = {
  platform: TrackPlatform
  href: string
  label: string
  icon: ComponentType<{ size?: number }>
  iconSize?: number
  isTel?: boolean
  accent?: boolean
}

/**
 * Nút liên hệ nổi cố định góc phải: Messenger / Zalo / Gọi điện.
 * Bật/tắt & nội dung từ SiteSettings > "Nút liên hệ nổi".
 * Có fallback về hotline / social.zalo cũ nếu chưa điền link riêng.
 */
export function FloatingContact({
  config,
  fallbackZalo,
  fallbackHotline,
}: {
  config?: SiteSetting['floatingContact']
  fallbackZalo?: string | null
  fallbackHotline?: string | null
}) {
  const c = config || {}
  // Đang xem SP (trang chi tiết) → gắn kèm id + tên SP để biết khách hỏi về SP nào.
  const viewed = useSyncExternalStore(subscribeViewedProduct, getViewedProduct, () => undefined)

  const items: Item[] = []

  const messengerUrl = externalHref(c.messengerUrl)
  if (c.messengerEnabled && messengerUrl) {
    items.push({
      platform: 'messenger',
      href: messengerUrl,
      label: 'Messenger',
      icon: Facebook,
    })
  }

  const zaloUrl = externalHref(c.zaloUrl || fallbackZalo)
  if ((c.zaloEnabled ?? true) && zaloUrl) {
    items.push({
      platform: 'zalo',
      href: zaloUrl,
      label: 'Zalo',
      icon: ZaloIcon,
      iconSize: 34,
      accent: true,
    })
  }

  const phone = c.callPhone || fallbackHotline
  if ((c.callEnabled ?? true) && phone) {
    items.push({
      platform: 'call',
      href: `tel:${phone}`,
      label: 'Gọi điện',
      icon: Phone,
      isTel: true,
    })
  }

  if (items.length === 0) return null

  return (
    <div className="fixed bottom-5 right-4 z-40 flex flex-col gap-3">
      {items.map((item) => {
        const Icon = item.icon
        return (
          <a
            key={item.platform}
            href={item.href}
            target={item.isTel ? undefined : '_blank'}
            rel={item.isTel ? undefined : 'noopener noreferrer'}
            aria-label={item.label}
            title={item.label}
            {...trackAttrs({
              event: 'contact_click',
              platform: item.platform,
              location: 'floating_button',
              product: viewed ? { id: viewed.id, name: viewed.name } : undefined,
            })}
            className={`grid h-12 w-12 place-items-center rounded-full shadow-md transition-transform hover:scale-105 ${
              item.accent
                ? 'bg-accent text-ink'
                : 'border border-line bg-bg text-ink'
            }`}
          >
            <Icon size={item.iconSize ?? 20} />
          </a>
        )
      })}
    </div>
  )
}
