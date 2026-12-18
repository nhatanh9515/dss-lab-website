import type { Metadata } from 'next'
import Link from 'next/link'
import { Phone } from 'lucide-react'
import { getSiteSettings } from '@/lib/queries'
import { SITE_NAME } from '@/lib/site'
import { externalHref } from '@/lib/format'
import { socialTrackEvent, trackAttrs, type TrackPlatform } from '@/lib/tracking'

/** Trang tĩnh, làm mới tối đa mỗi 1 giờ (hoặc ngay khi sửa Cấu hình website). */
export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Liên hệ',
  description: `Liên hệ với ${SITE_NAME}`,
  alternates: { canonical: '/lien-he' },
  openGraph: {
    title: 'Liên hệ',
    description: `Liên hệ với ${SITE_NAME}`,
    url: '/lien-he',
  },
}

export default async function ContactPage() {
  const settings = await getSiteSettings()
  const social = settings.social || {}

  const channels = (
    [
      { key: 'zalo', label: 'Zalo', href: social.zalo },
      {
        key: 'messenger',
        label: 'Messenger',
        href: externalHref(settings.floatingContact?.messengerUrl),
      },
      { key: 'facebook', label: 'Facebook', href: social.facebook },
      { key: 'instagram', label: 'Instagram', href: social.instagram },
      { key: 'tiktok', label: 'TikTok', href: social.tiktok },
      { key: 'shopee', label: 'Shopee', href: social.shopee },
    ] satisfies { key: TrackPlatform; label: string; href?: string | null }[]
  ).filter((c) => c.href)

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 md:px-9">
      {/* Lối tắt nổi bật đầu trang: quay về danh sách sản phẩm (trang chủ) */}
      <div className="mb-8 flex flex-col gap-3 rounded-lg bg-accent px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink">
          Danh sách các sản phẩm
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-pill bg-ink px-6 py-3 text-sm font-medium tracking-[.3px] text-bg transition-opacity hover:opacity-90"
        >
          Xem danh sách sản phẩm <span aria-hidden>→</span>
        </Link>
      </div>

      <h1 className="font-heading text-2xl font-medium tracking-[2px] md:text-3xl">
        Liên hệ
      </h1>
      <p className="mt-3 text-sm text-ink-soft">
        {'Liên hệ tư vấn sản phẩm hoặc hợp tác kinh doanh, vui lòng liên hệ các kênh dưới đây hoặc '}
        <strong className="font-semibold text-ink">
          {`tra từ khóa ‘${SITE_NAME}’ hoặc ‘Drug Store Solution’ để tìm chúng tôi trên Facebook`}
        </strong>
      </p>

      {/* Hotline */}
      {settings.hotline && (
        <a
          href={`tel:${settings.hotline}`}
          {...trackAttrs({ event: 'contact_click', platform: 'call', location: 'contact_page' })}
          className="mt-6 flex items-center gap-3 rounded-lg bg-accent px-5 py-4"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full bg-bg text-ink">
            <Phone size={18} />
          </span>
          <span>
            <span className="block text-xs text-muted">Gọi hotline</span>
            <span className="block font-heading text-lg font-medium text-ink">
              {settings.hotline}
            </span>
          </span>
        </a>
      )}

      {/* Kênh mạng xã hội */}
      {channels.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {channels.map((c) => (
            <a
              key={c.label}
              href={c.href as string}
              target="_blank"
              rel="noopener noreferrer"
              {...trackAttrs({
                event: socialTrackEvent(c.key),
                platform: c.key,
                location: 'contact_page',
              })}
              className="rounded-lg border border-line px-4 py-4 text-center text-sm font-medium text-ink transition-colors hover:bg-surface"
            >
              {c.label}
            </a>
          ))}
        </div>
      )}

      {!settings.hotline && channels.length === 0 && (
        <p className="mt-6 rounded-lg bg-surface px-4 py-8 text-center text-sm text-ink-soft">
          Thông tin liên hệ đang được cập nhật.
        </p>
      )}
    </main>
  )
}
