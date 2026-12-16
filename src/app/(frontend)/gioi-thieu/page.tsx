import type { Metadata } from 'next'
import Image from 'next/image'
import { getSiteSettings } from '@/lib/queries'
import { RichTextBlock } from '@/components/RichTextBlock'
import { isRichTextEmpty } from '@/lib/richText'
import { SITE_NAME } from '@/lib/site'

/** Trang tĩnh, làm mới tối đa mỗi 1 giờ (hoặc ngay khi sửa Cấu hình website). */
export const revalidate = 3600

const DEFAULT_HEADING = `Về ${SITE_NAME}`
const DEFAULT_DESCRIPTION = `Về thương hiệu mỹ phẩm ${SITE_NAME}`

/** Nội dung mặc định khi chủ shop chưa nhập gì trong CMS. */
const DEFAULT_PARAGRAPHS = [
  `${SITE_NAME} là thương hiệu mỹ phẩm chăm sóc da hướng tới sự lành tính và an toàn cho làn da Việt. Chúng tôi chọn lọc bảng thành phần rõ ràng, minh bạch, phù hợp với khí hậu và đặc điểm da của người Việt.`,
  'Mỗi sản phẩm đều được nghiên cứu để mang lại hiệu quả thật, dịu nhẹ và dễ sử dụng hằng ngày. Chúng tôi tin rằng chăm sóc da nên đơn giản, hiệu quả và bền vững.',
  `Cảm ơn bạn đã tin tưởng và đồng hành cùng ${SITE_NAME}.`,
]

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const about = settings.about || {}
  const title = about.heading || 'Giới thiệu'
  const description = about.seoDescription || DEFAULT_DESCRIPTION

  return {
    title,
    description,
    alternates: { canonical: '/gioi-thieu' },
    openGraph: { title, description, url: '/gioi-thieu' },
  }
}

export default async function AboutPage() {
  const settings = await getSiteSettings()
  const about = settings.about || {}
  const heading = about.heading || DEFAULT_HEADING
  const image = typeof about.image === 'object' ? about.image : null
  const hasContent = !isRichTextEmpty(about.content)

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 md:px-9">
      <h1 className="font-heading text-2xl font-medium tracking-[2px] md:text-3xl">
        {heading}
      </h1>

      {image?.url && (
        <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-lg bg-surface">
          <Image
            src={image.url}
            alt={image.alt || heading}
            fill
            sizes="(max-width: 768px) 100vw, 672px"
            className="object-cover"
            priority
          />
        </div>
      )}

      <div className="mt-6 flex flex-col gap-4 text-sm leading-relaxed text-ink-soft">
        {hasContent ? (
          <RichTextBlock data={about.content} />
        ) : (
          DEFAULT_PARAGRAPHS.map((p) => <p key={p}>{p}</p>)
        )}
      </div>
    </main>
  )
}
