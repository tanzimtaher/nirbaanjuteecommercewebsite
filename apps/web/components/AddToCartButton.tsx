'use client'

import { useState } from 'react'
import { useCart } from '@/lib/cart-context'

interface AddToCartButtonProps {
  variantId: string
  stockQty: number
  className?: string
}

export default function AddToCartButton({ 
  variantId, 
  stockQty, 
  className = '' 
}: AddToCartButtonProps) {
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const [message, setMessage] = useState('')
  const { addToCart } = useCart()

  const handleAddToCart = async () => {
    if (stockQty === 0) {
      setMessage('Out of stock')
      return
    }

    if (quantity > stockQty) {
      setMessage('Quantity exceeds available stock')
      return
    }

    try {
      setIsAdding(true)
      setMessage('')
      await addToCart(variantId, quantity)
      setMessage('Added to cart!')
      setQuantity(1)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed to add to cart')
    } finally {
      setIsAdding(false)
      // Clear message after 3 seconds
      setTimeout(() => setMessage(''), 3000)
    }
  }

  const isOutOfStock = stockQty === 0

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center space-x-4">
        <label htmlFor="quantity" className="text-sm font-medium text-gray-700">
          Quantity:
        </label>
        <div className="flex items-center border border-gray-300 rounded-md">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={quantity <= 1 || isOutOfStock}
            className="px-3 py-1 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            -
          </button>
          <input
            id="quantity"
            type="number"
            min="1"
            max={stockQty}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            disabled={isOutOfStock}
            className="w-16 px-2 py-1 text-center border-0 focus:ring-0 focus:outline-none disabled:bg-gray-100"
          />
          <button
            onClick={() => setQuantity(Math.min(stockQty, quantity + 1))}
            disabled={quantity >= stockQty || isOutOfStock}
            className="px-3 py-1 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            +
          </button>
        </div>
        <span className="text-sm text-gray-500">
          {stockQty} available
        </span>
      </div>

      <button
        onClick={handleAddToCart}
        disabled={isAdding || isOutOfStock}
        className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors ${
          isOutOfStock
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-green-600 text-white hover:bg-green-700 disabled:opacity-50'
        }`}
      >
        {isAdding ? 'Adding...' : isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
      </button>

      {message && (
        <p className={`text-sm text-center ${
          message.includes('Added') ? 'text-green-600' : 'text-red-600'
        }`}>
          {message}
        </p>
      )}
    </div>
  )
}
