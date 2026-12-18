/**
 * Tiện ích cho bộ lọc / tìm kiếm sản phẩm ở trang chủ (lọc ngay trên trình duyệt).
 * Không có 'use client' — dùng chung cho server (chuẩn bị dữ liệu) và client (lọc).
 */

/** Chuẩn hoá chữ để tìm kiếm: bỏ dấu tiếng Việt, đ→d, chữ thường, gộp khoảng trắng. */
export const normalizeSearch = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()

/** Đúng khi MỌI từ trong câu tìm đều có trong text (text đã chuẩn hoá sẵn). Gõ không dấu vẫn ra. */
export const matchesSearch = (normalizedText: string, query: string): boolean =>
  normalizeSearch(query)
    .split(' ')
    .filter(Boolean)
    .every((word) => normalizedText.includes(word))

/** URL trang chủ theo bộ lọc: "/", "/?category=da-mun", "/?q=serum". */
export const catalogUrl = ({ category, q }: { category?: string; q?: string }): string => {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (q) params.set('q', q)
  const qs = params.toString()
  return qs ? `/?${qs}` : '/'
}

/**
 * Ô tìm kiếm (header) báo cho danh sách trang chủ lọc NGAY khi gõ, còn URL ?q= chỉ đổi khi
 * khách ngừng gõ / Enter / rời ô — để GA4 (tự đọc ?q= khi URL đổi) ghi 1 lượt tìm "kem"
 * thay vì "k", "ke", "kem".
 */
export const CATALOG_SEARCH_EVENT = 'dss:catalog-search'
