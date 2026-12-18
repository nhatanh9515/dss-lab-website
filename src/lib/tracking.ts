/**
 * Đo lường qua Google Tag Manager (GTM).
 *
 * Code CHỈ đẩy sự kiện vào `window.dataLayer`; GTM nhận rồi chuyển tiếp sang GA4 / Meta Pixel /
 * TikTok Pixel… (cấu hình trong tagmanager.google.com, không sửa code). Không gắn GA4/Pixel
 * trực tiếp trong code nữa để tránh đếm trùng.
 *
 * Sự kiện bấm nút: click_<channel> kèm
 *   - channel       kênh (shopee / zalo / facebook / call…)
 *   - placement     vị trí bấm (card / popup / detail / floating / menu / footer / contact_page)
 *   - product_slug  slug sản phẩm (trống nếu nút không gắn với sản phẩm)
 *   - link_url      link đích (phân biệt Messenger m.me với trang Facebook…)
 * Sự kiện tìm kiếm: search kèm search_term (tên chuẩn của GA4).
 */

export type TrackChannel =
  | 'shopee'
  | 'tiktok'
  | 'zalo'
  | 'facebook'
  | 'call'
  | 'instagram'
  | 'youtube'

export type TrackPlacement =
  | 'card' // thẻ sản phẩm trong danh sách
  | 'popup' // popup xem nhanh sản phẩm
  | 'detail' // trang chi tiết sản phẩm
  | 'floating' // nút nổi góc phải
  | 'menu' // menu mobile
  | 'footer'
  | 'contact_page' // trang /lien-he

declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

const push = (data: { event: string } & Record<string, unknown>) => {
  if (typeof window === 'undefined') return
  ;(window.dataLayer ||= []).push(data)
}

/** Slug sản phẩm đang xem (trang chi tiết hoặc popup), dùng cho nút không nằm trong thẻ SP. */
export const productSlugFromPath = (pathname: string): string | undefined =>
  pathname.match(/^\/san-pham\/([^/?#]+)/)?.[1]

export const trackClick = ({
  channel,
  placement,
  productSlug,
  url,
}: {
  channel: TrackChannel
  placement: TrackPlacement
  productSlug?: string
  url?: string
}) => {
  // GTM giữ lại giá trị của lần push trước → luôn ghi đủ mọi khoá (undefined = xoá)
  // để nút không gắn SP không bị "dính" product_slug của lần bấm trước.
  push({
    event: `click_${channel}`,
    channel,
    placement,
    product_slug: productSlug || undefined,
    link_url: url || undefined,
  })
}

export const trackSearch = (term: string) => {
  push({ event: 'search', search_term: term })
}

/**
 * Cho link trong server component (footer, trang Liên hệ): gắn thuộc tính này lên thẻ <a>,
 * <ClickTracker/> trong layout sẽ bắt cú bấm và gọi trackClick.
 */
export const trackAttrs = (channel: TrackChannel, placement: TrackPlacement) => ({
  'data-track': channel,
  'data-track-placement': placement,
})
