import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import Image from 'next/image'
import AddToCartButton from '@/components/AddToCartButton'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

async function getProduct(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      variants: true,
      categories: true,
      seo: true,
    },
  })

  return product
}

// Helper function to parse images JSON string
function parseImages(imagesString: string) {
  try {
    return JSON.parse(imagesString)
  } catch {
    return []
  }
}

export async function generateStaticParams() {
  const products = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    select: { slug: true }
  })

  return products.map((product) => ({
    slug: product.slug
  }))
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = await getProduct(slug)

  if (!product) {
    notFound()
  }

  // Parse images from JSON string
  const images = parseImages(product.images)
  const firstImage = images && images.length > 0 ? images[0] : null

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="flex mb-8" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1 md:space-x-3">
          <li className="inline-flex items-center">
            <a href="/" className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-green-600">
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"></path>
              </svg>
              Home
            </a>
          </li>
          <li>
            <div className="flex items-center">
              <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path>
              </svg>
              <a href="/shop" className="ml-1 text-sm font-medium text-gray-700 hover:text-green-600 md:ml-2">Shop</a>
            </div>
          </li>
          <li aria-current="page">
            <div className="flex items-center">
              <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path>
              </svg>
              <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">{product.title}</span>
            </div>
          </li>
        </ol>
      </nav>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="aspect-square relative overflow-hidden rounded-lg bg-gray-100">
            {firstImage && firstImage.url ? (
              <Image
                src={firstImage.url}
                alt={firstImage.alt || product.title}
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
          {images && images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {images.slice(1, 5).map((image: any, index: number) => (
                <div key={index} className="aspect-square relative overflow-hidden rounded-md bg-gray-100">
                  <Image
                    src={image.url}
                    alt={image.alt || product.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.title}</h1>
            {product.subtitle && (
              <p className="text-lg text-gray-600 mb-4">{product.subtitle}</p>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-gray-700 leading-relaxed">{product.description}</p>
            </div>

            {/* Product Variants */}
            {product.variants.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Available Options</h3>
                <div className="space-y-3">
                  {product.variants.map((variant) => (
                    <div key={variant.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{variant.name}</h4>
                          <p className="text-sm text-gray-600 mt-1">
                            Stock: {variant.stockQty} units
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-green-600">
                            ৳{variant.priceBDT / 100}
                          </p>
                          {variant.priceUSD && (
                            <p className="text-sm text-gray-500">
                              ${variant.priceUSD / 100}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="mt-3">
                        <AddToCartButton
                          variantId={variant.id}
                          stockQty={variant.stockQty}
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
    </div>
  )
}
