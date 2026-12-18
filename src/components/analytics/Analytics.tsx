import { GoogleTagManager } from '@next/third-parties/google'
import { ClickTracker } from './ClickTracker'

/**
 * Mã container Google Tag Manager (công khai — ai xem mã nguồn web cũng thấy, không phải bí mật).
 * Chỉ nạp ở bản production để dữ liệu thử ở máy / bản preview không lẫn vào số liệu thật.
 * Muốn bật ở môi trường khác (vd test local): đặt NEXT_PUBLIC_GTM_ID.
 */
const GTM_ID =
  process.env.NEXT_PUBLIC_GTM_ID ||
  (process.env.VERCEL_ENV === 'production' ? 'GTM-T6L5TD3N' : undefined)

/** Nạp GTM (mọi công cụ đo — GA4, Meta Pixel… — cấu hình bên trong GTM) + bộ bắt cú bấm. */
export function Analytics() {
  return (
    <>
      {GTM_ID ? <GoogleTagManager gtmId={GTM_ID} /> : null}
      <ClickTracker />
    </>
  )
}
