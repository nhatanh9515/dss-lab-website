import type { Product } from '@/payload-types'
import { getImageUrl, getImageAlt } from '@/lib/format'
import { RichTextBlock, richTextClass } from '@/components/RichTextBlock'
import { Gallery, type GalleryImage } from './Gallery'
import { Price } from './Price'
import { StockBadge } from './StockBadge'

/**
 * Nội dung popup sản phẩm:
 * - Hàng trên: ảnh nhỏ bên trái, thông tin chung (danh mục, tên, giá, kho, mô tả ngắn) bên phải.
 * - Bên dưới: thông tin chi tiết xếp dọc, không chia tab.
 */
export function ProductQuickView({ product }: { product: Product }) {
  const images = (product.images || [])
    .map((it): GalleryImage | null => {
      const url = getImageUrl(it.image, 'card')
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
    <div className="flex flex-col gap-5 p-4 md:p-6">
      {/* min-w-0: không để chữ dài kéo giãn cột gây tràn ngang trên mobile */}
      <div className="grid grid-cols-[120px_1fr] gap-4 sm:grid-cols-[180px_1fr] md:grid-cols-[220px_1fr] md:gap-6 [&>*]:min-w-0">
        <Gallery
          images={images}
          title={product.title}
          sizes="(max-width: 640px) 120px, 220px"
          compact
        />

        <div className="flex flex-col gap-2">
          {/* pr: chừa chỗ cho nút ✕ ở góc phải popup */}
          <div className="flex flex-col gap-1 pr-10">
            {category && (
              <span className="text-[11px] uppercase tracking-[1.5px] text-muted-2">
                {category.name}
              </span>
            )}
            <h2 className="font-heading text-lg font-medium leading-tight md:text-2xl">
              {product.title}
            </h2>
          </div>

          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            size="popup"
          />
          <div className="flex flex-wrap items-center gap-2">
            {product.volume && (
              <span className="text-sm text-muted-2">{product.volume}</span>
            )}
            <StockBadge status={product.stockStatus} />
          </div>

          {product.description && (
            <div className={`mt-1 ${richTextClass}`}>
              <RichTextBlock data={product.description} />
            </div>
          )}
        </div>
      </div>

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
