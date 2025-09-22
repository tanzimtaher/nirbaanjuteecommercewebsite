import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { nagad } from '@/lib/payments/nagad'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Verify Nagad response
    const isValid = nagad.verifyResponse(body)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid response' }, { status: 400 })
    }
    
    const { paymentRefId, orderId, status, amount, currency } = body
    
    // Verify payment with Nagad
    const verifyResult = await nagad.verifyPayment(paymentRefId, orderId)
    
    if (verifyResult.status !== 'Success') {
      return NextResponse.json({ error: 'Payment verification failed' }, { status: 400 })
    }
    
    // Update order and payment status
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ 
        where: { id: orderId } 
      })
      
      if (!order) {
        throw new Error('Order not found')
      }
      
      // Update payment record
      await tx.payment.upsert({
        where: { orderId: order.id },
        create: {
          orderId: order.id,
          provider: 'nagad',
          providerRef: paymentRefId,
          status: verifyResult.status === 'Success' ? 'SUCCESS' : 'FAILED',
          amount: order.total,
          payload: {
            paymentRefId,
            orderId,
            status: verifyResult.status,
            amount: verifyResult.amount,
            currency: verifyResult.currency,
            transactionStatus: verifyResult.transactionStatus,
            createdAt: new Date().toISOString()
          }
        },
        update: {
          status: verifyResult.status === 'Success' ? 'SUCCESS' : 'FAILED',
          providerRef: paymentRefId,
          payload: {
            paymentRefId,
            orderId,
            status: verifyResult.status,
            amount: verifyResult.amount,
            currency: verifyResult.currency,
            transactionStatus: verifyResult.transactionStatus,
            createdAt: new Date().toISOString()
          }
        }
      })
      
      // Update order status
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: verifyResult.status === 'Success' ? 'CONFIRMED' : 'CANCELLED'
        }
      })
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Nagad webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}
