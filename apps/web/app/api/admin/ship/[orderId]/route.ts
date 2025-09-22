import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { shippingManager } from '@/lib/shipping/carriers'

export async function POST(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    const { carrier, serviceType } = await request.json()
    
    const order = await prisma.order.findUnique({
      where: { id: params.orderId },
      include: { 
        items: true, 
        shippingAddr: true, 
        payment: true 
      }
    })
    
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }
    
    if (order.status !== 'CONFIRMED') {
      return NextResponse.json({ 
        error: 'Order must be confirmed before shipping' 
      }, { status: 400 })
    }
    
    try {
      const shipment = await shippingManager.createShipment(order, carrier)
      
      // Update order with shipping information
      await prisma.shipping.upsert({
        where: { orderId: order.id },
        create: {
          orderId: order.id,
          carrier,
          carrierRef: shipment.trackingNumber,
          status: 'CREATED',
          trackingUrl: shipment.trackingUrl,
          labelUrl: shipment.labelUrl,
          payload: {
            trackingNumber: shipment.trackingNumber,
            carrierRef: shipment.carrierRef,
            estimatedDelivery: shipment.estimatedDelivery,
            serviceType,
            createdAt: new Date().toISOString()
          }
        },
        update: {
          carrier,
          carrierRef: shipment.trackingNumber,
          status: 'CREATED',
          trackingUrl: shipment.trackingUrl,
          labelUrl: shipment.labelUrl,
          payload: {
            trackingNumber: shipment.trackingNumber,
            carrierRef: shipment.carrierRef,
            estimatedDelivery: shipment.estimatedDelivery,
            serviceType,
            createdAt: new Date().toISOString()
          }
        }
      })
      
      // Update order status to PACKING
      await prisma.order.update({
        where: { id: order.id },
        data: { status: 'PACKING' }
      })
      
      return NextResponse.json({ success: true, shipment })
    } catch (error) {
      console.error('Shipping creation failed:', error)
      return NextResponse.json({ 
        error: 'Failed to create shipment: ' + (error as Error).message 
      }, { status: 500 })
    }
  } catch (error) {
    console.error('Shipping API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
