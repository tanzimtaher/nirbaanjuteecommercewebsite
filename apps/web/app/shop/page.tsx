import { Suspense } from 'react'
import { prisma } from '@/lib/db'
import ProductGrid from '@/components/ProductGrid'
import CategoryFilter from '@/components/CategoryFilter'

async function getCategories() {
  return await prisma.category.findMany({
    where: { parentId: null },
    include: {
      _count: {
        select: {
          products: {
            where: { status: 'ACTIVE' }
          }
        }
      }
    },
    orderBy: { name: 'asc' }
  })
}

export default async function ShopPage() {
  const categories = await getCategories()

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Shop</h1>
        <p className="text-gray-600">Discover our collection of eco-friendly jute products</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-64">
          <CategoryFilter categories={categories} />
        </aside>
        
        <main className="flex-1">
          <Suspense fallback={<div>Loading products...</div>}>
            <ProductGrid />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
