'use client'

import { useEffect } from 'react'
import {
  productSlugFromPath,
  trackClick,
  type TrackChannel,
  type TrackPlacement,
} from '@/lib/tracking'

/**
 * Bắt cú bấm vào mọi thẻ <a data-track="…"> (gắn bằng trackAttrs ở server component)
 * và đẩy sự kiện click_* vào dataLayer. Không render gì.
 */
export function ClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[data-track]')
      if (!(a instanceof HTMLAnchorElement)) return
      trackClick({
        channel: a.dataset.track as TrackChannel,
        placement: a.dataset.trackPlacement as TrackPlacement,
        productSlug: productSlugFromPath(window.location.pathname),
        url: a.href,
      })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  return null
}
