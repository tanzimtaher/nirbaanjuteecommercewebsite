import Link from 'next/link'
import { prisma } from '@/lib/db'
import ProductGrid from '@/components/ProductGrid'

async function getFeaturedProducts() {
  try {
    return await prisma.product.findMany({
      where: { status: 'ACTIVE' },
      include: {
        variants: true,
        categories: true
      },
      take: 8,
      orderBy: { createdAt: 'desc' }
    })
  } catch (error) {
    console.error('Error fetching featured products:', error)
    return []
  }
}

async function getCategories() {
  try {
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
      take: 4,
      orderBy: { name: 'asc' }
    })
  } catch (error) {
    console.error('Error fetching categories:', error)
    return []
  }
}

export default async function Home() {
  const [featuredProducts, categories] = await Promise.all([
    getFeaturedProducts(),
    getCategories()
  ])

  // Ensure we have arrays
  const safeFeaturedProducts = Array.isArray(featuredProducts) ? featuredProducts : []
  const safeCategories = Array.isArray(categories) ? categories : []

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 to-green-800 text-white">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Nirbaan Jute
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-green-100">
              Freedom through sustainable jute products. Share dividends with artisans.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/shop"
                className="bg-white text-green-600 px-8 py-3 rounded-lg font-semibold hover:bg-green-50 transition-colors text-center"
              >
                Shop Now
              </Link>
              <Link
                href="/about/our-process"
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-green-600 transition-colors text-center"
              >
                Our Process
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Jute Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Jute?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Jute is one of the most sustainable and eco-friendly materials on Earth. 
              Our products help reduce plastic waste while supporting local artisans.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Eco-Friendly</h3>
              <p className="text-gray-600">100% biodegradable and renewable resource</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Supports Artisans</h3>
              <p className="text-gray-600">Fair trade practices and community support</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Durable</h3>
              <p className="text-gray-600">Strong, long-lasting, and practical</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Shop by Category
            </h2>
            <p className="text-lg text-gray-600">
              Discover our range of sustainable jute products
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {safeCategories.map((category) => (
              <Link
                key={category.id}
                href={`/${category.slug}`}
                className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6 text-center group"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-green-600">
                  {category.name}
                </h3>
                <p className="text-sm text-gray-500">
                  {category._count.products} products
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                Featured Products
              </h2>
              <p className="text-lg text-gray-600">
                Handpicked sustainable jute products
              </p>
            </div>
            <Link
              href="/shop"
              className="text-green-600 hover:text-green-700 font-semibold flex items-center"
            >
              View All →
            </Link>
          </div>
          <ProductGrid products={safeFeaturedProducts} />
        </div>
      </section>
    </div>
  )
}
