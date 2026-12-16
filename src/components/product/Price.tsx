import { formatPrice } from '@/lib/format'

export function Price({
  price,
  compareAtPrice,
  className = '',
  size = 'md',
}: {
  price: number
  compareAtPrice?: number | null
  className?: string
  /** md: thẻ SP · lg: trang chi tiết · popup: nhỏ hơn trên mobile */
  size?: 'md' | 'lg' | 'popup'
}) {
  const hasDiscount = compareAtPrice != null && compareAtPrice > price
  const priceCls = {
    md: 'text-[15px]',
    lg: 'text-2xl',
    popup: 'text-xl md:text-2xl',
  }[size]

  return (
    <div className={`flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className={`font-semibold text-ink ${priceCls}`}>
        {formatPrice(price)}
      </span>
      {hasDiscount && (
        <span className="text-sm text-muted-2 line-through">
          {formatPrice(compareAtPrice)}
        </span>
      )}
    </div>
  )
}
