import Link from 'next/link'
import Image from 'next/image'
import type { Product } from '@/payload-types'
import { getImageUrl, getImageAlt, richTextToPlain } from '@/lib/format'
import { resolveCta, type ShopContact } from '@/lib/contact'
import { StockBadge } from './StockBadge'
import { Price } from './Price'
import { ProductCta } from './ProductCta'

/**
 * Thẻ sản phẩm. Bấm vào ảnh/tên/"Chi tiết" → mở popup (route chặn ở @modal),
 * mở thẳng link (F5, chia sẻ) vẫn ra trang chi tiết đầy đủ.
 * scroll={false}: không cuộn trang lên đầu khi mở popup.
 */
export function ProductCard({
  product,
  shop,
}: {
  product: Product
  shop: ShopContact
}) {
  const href = `/san-pham/${product.slug}`
  const firstImage = product.images?.[0]?.image
  const imageUrl = getImageUrl(firstImage, 'card')
  const shortDesc = richTextToPlain(product.description)
  const cta = resolveCta(product, shop)

  return (
    <div className="group flex flex-col gap-2 rounded-lg border border-line p-2.5 transition-shadow hover:shadow-sm md:p-3">
      <Link href={href} scroll={false} className="flex flex-col gap-2">
        <div className="relative aspect-square overflow-hidden rounded bg-surface">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={getImageAlt(firstImage) || product.title}
              fill
              sizes="(max-width: 768px) 50vw, 240px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="grid h-full place-items-center text-xs text-muted-3">
              Chưa có ảnh
            </div>
          )}
          <StockBadge status={product.stockStatus} className="absolute left-2 top-2" />
        </div>

        {/* Tên + mô tả ngắn: sát nhau hơn, mô tả tối đa 3 dòng với giãn dòng gọn
            để thẻ không bị dài ra. */}
        <div className="flex flex-col gap-1">
          <h3 className="font-heading text-[15px] font-medium leading-snug text-ink line-clamp-2">
            {product.title}
          </h3>

          {shortDesc && (
            <p className="line-clamp-3 text-xs leading-[1.45] text-ink-soft">
              {shortDesc}
            </p>
          )}
        </div>
      </Link>

      <div className="mt-auto flex flex-col gap-2 pt-1">
        <Price price={product.price} compareAtPrice={product.compareAtPrice} />

        {/* "Chi tiết" + nút CTA cùng một dòng, dưới giá */}
        <div className={`grid gap-1.5 ${cta ? 'grid-cols-[auto_1fr]' : 'grid-cols-1'}`}>
          <Link
            href={href}
            scroll={false}
            aria-label={`Xem chi tiết ${product.title}`}
            className="whitespace-nowrap rounded-pill border border-ink px-2.5 py-2 text-center text-[11px] leading-none text-ink transition-colors hover:bg-surface md:px-3 md:text-[12px]"
          >
            Chi tiết
          </Link>
          {cta && (
            <ProductCta
              cta={cta}
              slug={product.slug!}
              title={product.title}
              price={product.price}
            />
          )}
        </div>
      </div>
    </div>
  )
}
