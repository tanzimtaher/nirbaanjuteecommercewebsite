import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { sslCommerz } from '@/lib/payments/sslcommerz'
import { bkash } from '@/lib/payments/bkash'
import { stripe } from '@/lib/payments/stripe'
import { nagad } from '@/lib/payments/nagad'

export async function POST(request: NextRequest) {
  try {
    const { cartId, paymentProvider, currency } = await request.json()

    if (!cartId || !paymentProvider || !currency) {
      return NextResponse.json(
        { error: 'Missing required fields: cartId, paymentProvider, currency' },
        { status: 400 }
      )
    }

    // 1) Load cart + compute totals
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
      return NextResponse.json(
        { error: 'Cart not found' },
        { status: 404 }
      )
    }

    if (cart.items.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      )
    }

    // 2) Calculate totals
    const subtotal = cart.items.reduce(
      (sum, item) => sum + (item.quantity * item.variant.priceBDT),
      0
    )
    
    const shippingFee = 15000 // 150 BDT in paisa - simplified for now
    const tax = Math.round(subtotal * 0.15) // 15% VAT
    const total = subtotal + shippingFee + tax

    // 3) Create order
    const order = await prisma.order.create({
      data: {
        orderNo: await generateOrderNumber(),
        email: 'temp@example.com', // Will be updated with actual email from checkout form
        phone: 'temp',
        currency,
        subtotal,
        shippingFee,
        tax,
        total,
        status: 'PENDING',
        items: {
          create: cart.items.map(item => ({
            productId: item.variant.productId,
            variantId: item.variantId,
            title: item.variant.product.title,
            variant: item.variant.name,
            unitPrice: item.variant.priceBDT,
            quantity: item.quantity,
            imageUrl: item.variant.product.images ? 
              (item.variant.product.images as any)[0]?.url : null
          }))
        }
      }
    })

    // 4) Create payment record
    const payment = await prisma.payment.create({
      data: {
        orderId: order.id,
        provider: paymentProvider,
        status: 'PENDING',
        amount: total,
        payload: {
          method: paymentProvider,
          createdAt: new Date().toISOString()
        }
      }
    })

    // 5) Initiate payment based on provider
    let paymentSession = null

    try {
      switch (paymentProvider) {
        case 'sslcommerz':
          paymentSession = await sslCommerz.createSession(order)
          break
        
        case 'bkash':
          paymentSession = await bkash.createPayment(order)
          break
        
        case 'stripe':
          const stripeSession = await stripe.createCheckoutSession(order)
          paymentSession = {
            redirect_url: stripeSession.url,
            order_id: order.id
          }
          break
        
        case 'nagad':
          paymentSession = await nagad.createPayment(order)
          break
        
        case 'cod':
          // Update order status for COD
          await prisma.order.update({
            where: { id: order.id },
            data: { status: 'CONFIRMED' }
          })
          
          await prisma.payment.update({
            where: { id: payment.id },
            data: { status: 'SUCCESS' }
          })

          paymentSession = {
            redirect_url: `/checkout/success?order=${order.id}`,
            order_id: order.id
          }
          break
        
        default:
          throw new Error(`Unsupported payment provider: ${paymentProvider}`)
      }
    } catch (error) {
      console.error(`${paymentProvider} session creation failed:`, error)
      return NextResponse.json(
        { error: `Payment session creation failed: ${error.message}` },
        { status: 500 }
      )
    }

    // 6) Clear cart
    await prisma.cart.delete({ where: { id: cartId } })

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNo: order.orderNo,
      total,
      currency,
      paymentSession
    })

  } catch (error) {
    console.error('Checkout session error:', error)
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}

async function generateOrderNumber(): Promise<number> {
  // Get the highest order number and increment by 1
  const lastOrder = await prisma.order.findFirst({
    orderBy: { orderNo: 'desc' },
    select: { orderNo: true }
  })
  
  return (lastOrder?.orderNo || 0) + 1
}
