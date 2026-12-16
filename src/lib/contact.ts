import type { Product, SiteSetting } from '@/payload-types'
import { externalHref } from './format'

/** Kênh liên hệ chung của shop (lấy từ Cấu hình website). */
export type ShopContact = { messenger: string; zalo: string; phone: string }

export const getShopContact = (s: SiteSetting): ShopContact => ({
  // Lấy link từ "Nút liên hệ nổi". Không phụ thuộc ô tick "Hiện ..." —
  // ô đó chỉ bật/tắt nút tròn nổi góc phải.
  messenger: externalHref(s.floatingContact?.messengerUrl),
  zalo: externalHref(s.floatingContact?.zaloUrl || s.social?.zalo),
  phone: (s.floatingContact?.callPhone || s.hotline || '').replace(/\s+/g, ''),
})

/**
 * Nút CTA chính của một sản phẩm (ở thẻ danh sách và popup):
 * - Có link Shopee và còn hàng → "Mua ngay" mở thẳng sản phẩm trên Shopee.
 * - Ngược lại → "Liên hệ mua" mở Messenger (link Facebook riêng của SP, nếu không có
 *   thì Messenger của shop). Chưa có Messenger → Zalo → gọi điện.
 */
export type ProductCtaTarget =
  | { kind: 'shopee'; href: string }
  | { kind: 'messenger'; href: string }
  | { kind: 'zalo'; href: string }
  | { kind: 'call'; href: string }

/**
 * Gắn ?ref=<slug> vào link m.me — tham số chính thức của Messenger, giúp sau này
 * (nếu nối chatbot) biết khách bấm từ sản phẩm nào. Link khác giữ nguyên.
 */
const withMessengerRef = (href: string, slug?: string | null): string => {
  if (!slug) return href
  try {
    const u = new URL(href)
    if (u.hostname !== 'm.me') return href
    u.searchParams.set('ref', slug)
    return u.toString()
  } catch {
    return href
  }
}

export const resolveCta = (
  product: Product,
  shop: ShopContact,
): ProductCtaTarget | null => {
  const l = product.links || {}

  const shopee = externalHref(l.shopee)
  if (shopee && product.stockStatus !== 'out_of_stock') {
    return { kind: 'shopee', href: shopee }
  }

  const messenger = externalHref(l.facebook) || shop.messenger
  if (messenger) {
    return { kind: 'messenger', href: withMessengerRef(messenger, product.slug) }
  }

  const zalo = externalHref(l.zalo) || shop.zalo
  if (zalo) return { kind: 'zalo', href: zalo }

  const phone = (l.hotline || '').replace(/\s+/g, '') || shop.phone
  if (phone) return { kind: 'call', href: `tel:${phone}` }

  return null
}
