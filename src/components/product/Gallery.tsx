'use client'

import { useState } from 'react'
import Image from 'next/image'

export type GalleryImage = { url: string; alt: string }

export function Gallery({
  images,
  title,
  sizes = '(max-width: 768px) 100vw, 440px',
  compact = false,
}: {
  images: GalleryImage[]
  title: string
  /** Gợi ý độ rộng ảnh cho next/image (tuỳ nơi hiển thị). */
  sizes?: string
  /** Bản nhỏ (trong popup): bo góc và khoảng cách thumbnail nhỏ lại. */
  compact?: boolean
}) {
  const [active, setActive] = useState(0)

  if (images.length === 0) {
    return (
      <div className="grid aspect-square place-items-center rounded-lg bg-surface text-sm text-muted-3">
        Chưa có ảnh
      </div>
    )
  }

  const current = images[active] ?? images[0]

  return (
    <div className={`flex flex-col ${compact ? 'gap-1.5' : 'gap-3'}`}>
      <div
        className={`relative aspect-square overflow-hidden bg-surface ${compact ? 'rounded' : 'rounded-lg'}`}
      >
        <Image
          src={current.url}
          alt={current.alt || title}
          fill
          priority
          sizes={sizes}
          className="object-cover"
        />
      </div>

      {images.length > 1 && (
        <div className={`grid grid-cols-4 ${compact ? 'gap-1.5' : 'gap-3'}`}>
          {images.map((img, i) => (
            <button
              key={img.url + i}
              type="button"
              onClick={() => setActive(i)}
              className={`relative aspect-square overflow-hidden bg-surface ring-1 transition ${compact ? 'rounded-sm' : 'rounded'} ${
                i === active ? 'ring-ink' : 'ring-transparent hover:ring-line-strong'
              }`}
              aria-label={`Ảnh ${i + 1}`}
            >
              <Image
                src={img.url}
                alt={img.alt || `${title} ${i + 1}`}
                fill
                sizes="120px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
