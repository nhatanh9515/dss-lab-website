/**
 * Đo lường qua Google Tag Manager (GTM-T6L5TD3N). GA4 / Clarity / Meta Pixel / TikTok Pixel
 * đều cấu hình trong GTM — code KHÔNG cài gtag/pixel/script đo lường nào.
 *
 * Code chỉ làm 2 việc (theo spec tracking "cách B" của PM, 18/12/2026):
 *  1. Gắn thuộc tính data-* lên đúng thẻ <a>/<button> khách bấm (trackAttrs bên dưới).
 *     GTM tự tìm phần tử [data-track] gần nhất khi có cú bấm.
 *  2. Push dataLayer `view_item` khi khách xem sản phẩm (components/analytics/TrackViewItem).
 *
 * GTM khớp CHÍNH XÁC chuỗi → chỉ dùng các giá trị trong các type dưới đây.
 * Muốn thêm/đổi giá trị: báo PM để cấu hình lại GTM trước.
 */
import type { Product } from '@/payload-types'

export type TrackEvent =
  | 'select_item' // bấm xem chi tiết SP (ảnh / tên / nút "Chi tiết")
  | 'buy_click' // bấm mua trên sàn (Shopee, TikTok Shop)
  | 'contact_click' // bấm liên hệ (Messenger, Zalo, gọi điện)
  | 'social_click' // bấm sang trang mạng xã hội / gian hàng
  | 'product_tab_click' // bấm tab Công dụng / INCI / HDSD / Lưu ý
  | 'filter_category' // bấm nút lọc loại da

export type TrackPlatform =
  | 'shopee'
  | 'messenger'
  | 'zalo'
  | 'facebook'
  | 'tiktok'
  // Ngoài bảng spec — chỉ xuất hiện nếu shop điền Instagram/YouTube/hotline trong CMS
  // (hiện web không hiển thị các nút này).
  | 'instagram'
  | 'youtube'
  | 'call'

export type TrackLocation =
  | 'product_card'
  | 'related_products'
  | 'product_detail' // trang chi tiết SP và popup xem nhanh SP (cùng URL /san-pham/<slug>)
  | 'header'
  | 'footer'
  | 'floating_button'
  | 'contact_page'
  | 'filter_bar'

/** data-tab của 4 tab trang chi tiết. */
export type TrackTab = 'cong-dung' | 'thanh-phan-inci' | 'hdsd' | 'luu-y'

/** Giá trị data-category của nút "Tất cả". */
export const ALL_CATEGORY = 'tat-ca'

/** list-name khi không lọc / khối SP liên quan / đang tìm kiếm. */
export const LIST_ALL = 'Tất cả sản phẩm'
export const LIST_RELATED = 'Sản phẩm liên quan'
export const LIST_SEARCH = 'Kết quả tìm kiếm'

export type TrackProduct = {
  /** slug — trùng /san-pham/<slug> */
  id: string
  name: string
  /** slug danh mục chính — trùng ?category= */
  category?: string
  /** số nguyên VND */
  price?: number | null
}

export const toTrackProduct = (p: Product): TrackProduct => ({
  id: p.slug ?? '',
  name: p.title,
  category:
    (typeof p.category === 'object' && p.category ? p.category.slug : undefined) ?? undefined,
  price: p.price,
})

export function trackAttrs(opts: {
  event: TrackEvent
  location: TrackLocation
  platform?: TrackPlatform
  product?: TrackProduct
  listName?: string
  index?: number
  tab?: TrackTab
  category?: string
}): Record<string, string> {
  const a: Record<string, string> = {
    'data-track': opts.event,
    'data-location': opts.location,
  }
  if (opts.platform) a['data-platform'] = opts.platform
  if (opts.product) {
    a['data-product-id'] = opts.product.id
    a['data-product-name'] = opts.product.name
    if (opts.product.category) a['data-product-category'] = opts.product.category
    if (opts.product.price != null) a['data-product-price'] = String(Math.round(opts.product.price))
  }
  if (opts.listName) a['data-list-name'] = opts.listName
  if (opts.index != null) a['data-index'] = String(opts.index)
  if (opts.tab) a['data-tab'] = opts.tab
  if (opts.category) a['data-category'] = opts.category
  return a
}

/** Link mạng xã hội: Zalo là kênh liên hệ (contact_click), còn lại là social_click. */
export const socialTrackEvent = (platform: TrackPlatform): TrackEvent =>
  platform === 'zalo' || platform === 'messenger' || platform === 'call'
    ? 'contact_click'
    : 'social_click'

// ---------------------------------------------------------------------------
// SP đang xem (trang chi tiết / popup) — để nút liên hệ nổi gắn kèm id + tên SP.
// TrackViewItem đăng ký khi hiện, gỡ khi đóng; dạng ngăn xếp vì popup có thể mở đè trang chi tiết.
// ---------------------------------------------------------------------------
let viewed: TrackProduct[] = []
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const registerViewedProduct = (p: TrackProduct) => {
  viewed = [...viewed, p]
  emit()
  return () => {
    viewed = viewed.filter((x) => x !== p)
    emit()
  }
}
export const subscribeViewedProduct = (cb: () => void) => {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}
export const getViewedProduct = (): TrackProduct | undefined => viewed[viewed.length - 1]
