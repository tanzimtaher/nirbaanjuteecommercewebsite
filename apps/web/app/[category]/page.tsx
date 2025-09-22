import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import ProductGrid from '@/components/ProductGrid'

async function getCategory(slug: string) {
  return await prisma.category.findUnique({
    where: { slug },
    include: {
      products: {
        where: { status: 'ACTIVE' },
        include: {
          variants: true,
          categories: true
        }
      }
    }
  })
}

export default async function CategoryPage({
  params
}: {
  params: Promise<{ category: string }>
}) {
  const { category: categorySlug } = await params
  const category = await getCategory(categorySlug)

  if (!category) {
    notFound()
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{category.name}</h1>
        <p className="text-gray-600">
          Discover our collection of {category.name.toLowerCase()}
        </p>
      </div>

      <ProductGrid products={category.products} />
    </div>
  )
}

export async function generateStaticParams() {
  const categories = await prisma.category.findMany({
    where: { parentId: null },
    select: { slug: true }
  })

  return categories.map((category: any) => ({
    category: category.slug
  }))
}
