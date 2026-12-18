'use client'

import { useEffect } from 'react'
import { SITE_NAME } from '@/lib/site'
import { registerViewedProduct, type TrackProduct } from '@/lib/tracking'

// window.dataLayer đã được @next/third-parties khai báo kiểu sẵn.

/**
 * Push `view_item` (chuẩn ecommerce GA4) vào dataLayer mỗi khi khách xem 1 sản phẩm
 * (trang chi tiết hoặc popup). Chạy lại khi slug đổi → điều hướng phía client vẫn được tính.
 * KHÔNG push page_view — GA4 tự ghi khi URL đổi (Enhanced measurement).
 * Đồng thời báo cho nút liên hệ nổi biết SP đang xem.
 */
export function TrackViewItem({ product }: { product: TrackProduct }) {
  const { id, name, category, price } = product

  useEffect(() => {
    const push = () => {
      const dl = (window.dataLayer ||= [])
      dl.push({ ecommerce: null }) // xoá ecommerce cũ — bắt buộc theo chuẩn GA4
      dl.push({
        event: 'view_item',
        ecommerce: {
          currency: 'VND',
          value: price ?? 0,
          items: [
            {
              item_id: id,
              item_name: name,
              item_brand: SITE_NAME,
              item_category: category ?? '',
              price: price ?? 0,
              quantity: 1,
            },
          ],
        },
      })
    }

    // Mở thẳng trang SP: effect này chạy TRƯỚC đoạn khởi tạo GTM (sự kiện 'gtm.js').
    // Chờ 'gtm.js' vào hàng đợi trước để tag GA4 (kích hoạt theo All Pages) chạy trước view_item.
    // Không có GTM (máy local / bản preview) → tối đa 3s rồi vẫn push.
    const gtmStarted = () =>
      (window.dataLayer ?? []).some((x) => (x as { event?: string })?.event === 'gtm.js')
    if (gtmStarted()) {
      push()
      return
    }
    let tries = 0
    const t = setInterval(() => {
      if (gtmStarted() || ++tries >= 30) {
        clearInterval(t)
        push()
      }
    }, 100)
    return () => clearInterval(t)
    // Chỉ chạy lại khi đổi sản phẩm.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  useEffect(
    () => registerViewedProduct({ id, name, category, price }),
    [id, name, category, price],
  )

  return null
}
