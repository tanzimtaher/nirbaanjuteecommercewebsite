import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { prisma } from '@/lib/db'
import AddToCartButton from '@/components/AddToCartButton'

async function getProduct(slug: string) {
  return await prisma.product.findUnique({
    where: {
      slug,
      status: 'ACTIVE'
    },
    include: {
      categories: true,
      variants: true,
      seo: true
    }
  })
}

export default async function ProductPage({
  params
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const product = await getProduct(slug)

  if (!product) {
    notFound()
  }

  const formatPrice = (price: number, currency: 'BDT' | 'USD' = 'BDT') => {
    const amount = price / 100
    return currency === 'BDT' ? `৳${amount}` : `$${amount}`
  }

  const getPriceRange = () => {
    if (product.variants.length === 0) return 'Price not available'
    
    const prices = product.variants.map((v: any) => v.priceBDT)
    const minPrice = Math.min(...prices)
    const maxPrice = Math.max(...prices)
    
    if (minPrice === maxPrice) {
      return formatPrice(minPrice)
    }
    
    return `${formatPrice(minPrice)} - ${formatPrice(maxPrice)}`
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6">
        <ol className="flex items-center space-x-2 text-sm text-gray-500">
          <li><Link href="/" className="hover:text-gray-700">Home</Link></li>
          <li>/</li>
          <li><Link href="/shop" className="hover:text-gray-700">Shop</Link></li>
          {product.categories[0] && (
            <>
              <li>/</li>
              <li>
                <Link 
                  href={`/${product.categories[0].slug}`} 
                  className="hover:text-gray-700"
                >
                  {product.categories[0].name}
                </Link>
              </li>
            </>
          )}
          <li>/</li>
          <li className="text-gray-900">{product.title}</li>
        </ol>
      </nav>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="aspect-square relative overflow-hidden rounded-lg bg-gray-100">
        {product.images && Array.isArray(product.images) && product.images[0] ? (
          <Image
            src={product.images[0].url}
            alt={product.images[0].alt || product.title}
            fill
            className="object-cover"
            priority
          />
        ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-gray-400 text-lg">No Image</span>
              </div>
            )}
          </div>
          
          {/* Additional Images */}
          {product.images && Array.isArray(product.images) && product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(1, 5).map((image, index: number) => (
                <div key={index} className="aspect-square relative overflow-hidden rounded-md bg-gray-100">
                  <Image
                    src={image.url}
                    alt={image.alt || product.title}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {product.title}
            </h1>
            {product.subtitle && (
              <p className="text-lg text-gray-600 mb-4">{product.subtitle}</p>
            )}
            <div className="text-2xl font-semibold text-green-600 mb-4">
              {getPriceRange()}
            </div>
          </div>

          <div className="prose max-w-none">
            <p className="text-gray-700 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Product Attributes */}
          {product.attributes && Object.keys(product.attributes).length > 0 && (
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Details</h3>
              <dl className="grid grid-cols-1 gap-3">
                {Object.entries(product.attributes).map(([key, value]) => (
                  <div key={key} className="flex">
                    <dt className="font-medium text-gray-900 capitalize w-32">
                      {key.replace(/([A-Z])/g, ' $1').trim()}:
                    </dt>
                    <dd className="text-gray-700">{String(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Options</h3>
              <div className="space-y-4">
                {product.variants.map((variant: any) => (
                  <div key={variant.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{variant.name}</h4>
                      <div className="text-right">
                        <div className="text-lg font-semibold text-green-600">
                          {formatPrice(variant.priceBDT)}
                        </div>
                        {variant.priceUSD && (
                          <div className="text-sm text-gray-500">
                            {formatPrice(variant.priceUSD, 'USD')}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className={`text-sm ${
                        variant.stockQty > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {variant.stockQty > 0 ? `${variant.stockQty} in stock` : 'Out of stock'}
                      </span>
                      
                      <AddToCartButton
                        variantId={variant.id}
                        stockQty={variant.stockQty}
                        className="max-w-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Default Add to Cart for single variant */}
          {product.variants.length === 1 && product.variants[0] && (
            <div className="border-t pt-6">
              <AddToCartButton
                variantId={product.variants[0].id}
                stockQty={product.variants[0].stockQty}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export async function generateStaticParams() {
  const products = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    select: { slug: true }
  })

  return products.map((product: any) => ({
    slug: product.slug
  }))
}
