import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { sslCommerz } from '@/lib/payments/sslcommerz'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Verify SSLCommerz response
    const isValid = sslCommerz.verifyResponse(body)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid response' }, { status: 400 })
    }
    
    const { tran_id, status, val_id, amount } = body
    
    // Update order and payment status
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: tran_id } })
      if (!order) {
        throw new Error('Order not found')
      }
      
      // Update payment record
      await tx.payment.upsert({
        where: { orderId: order.id },
        create: {
          orderId: order.id,
          provider: 'sslcommerz',
          providerRef: val_id,
          status: status === 'VALID' ? 'SUCCESS' : 'FAILED',
          amount: order.total,
          payload: JSON.stringify(body)
        },
        update: {
          status: status === 'VALID' ? 'SUCCESS' : 'FAILED',
          providerRef: val_id,
          payload: JSON.stringify(body)
        }
      })
      
      // Update order status
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: status === 'VALID' ? 'CONFIRMED' : 'CANCELLED'
        }
      })
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('SSLCommerz webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}
