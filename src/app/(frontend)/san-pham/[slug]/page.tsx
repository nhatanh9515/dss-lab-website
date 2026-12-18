import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  getProductBySlug,
  getRelatedProducts,
  getPublishedProductSlugs,
  getSiteSettings,
} from '@/lib/queries'
import { getShopContact, resolveCta } from '@/lib/contact'
import { toTrackProduct } from '@/lib/tracking'
import { TrackViewItem } from '@/components/analytics/TrackViewItem'
import { getImageUrl, getImageAlt } from '@/lib/format'
import { Gallery, type GalleryImage } from '@/components/product/Gallery'
import { Price } from '@/components/product/Price'
import { BuyButtons } from '@/components/product/BuyButtons'
import { ProductTabs } from '@/components/product/ProductTabs'
import { ProductGrid } from '@/components/product/ProductGrid'
import { RichTextBlock } from '@/components/RichTextBlock'
import { ProductJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd'
import { getBaseUrl } from '@/lib/site'
import { richTextToPlain } from '@/lib/format'

type Params = { params: Promise<{ slug: string }> }

/**
 * Build sẵn HTML cho mọi sản phẩm đang publish ngay lúc deploy.
 * Khách vào sẽ được CDN trả file tĩnh (rất nhanh, không phải chờ server khởi động,
 * không truy vấn database). Sản phẩm mới thêm sau khi deploy vẫn chạy được:
 * lần đầu render tại server rồi lưu lại.
 */
export async function generateStaticParams() {
  const slugs = await getPublishedProductSlugs()
  return slugs.map((slug) => ({ slug }))
}

/** Làm mới bản tĩnh tối đa mỗi 1 giờ (sửa trong /admin thì cập nhật ngay qua hook). */
export const revalidate = 3600

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return { title: 'Không tìm thấy sản phẩm' }

  const title = product.seo?.title || product.title
  const description =
    product.seo?.description ||
    richTextToPlain(product.description).slice(0, 200) ||
    undefined
  const ogUrl =
    getImageUrl(product.seo?.ogImage, 'og') ||
    getImageUrl(product.images?.[0]?.image, 'og')
  const canonical = `/san-pham/${product.slug}`

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      title,
      ...(description ? { description } : {}),
      url: canonical,
      ...(ogUrl ? { images: [{ url: ogUrl }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      ...(description ? { description } : {}),
      ...(ogUrl ? { images: [ogUrl] } : {}),
    },
  }
}

export default async function ProductDetailPage({ params }: Params) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const [related, settings] = await Promise.all([
    getRelatedProducts(product, 4),
    getSiteSettings(),
  ])
  const cta = resolveCta(product, getShopContact(settings))
  const tp = toTrackProduct(product)

  const galleryImages = (product.images || [])
    .map((it): GalleryImage | null => {
      const url = getImageUrl(it.image, 'feature')
      return url ? { url, alt: getImageAlt(it.image) } : null
    })
    .filter((x): x is GalleryImage => x !== null)

  const isOutOfStock = product.stockStatus === 'out_of_stock'
  const category =
    typeof product.category === 'object' && product.category ? product.category : null

  const base = getBaseUrl()
  const crumbs = [
    { name: 'Sản phẩm', url: `${base}/` },
    { name: product.title, url: `${base}/san-pham/${product.slug}` },
  ]

  return (
    <main className="mx-auto max-w-content px-4 py-5 md:px-9 md:py-7">
      <ProductJsonLd product={product} />
      <BreadcrumbJsonLd items={crumbs} />
      <TrackViewItem product={tp} />
      {/* Breadcrumb */}
      <nav className="mb-4 text-xs text-muted-2">
        <Link href="/" className="hover:text-ink">
          Sản phẩm
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink">{product.title}</span>
      </nav>

      {/* min-w-0 trên các cột: không cho nội dung dài (thanh tab) kéo giãn cột
          rộng hơn màn hình, gây tràn ngang và cắt mất ảnh trên mobile. */}
      <div className="grid gap-6 md:grid-cols-[440px_1fr] md:gap-9 [&>*]:min-w-0">
        {/* Gallery */}
        <Gallery images={galleryImages} title={product.title} />

        {/* Thông tin */}
        <div className="flex flex-col gap-4">
          {category && (
            <Link
              href={`/?category=${category.slug}`}
              className="text-xs uppercase tracking-[1.5px] text-muted-2 hover:text-ink"
            >
              {category.name}
            </Link>
          )}

          <h1 className="font-heading text-2xl font-medium leading-tight md:text-3xl">
            {product.title}
          </h1>

          <div className="flex items-center gap-3">
            <Price
              price={product.price}
              compareAtPrice={product.compareAtPrice}
              size="lg"
            />
            {product.volume && (
              <span className="text-sm text-muted-2">/ {product.volume}</span>
            )}
          </div>

          {product.description && (
            <div className="text-sm leading-relaxed text-ink-soft [&_p]:mb-2">
              <RichTextBlock data={product.description} />
            </div>
          )}

          <div className="mt-1">
            <BuyButtons
              links={product.links}
              product={tp}
              isOutOfStock={isOutOfStock}
              cta={cta}
            />
          </div>

          {/* Tabs */}
          <div className="mt-3">
            <ProductTabs
              product={tp}
              benefits={product.benefits}
              ingredients={product.ingredients}
              howToUse={product.howToUse}
              cautions={product.cautions}
            />
          </div>
        </div>
      </div>

      {/* Sản phẩm liên quan */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 font-heading text-lg font-medium tracking-[2px]">
            CÓ THỂ BẠN SẼ THÍCH
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </main>
  )
}
