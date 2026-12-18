'use client'

import { useState } from 'react'
import { RichTextBlock, richTextClass } from '@/components/RichTextBlock'
import { trackAttrs, type TrackTab } from '@/lib/tracking'

type Tab = {
  key: TrackTab
  label: string
  richText?: unknown
  text?: string | null
}

export function ProductTabs({
  product,
  benefits,
  ingredients,
  howToUse,
  cautions,
}: {
  /** SP đang xem — gắn data-product-id/name cho sự kiện product_tab_click */
  product: { id: string; name: string }
  benefits?: unknown
  ingredients?: string | null
  howToUse?: unknown
  cautions?: unknown
}) {
  const allTabs: Tab[] = [
    { key: 'cong-dung', label: 'Công dụng', richText: benefits },
    { key: 'thanh-phan-inci', label: 'Thành phần INCI', text: ingredients },
    { key: 'hdsd', label: 'HDSD', richText: howToUse },
    { key: 'luu-y', label: 'Lưu ý', richText: cautions },
  ]
  const tabs = allTabs.filter((t) => (t.richText && typeof t.richText === 'object') || t.text)

  const [active, setActive] = useState(0)

  if (tabs.length === 0) return null

  const current = tabs[active]

  return (
    <div className="rounded-xl border border-line">
      {/* Tab headers */}
      {/* Mobile: cho phép xuống dòng để không bị cắt mất tab cuối.
          Desktop: 1 hàng, cuộn ngang nếu thiếu chỗ. */}
      <div className="flex flex-wrap border-b border-line-subtle px-2 md:flex-nowrap md:gap-1 md:overflow-x-auto">
        {tabs.map((t, i) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActive(i)}
            {...trackAttrs({
              event: 'product_tab_click',
              location: 'product_detail',
              tab: t.key,
              product: { id: product.id, name: product.name },
            })}
            className={`whitespace-nowrap px-3 py-3 text-[13px] font-medium tracking-[1px] transition-colors md:px-4 ${
              i === active
                ? 'border-b-2 border-ink text-ink'
                : 'border-b-2 border-transparent text-muted'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Nội dung */}
      <div className={`px-5 py-5 ${richTextClass}`}>
        {current.text ? (
          <p className="whitespace-pre-line">{current.text}</p>
        ) : (
          <RichTextBlock data={current.richText} />
        )}
      </div>
    </div>
  )
}
