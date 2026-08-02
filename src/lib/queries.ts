import { unstable_cache } from 'next/cache'
import type { Where } from 'payload'
import { getPayloadClient } from './getPayload'
import type { Category, Product, SiteSetting } from '@/payload-types'

/**
 * Tag dùng chung cho toàn bộ dữ liệu lấy từ Payload.
 * Khi chủ shop sửa sản phẩm/danh mục/cấu hình trong /admin, hook ở collection sẽ
 * gọi revalidateTag(CONTENT_TAG) => cache bị xoá, lần vào tiếp theo lấy dữ liệu mới.
 */
export const CONTENT_TAG = 'payload-content'

/** Thời gian cache tối đa (giây) nếu vì lý do nào đó hook không chạy. */
const CACHE_TTL = 60 * 60 // 1 giờ

/** Cấu hình website (global). */
export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSetting> => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'site-settings', depth: 1 })
  },
  ['site-settings'],
  { tags: [CONTENT_TAG], revalidate: CACHE_TTL },
)

/** Danh sách danh mục, sắp theo sortOrder. */
export const getCategories = unstable_cache(
  async (): Promise<Category[]> => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'categories',
      sort: 'sortOrder',
      limit: 100,
      depth: 0,
    })
    return res.docs
  },
  ['categories'],
  { tags: [CONTENT_TAG], revalidate: CACHE_TTL },
)

/**
 * Danh sách sản phẩm cho trang chủ (có lọc danh mục + tìm kiếm).
 * Có thể lọc theo slug danh mục.
 */
export const getProducts = unstable_cache(
  async (opts?: { categorySlug?: string; q?: string }): Promise<Product[]> => {
    const payload = await getPayloadClient()

    const and: Where[] = [{ published: { equals: true } }]

    if (opts?.categorySlug) {
      const cat = await payload.find({
        collection: 'categories',
        where: { slug: { equals: opts.categorySlug } },
        limit: 1,
        depth: 0,
      })
      if (cat.docs.length === 0) return []
      and.push({ category: { equals: cat.docs[0].id } })
    }

    const q = opts?.q?.trim()
    if (q) {
      // Tìm theo tên HOẶC mô tả ngắn (lưu ở seo.description dạng text thuần).
      and.push({
        or: [{ title: { like: q } }, { 'seo.description': { like: q } }],
      })
    }

    const res = await payload.find({
      collection: 'products',
      where: { and },
      sort: 'sortOrder',
      limit: 100,
      depth: 1,
    })
    return res.docs
  },
  ['products'],
  { tags: [CONTENT_TAG], revalidate: CACHE_TTL },
)

/** Một sản phẩm theo slug (kèm ảnh, danh mục). Null nếu không có / chưa publish. */
export const getProductBySlug = unstable_cache(
  async (slug: string): Promise<Product | null> => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'products',
      where: {
        slug: { equals: slug },
        published: { equals: true },
      },
      limit: 1,
      // depth 1 đủ để populate ảnh, danh mục, ogImage — không cần quan hệ lồng sâu hơn.
      depth: 1,
    })
    return res.docs[0] ?? null
  },
  ['product-by-slug'],
  { tags: [CONTENT_TAG], revalidate: CACHE_TTL },
)

/**
 * Danh sách slug sản phẩm đã publish — dùng cho generateStaticParams.
 * CỐ TÌNH KHÔNG cache: hàm này chỉ chạy lúc build (không nằm trên đường đi của khách),
 * mà nếu cache thì bản build mới sẽ dùng lại danh sách cũ và bỏ sót sản phẩm vừa thêm.
 */
export const getPublishedProductSlugs = async (): Promise<string[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    where: { published: { equals: true } },
    limit: 500,
    depth: 0,
    select: { slug: true },
  })
  return res.docs.map((d) => d.slug).filter((s): s is string => Boolean(s))
}

/**
 * Sản phẩm liên quan (cùng danh mục, khác chính nó).
 * Nhận vào id thay vì cả object để khoá cache gọn.
 */
const getRelatedByIds = unstable_cache(
  async (categoryId: number | string, productId: number | string, limit: number) => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'products',
      where: {
        published: { equals: true },
        category: { equals: categoryId },
        id: { not_equals: productId },
      },
      sort: 'sortOrder',
      limit,
      depth: 1,
    })
    return res.docs
  },
  ['related-products'],
  { tags: [CONTENT_TAG], revalidate: CACHE_TTL },
)

export const getRelatedProducts = async (
  product: Product,
  limit = 4,
): Promise<Product[]> => {
  const categoryId =
    typeof product.category === 'object' && product.category
      ? product.category.id
      : product.category

  if (!categoryId) return []
  return getRelatedByIds(categoryId, product.id, limit)
}
