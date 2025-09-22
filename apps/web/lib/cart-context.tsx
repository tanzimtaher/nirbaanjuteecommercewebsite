'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

interface CartItem {
  id: string
  quantity: number
  variant: {
    id: string
    name: string
    priceBDT: number
    priceUSD: number | null
    stockQty: number
    product: {
      id: string
      title: string
      images: Array<{ url: string; alt: string }>
    }
  }
}

interface Cart {
  id: string
  items: CartItem[]
  currency: string
}

interface CartContextType {
  cart: Cart | null
  loading: boolean
  addToCart: (variantId: string, quantity: number) => Promise<void>
  updateCartItem: (itemId: string, quantity: number) => Promise<void>
  removeFromCart: (itemId: string) => Promise<void>
  clearCart: () => void
  getCartTotal: () => number
  getCartItemCount: () => number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null)
  const [loading, setLoading] = useState(true)

  // Fetch cart on mount
  useEffect(() => {
    fetchCart()
  }, [])

  const fetchCart = async () => {
    try {
      const response = await fetch('/api/cart')
      if (response.ok) {
        const cartData = await response.json()
        setCart(cartData)
      }
    } catch (error) {
      console.error('Error fetching cart:', error)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = async (variantId: string, quantity: number) => {
    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ variantId, quantity }),
      })

      if (response.ok) {
        const updatedCart = await response.json()
        setCart(updatedCart)
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Failed to add to cart')
      }
    } catch (error) {
      console.error('Error adding to cart:', error)
      throw error
    }
  }

  const updateCartItem = async (itemId: string, quantity: number) => {
    try {
      const response = await fetch('/api/cart/items', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ itemId, quantity }),
      })

      if (response.ok) {
        const updatedCart = await response.json()
        setCart(updatedCart)
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update cart item')
      }
    } catch (error) {
      console.error('Error updating cart item:', error)
      throw error
    }
  }

  const removeFromCart = async (itemId: string) => {
    try {
      const response = await fetch(`/api/cart/items?itemId=${itemId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        const updatedCart = await response.json()
        setCart(updatedCart)
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Failed to remove from cart')
      }
    } catch (error) {
      console.error('Error removing from cart:', error)
      throw error
    }
  }

  const clearCart = () => {
    setCart(null)
  }

  const getCartTotal = () => {
    if (!cart) return 0
    return cart.items.reduce((total, item) => {
      return total + (item.variant.priceBDT * item.quantity)
    }, 0)
  }

  const getCartItemCount = () => {
    if (!cart) return 0
    return cart.items.reduce((count, item) => count + item.quantity, 0)
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        getCartTotal,
        getCartItemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
