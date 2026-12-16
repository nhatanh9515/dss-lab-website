import type { Product, SiteSetting } from '@/payload-types'
import { externalHref } from './format'

/** Kênh liên hệ chung của shop (lấy từ Cấu hình website). */
export type ShopContact = { zalo: string; phone: string }

export const getShopContact = (s: SiteSetting): ShopContact => ({
  // Link Zalo ở "Nút liên hệ nổi" ưu tiên hơn link Zalo ở mục Social.
  // Không phụ thuộc ô tick "Hiện Zalo" — ô đó chỉ bật/tắt nút nổi góc phải.
  zalo: externalHref(s.floatingContact?.zaloUrl || s.social?.zalo),
  phone: (s.floatingContact?.callPhone || s.hotline || '').replace(/\s+/g, ''),
})

/**
 * Nút CTA chính của một sản phẩm (ở thẻ danh sách và popup):
 * - Có link Shopee và còn hàng  → "Mua ngay" mở Shopee.
 * - Ngược lại                    → "Liên hệ mua" mở Zalo (link riêng của SP, nếu không có thì Zalo của shop).
 * - Chưa có Zalo nào             → "Liên hệ mua" gọi điện.
 */
export type ProductCtaTarget =
  | { kind: 'shopee'; href: string }
  | { kind: 'zalo'; href: string }
  | { kind: 'call'; href: string }

export const resolveCta = (
  product: Product,
  shop: ShopContact,
): ProductCtaTarget | null => {
  const l = product.links || {}

  const shopee = externalHref(l.shopee)
  if (shopee && product.stockStatus !== 'out_of_stock') {
    return { kind: 'shopee', href: shopee }
  }

  const zalo = externalHref(l.zalo) || shop.zalo
  if (zalo) return { kind: 'zalo', href: zalo }

  const phone = (l.hotline || '').replace(/\s+/g, '') || shop.phone
  if (phone) return { kind: 'call', href: `tel:${phone}` }

  return null
}
