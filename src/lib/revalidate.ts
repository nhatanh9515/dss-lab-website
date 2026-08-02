import { revalidateTag, revalidatePath } from 'next/cache'
import { CONTENT_TAG } from './queries'

/**
 * Xoá cache của trang khách sau khi dữ liệu trong /admin thay đổi.
 *
 * Vì sao cần: các query Payload được cache (xem queries.ts) và trang chi tiết
 * sản phẩm được build sẵn thành file tĩnh. Nếu không xoá cache, chủ shop sửa
 * sản phẩm xong sẽ phải chờ tới 1 tiếng mới thấy thay đổi ngoài web.
 *
 * Bọc try/catch vì các script chạy ngoài Next (npm run seed, import:products…)
 * không có "request context" nên revalidate sẽ ném lỗi — trường hợp đó bỏ qua.
 */
export const revalidateContent = (paths: string[] = []) => {
  try {
    // Next 16 yêu cầu tham số "profile" — 'max' = xoá chắc chắn mọi bản cache cũ.
    revalidateTag(CONTENT_TAG, 'max')
    for (const p of paths) revalidatePath(p)
  } catch {
    // Không nằm trong request của Next (CLI script) — không cần revalidate.
  }
}
