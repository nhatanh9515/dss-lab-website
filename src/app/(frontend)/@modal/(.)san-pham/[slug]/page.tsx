import { getProductBySlug, getPublishedProductSlugs, getSiteSettings } from '@/lib/queries'
import { getShopContact, resolveCta } from '@/lib/contact'
import { ProductModal } from '@/components/product/ProductModal'
import { ProductQuickView } from '@/components/product/ProductQuickView'
import { ProductCta } from '@/components/product/ProductCta'
import { TrackViewItem } from '@/components/analytics/TrackViewItem'
import { toTrackProduct } from '@/lib/tracking'

/**
 * POPUP sản phẩm (Next.js "intercepting route").
 * Bấm một sản phẩm trong web → mở popup này đè lên trang hiện tại (URL vẫn đổi thành
 * /san-pham/<slug> nên nút Back đóng được popup, chia sẻ link được).
 * Mở thẳng link / F5 → ra trang chi tiết đầy đủ ở san-pham/[slug]/page.tsx (tốt cho SEO).
 */
export async function generateStaticParams() {
  const slugs = await getPublishedProductSlugs()
  return slugs.map((slug) => ({ slug }))
}

export const revalidate = 3600

export default async function ProductModalPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [product, settings] = await Promise.all([
    getProductBySlug(slug),
    getSiteSettings(),
  ])

  if (!product) {
    return (
      <ProductModal title="Không tìm thấy sản phẩm">
        <p className="px-6 py-12 text-center text-sm text-ink-soft">
          Sản phẩm này hiện không còn được bán.
        </p>
      </ProductModal>
    )
  }

  const cta = resolveCta(product, getShopContact(settings))
  const tp = toTrackProduct(product)

  return (
    <ProductModal
      title={product.title}
      footer={
        cta ? (
          <ProductCta cta={cta} product={tp} size="lg" location="product_detail" />
        ) : undefined
      }
    >
      <TrackViewItem product={tp} />
      <ProductQuickView product={product} />
    </ProductModal>
  )
}
