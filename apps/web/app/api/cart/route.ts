import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { cookies } from 'next/headers'

// Get or create cart
export async function GET() {
  try {
    const cookieStore = await cookies()
    let cartId = cookieStore.get('cartId')?.value

    if (!cartId) {
      // Create new cart
      const cart = await prisma.cart.create({
        data: {
          currency: 'BDT'
        },
        include: {
          items: {
            include: {
              variant: {
                include: {
                  product: true
                }
              }
            }
          }
        }
      })
      
      // Set cookie
      await cookieStore.set('cartId', cart.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30 // 30 days
      })
      
      return NextResponse.json(cart)
    }

    // Get existing cart
    const cart = await prisma.cart.findUnique({
      where: { id: cartId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: true
              }
            }
          }
        }
      }
    })

    if (!cart) {
      // Cart not found, create new one
      const newCart = await prisma.cart.create({
        data: {
          currency: 'BDT'
        },
        include: {
          items: {
            include: {
              variant: {
                include: {
                  product: true
                }
              }
            }
          }
        }
      })
      
      await cookieStore.set('cartId', newCart.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30
      })
      
      return NextResponse.json(newCart)
    }

    return NextResponse.json(cart)
  } catch (error) {
    console.error('Error fetching cart:', error)
    return NextResponse.json(
      { error: 'Failed to fetch cart' },
      { status: 500 }
    )
  }
}

// Add item to cart
export async function POST(request: NextRequest) {
  try {
    const { variantId, quantity } = await request.json()
    
    if (!variantId || !quantity || quantity <= 0) {
      return NextResponse.json(
        { error: 'Invalid variant ID or quantity' },
        { status: 400 }
      )
    }

    const cookieStore = await cookies()
    let cartId = cookieStore.get('cartId')?.value

    // Get or create cart
    if (!cartId) {
      const cart = await prisma.cart.create({
        data: { currency: 'BDT' }
      })
      cartId = cart.id
      
      await cookieStore.set('cartId', cartId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30
      })
    }

    // Check if variant exists and has stock
    const variant = await prisma.variant.findUnique({
      where: { id: variantId },
      include: { product: true }
    })

    if (!variant) {
      return NextResponse.json(
        { error: 'Variant not found' },
        { status: 404 }
      )
    }

    if (variant.stockQty < quantity) {
      return NextResponse.json(
        { error: 'Insufficient stock' },
        { status: 400 }
      )
    }

    // Check if item already exists in cart
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId,
        variantId
      }
    })

    if (existingItem) {
      // Update quantity
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity }
      })
    } else {
      // Add new item
      await prisma.cartItem.create({
        data: {
          cartId,
          variantId,
          quantity
        }
      })
    }

    // Return updated cart
    const updatedCart = await prisma.cart.findUnique({
      where: { id: cartId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: true
              }
            }
          }
        }
      }
    })

    return NextResponse.json(updatedCart)
  } catch (error) {
    console.error('Error adding to cart:', error)
    return NextResponse.json(
      { error: 'Failed to add item to cart' },
      { status: 500 }
    )
  }
}
