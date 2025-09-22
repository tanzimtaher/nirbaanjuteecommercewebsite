'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useCart } from '@/lib/cart-context'

interface Product {
  id: string
  slug: string
  title: string
  description: string
  images: string // JSON string in SQLite
  variants: Array<{
    id: string
    priceBDT: number
    priceUSD: number | null
    stockQty: number
  }>
}

interface ProductGridProps {
  products?: Product[] // Optional prop for when products are passed from parent
}

export default function ProductGrid({ products: propProducts }: ProductGridProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [addingToCart, setAddingToCart] = useState<string | null>(null)
  const { addToCart } = useCart()

  useEffect(() => {
    // If products are passed as props, use them; otherwise fetch from API
    if (propProducts) {
      setProducts(propProducts)
      setLoading(false)
    } else {
      fetchProducts()
    }
  }, [propProducts])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/products')
      const data = await response.json()
      setProducts(data)
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price: number, currency: 'BDT' | 'USD' = 'BDT') => {
    const amount = price / 100
    return currency === 'BDT' ? `৳${amount}` : `$${amount}`
  }

  // Helper function to parse images JSON string
  const parseImages = (imagesString: string) => {
    try {
      return JSON.parse(imagesString)
    } catch {
      return []
    }
  }

  const handleQuickAdd = async (product: Product) => {
    if (product.variants.length !== 1) return
    
    const variant = product.variants[0]
    if (variant.stockQty === 0) return

    setAddingToCart(product.id)
    try {
      await addToCart(variant.id, 1)
    } catch (error) {
      console.error('Error adding to cart:', error)
    } finally {
      setAddingToCart(null)
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm animate-pulse">
            <div className="aspect-square bg-gray-200 rounded-t-lg"></div>
            <div className="p-4 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-6 bg-gray-200 rounded w-1/3"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Ensure products is an array
  const productsToRender = Array.isArray(products) ? products : []

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {productsToRender.map((product) => {
        // Parse images from JSON string
        const images = parseImages(product.images)
        const firstImage = images && images.length > 0 ? images[0] : null
        const hasSingleVariant = product.variants.length === 1
        const variant = hasSingleVariant ? product.variants[0] : null

        return (
          <div key={product.id} className="group">
            <Link
              href={`/product/${product.slug}`}
              className="group block bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200"
            >
              <div className="aspect-square relative overflow-hidden rounded-t-lg">
                {firstImage && firstImage.url ? (
                  <Image
                    src={firstImage.url}
                    alt={firstImage.alt || product.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-400">No Image</span>
                  </div>
                )}
              </div>
              
              <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-green-600 transition-colors">
                  {product.title}
                </h3>
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                  {product.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    {variant && (
                      <>
                        <span className="text-lg font-bold text-green-600">
                          {formatPrice(variant.priceBDT)}
                        </span>
                        {variant.priceUSD && (
                          <span className="text-sm text-gray-500">
                            {formatPrice(variant.priceUSD, 'USD')}
                          </span>
                        )}
                      </>
                    )}
                    {!hasSingleVariant && (
                      <span className="text-sm text-gray-500">
                        From {formatPrice(Math.min(...product.variants.map(v => v.priceBDT)))}
                      </span>
                    )}
                  </div>
                  
                  {hasSingleVariant && variant && (
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        handleQuickAdd(product)
                      }}
                      disabled={addingToCart === product.id || variant.stockQty === 0}
                      className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {addingToCart === product.id ? 'Adding...' : variant.stockQty === 0 ? 'Out of Stock' : 'Quick Add'}
                    </button>
                  )}
                </div>
              </div>
            </Link>
          </div>
        )
      })}
    </div>
  )
}
