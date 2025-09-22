import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { bkash } from '@/lib/payments/bkash'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Verify bKash response
    const isValid = bkash.verifyResponse(body)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid response' }, { status: 400 })
    }
    
    const { paymentID, status, amount, currency, merchantInvoiceNumber } = body
    
    // Execute payment to get final status
    const executeResult = await bkash.executePayment(paymentID)
    
    if (executeResult.statusCode !== '0000') {
      return NextResponse.json({ error: 'Payment execution failed' }, { status: 400 })
    }
    
    // Update order and payment status
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ 
        where: { id: merchantInvoiceNumber } 
      })
      
      if (!order) {
        throw new Error('Order not found')
      }
      
      // Update payment record
      await tx.payment.upsert({
        where: { orderId: order.id },
        create: {
          orderId: order.id,
          provider: 'bkash',
          providerRef: paymentID,
          status: executeResult.statusCode === '0000' ? 'SUCCESS' : 'FAILED',
          amount: order.total,
          payload: {
            paymentID,
            status: executeResult.statusCode,
            amount: executeResult.amount,
            currency: executeResult.currency,
            transactionStatus: executeResult.transactionStatus,
            createdAt: new Date().toISOString()
          }
        },
        update: {
          status: executeResult.statusCode === '0000' ? 'SUCCESS' : 'FAILED',
          providerRef: paymentID,
          payload: {
            paymentID,
            status: executeResult.statusCode,
            amount: executeResult.amount,
            currency: executeResult.currency,
            transactionStatus: executeResult.transactionStatus,
            createdAt: new Date().toISOString()
          }
        }
      })
      
      // Update order status
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: executeResult.statusCode === '0000' ? 'CONFIRMED' : 'CANCELLED'
        }
      })
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('bKash webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}
