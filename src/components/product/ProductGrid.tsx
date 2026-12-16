import type { Product } from '@/payload-types'
import { getSiteSettings } from '@/lib/queries'
import { getShopContact } from '@/lib/contact'
import { ProductCard } from './ProductCard'

export async function ProductGrid({ products }: { products: Product[] }) {
  // Cấu hình website đã được cache — lấy Zalo/hotline của shop cho nút "Liên hệ mua".
  const shop = getShopContact(await getSiteSettings())

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} shop={shop} />
      ))}
    </div>
  )
}
