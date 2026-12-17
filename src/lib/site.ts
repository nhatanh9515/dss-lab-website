/**
 * Tên miền chính thức. Bản production trên Vercel LUÔN dùng địa chỉ này cho canonical/OG/sitemap
 * (kể cả khi biến NEXT_PUBLIC_SERVER_URL trên Vercel còn để địa chỉ vercel.app cũ).
 * Đổi tên miền → sửa dòng này.
 */
export const PRODUCTION_URL = 'https://www.dssofficial.com'

/** URL gốc của website (dùng cho canonical, OG, sitemap). */
export const getBaseUrl = (): string => {
  if (process.env.VERCEL_ENV === 'production') return PRODUCTION_URL
  const url =
    process.env.NEXT_PUBLIC_SERVER_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'http://localhost:3000')
  return url.replace(/\/$/, '')
}

export const SITE_NAME = 'DSS Lab'
export const SITE_DESCRIPTION =
  'Mỹ phẩm chăm sóc da lành tính, an toàn cho làn da Việt.'
