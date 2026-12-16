import type { Metadata } from 'next'
import { Suspense } from 'react'
import Link from 'next/link'
import { getCategories } from '@/lib/queries'
import { ProductList } from '@/components/product/ProductList'
import { ProductGridSkeleton } from '@/components/product/ProductCardSkeleton'
import { SITE_NAME } from '@/lib/site'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>
}): Promise<Metadata> {
  const { category, q } = await searchParams
  const categories = await getCategories()
  const activeCat = categories.find((c) => c.slug === category)

  // Trang lọc/tìm kiếm trỏ canonical về "/" để tránh trùng lặp nội dung.
  if (q) {
    return {
      title: `Tìm kiếm: ${q}`,
      alternates: { canonical: '/' },
      robots: { index: false, follow: true },
    }
  }
  if (activeCat) {
    return {
      title: activeCat.name,
      description: `Sản phẩm ${activeCat.name} — ${SITE_NAME}.`,
      alternates: { canonical: '/' },
    }
  }
  return { alternates: { canonical: '/' } }
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>
}) {
  const { category, q } = await searchParams
  // Banner lớn đã bỏ (yêu cầu PM): vào trang là thấy danh sách sản phẩm ngay.
  // Dữ liệu banner trong CMS vẫn giữ, chỉ không hiển thị.
  const categories = await getCategories()
  const activeCat = categories.find((c) => c.slug === category)

  const heading = q
    ? `Kết quả tìm kiếm: “${q}”`
    : activeCat
      ? activeCat.name
      : 'Tất cả sản phẩm'

  return (
    <main className="mx-auto max-w-content px-4 py-6 md:px-9 md:py-8">
      {/* Bộ lọc danh mục */}
      <div className="flex flex-wrap gap-2">
        <Link
          href="/"
          className={`rounded-pill px-4 py-2 text-[13px] transition-colors ${
            !category && !q
              ? 'bg-ink text-white'
              : 'border border-line-strong text-ink hover:bg-surface'
          }`}
        >
          Tất cả
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/?category=${c.slug}`}
            className={`rounded-pill px-4 py-2 text-[13px] transition-colors ${
              category === c.slug
                ? 'bg-ink text-white'
                : 'border border-line-strong text-ink hover:bg-surface'
            }`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {/* Tiêu đề + danh sách (chỉ phần này đổi khi lọc/tìm) */}
      <div className="mt-6">
        <h1 className="mb-4 font-heading text-lg font-medium tracking-[2px] md:text-xl">
          {heading}
        </h1>
        <Suspense
          key={`${category ?? ''}-${q ?? ''}`}
          fallback={<ProductGridSkeleton />}
        >
          <ProductList
            categorySlug={category}
            q={q}
            activeCatName={activeCat?.name}
          />
        </Suspense>
      </div>
    </main>
  )
}
