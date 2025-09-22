import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { stripe } from '@/lib/payments/stripe'
import Stripe from 'stripe'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')
    
    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
    }

    // Verify webhook signature
    const event = await stripe.constructWebhookEvent(body, signature)
    
    if (!stripe.verifyWebhookEvent(event)) {
      return NextResponse.json({ error: 'Invalid event' }, { status: 400 })
    }

    // Handle different event types
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session)
        break
      
      case 'payment_intent.succeeded':
        await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent)
        break
      
      case 'payment_intent.payment_failed':
        await handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent)
        break
      
      default:
        console.log(`Unhandled event type: ${event.type}`)
    }
    
    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Stripe webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const orderId = session.metadata?.orderId
  
  if (!orderId) {
    console.error('No order ID in session metadata')
    return
  }

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } })
    if (!order) {
      console.error('Order not found:', orderId)
      return
    }

    // Update payment record
    await tx.payment.upsert({
      where: { orderId: order.id },
      create: {
        orderId: order.id,
        provider: 'stripe',
        providerRef: session.payment_intent as string,
        status: 'SUCCESS',
        amount: order.total,
        payload: {
          sessionId: session.id,
          paymentIntentId: session.payment_intent,
          amountTotal: session.amount_total,
          currency: session.currency,
          paymentStatus: session.payment_status,
          createdAt: new Date().toISOString()
        }
      },
      update: {
        status: 'SUCCESS',
        providerRef: session.payment_intent as string,
        payload: {
          sessionId: session.id,
          paymentIntentId: session.payment_intent,
          amountTotal: session.amount_total,
          currency: session.currency,
          paymentStatus: session.payment_status,
          createdAt: new Date().toISOString()
        }
      }
    })

    // Update order status
    await tx.order.update({
      where: { id: order.id },
      data: { status: 'CONFIRMED' }
    })
  })
}

async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  const orderId = paymentIntent.metadata?.orderId
  
  if (!orderId) {
    console.error('No order ID in payment intent metadata')
    return
  }

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } })
    if (!order) {
      console.error('Order not found:', orderId)
      return
    }

    // Update payment record
    await tx.payment.upsert({
      where: { orderId: order.id },
      create: {
        orderId: order.id,
        provider: 'stripe',
        providerRef: paymentIntent.id,
        status: 'SUCCESS',
        amount: order.total,
        payload: {
          paymentIntentId: paymentIntent.id,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          status: paymentIntent.status,
          createdAt: new Date().toISOString()
        }
      },
      update: {
        status: 'SUCCESS',
        providerRef: paymentIntent.id,
        payload: {
          paymentIntentId: paymentIntent.id,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          status: paymentIntent.status,
          createdAt: new Date().toISOString()
        }
      }
    })

    // Update order status
    await tx.order.update({
      where: { id: order.id },
      data: { status: 'CONFIRMED' }
    })
  })
}

async function handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
  const orderId = paymentIntent.metadata?.orderId
  
  if (!orderId) {
    console.error('No order ID in payment intent metadata')
    return
  }

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } })
    if (!order) {
      console.error('Order not found:', orderId)
      return
    }

    // Update payment record
    await tx.payment.upsert({
      where: { orderId: order.id },
      create: {
        orderId: order.id,
        provider: 'stripe',
        providerRef: paymentIntent.id,
        status: 'FAILED',
        amount: order.total,
        payload: {
          paymentIntentId: paymentIntent.id,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          status: paymentIntent.status,
          lastPaymentError: paymentIntent.last_payment_error,
          createdAt: new Date().toISOString()
        }
      },
      update: {
        status: 'FAILED',
        providerRef: paymentIntent.id,
        payload: {
          paymentIntentId: paymentIntent.id,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          status: paymentIntent.status,
          lastPaymentError: paymentIntent.last_payment_error,
          createdAt: new Date().toISOString()
        }
      }
    })

    // Update order status
    await tx.order.update({
      where: { id: order.id },
      data: { status: 'CANCELLED' }
    })
  })
}
