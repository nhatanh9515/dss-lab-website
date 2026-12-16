import type { Product } from '@/payload-types'
import { getImageUrl, getImageAlt } from '@/lib/format'
import { RichTextBlock, richTextClass } from '@/components/RichTextBlock'
import { Gallery, type GalleryImage } from './Gallery'
import { Price } from './Price'
import { StockBadge } from './StockBadge'

/** Nội dung popup sản phẩm: ảnh + thông tin xếp dọc, không chia tab. */
export function ProductQuickView({ product }: { product: Product }) {
  const images = (product.images || [])
    .map((it): GalleryImage | null => {
      const url = getImageUrl(it.image, 'feature')
      return url ? { url, alt: getImageAlt(it.image) } : null
    })
    .filter((x): x is GalleryImage => x !== null)

  const category =
    typeof product.category === 'object' && product.category ? product.category : null

  const sections = [
    { key: 'benefits', label: 'Công dụng', richText: product.benefits },
    { key: 'ingredients', label: 'Thành phần INCI', text: product.ingredients },
    { key: 'howToUse', label: 'Hướng dẫn sử dụng', richText: product.howToUse },
    { key: 'cautions', label: 'Lưu ý', richText: product.cautions },
  ].filter((s) => s.richText || s.text)

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      {/* Desktop: thu nhỏ ảnh để vẫn thấy tên + giá ngay khi mở popup. */}
      <div className="md:mx-auto md:w-full md:max-w-[340px]">
        <Gallery
          images={images}
          title={product.title}
          sizes="(max-width: 768px) 100vw, 340px"
        />
      </div>

      <div className="flex flex-col gap-2">
        {category && (
          <span className="text-xs uppercase tracking-[1.5px] text-muted-2">
            {category.name}
          </span>
        )}
        <h2 className="font-heading text-xl font-medium leading-tight md:text-2xl">
          {product.title}
        </h2>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            size="lg"
          />
          {product.volume && (
            <span className="text-sm text-muted-2">/ {product.volume}</span>
          )}
          <StockBadge status={product.stockStatus} />
        </div>
      </div>

      {product.description && (
        <div className={richTextClass}>
          <RichTextBlock data={product.description} />
        </div>
      )}

      {sections.map((s) => (
        <section key={s.key} className="border-t border-line-subtle pt-4">
          <h3 className="mb-2 font-heading text-[13px] font-medium uppercase tracking-[2px] text-ink">
            {s.label}
          </h3>
          <div className={richTextClass}>
            {s.text ? (
              <p className="whitespace-pre-line">{s.text}</p>
            ) : (
              <RichTextBlock data={s.richText} />
            )}
          </div>
        </section>
      ))}
    </div>
  )
}
