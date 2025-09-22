'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

interface Category {
  id: string
  slug: string
  name: string
  _count: {
    products: number
  }
}

interface CategoryFilterProps {
  categories: Category[]
}

export default function CategoryFilter({ categories }: CategoryFilterProps) {
  const searchParams = useSearchParams()
  const activeCategory = searchParams.get('category')

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h3 className="font-semibold text-gray-900 mb-4">Categories</h3>
      <ul className="space-y-2">
        <li>
          <Link
            href="/shop"
            className={`block px-3 py-2 rounded-md text-sm transition-colors ${
              !activeCategory
                ? 'bg-gray-100 text-gray-900 font-medium'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            All Products
          </Link>
        </li>
        {categories.map((category) => (
          <li key={category.id}>
            <Link
              href={`/shop?category=${category.slug}`}
              className={`block px-3 py-2 rounded-md text-sm transition-colors ${
                activeCategory === category.slug
                  ? 'bg-gray-100 text-gray-900 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <span className="flex items-center justify-between">
                <span>{category.name}</span>
                <span className="text-xs text-gray-400">
                  ({category._count.products})
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
