'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'

interface Order {
  id: string
  orderNo: number
  status: string
  total: number
  currency: string
  subtotal: number
  shippingFee: number
  tax: number
  createdAt: string
  notes?: string
  items: Array<{
    id: string
    title: string
    variant: string
    quantity: number
    unitPrice: number
    imageUrl?: string
  }>
  billingAddr: {
    fullName: string
    phone: string
    line1: string
    line2?: string
    city: string
    region?: string
    postal?: string
    country: string
  }
  shippingAddr: {
    fullName: string
    phone: string
    line1: string
    line2?: string
    city: string
    region?: string
    postal?: string
    country: string
  }
  payment?: {
    id: string
    provider: string
    status: string
    amount: number
    providerRef?: string
    createdAt: string
  }
  shipping?: {
    id: string
    carrier: string
    status: string
    trackingUrl?: string
    labelUrl?: string
    carrierRef?: string
  }
}

const STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  PACKING: 'bg-purple-100 text-purple-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-gray-100 text-gray-800'
}

const PAYMENT_STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  AUTHORIZED: 'bg-blue-100 text-blue-800',
  SUCCESS: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-gray-100 text-gray-800'
}

const SHIPPING_STATUS_COLORS = {
  CREATED: 'bg-blue-100 text-blue-800',
  PICKED_IN_WAREHOUSE: 'bg-purple-100 text-purple-800',
  IN_TRANSIT: 'bg-indigo-100 text-indigo-800',
  OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-800',
  DELIVERED: 'bg-green-100 text-green-800',
  RETURNED: 'bg-red-100 text-red-800'
}

export default function OrderDetailPage() {
  const params = useParams()
  const orderId = params.id as string
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (orderId) {
      fetchOrder(orderId)
    }
  }, [orderId])

  const fetchOrder = async (id: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/orders/${id}`)
      if (!response.ok) {
        throw new Error('Failed to fetch order')
      }
      const orderData = await response.json()
      setOrder(orderData)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price: number) => {
    const amount = price / 100
    return `৳${amount.toLocaleString()}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      PENDING: 'Pending',
      CONFIRMED: 'Confirmed',
      PACKING: 'Packing',
      SHIPPED: 'Shipped',
      DELIVERED: 'Delivered',
      CANCELLED: 'Cancelled',
      REFUNDED: 'Refunded'
    }
    return statusMap[status] || status
  }

  const getPaymentStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      PENDING: 'Pending',
      AUTHORIZED: 'Authorized',
      SUCCESS: 'Success',
      FAILED: 'Failed',
      REFUNDED: 'Refunded'
    }
    return statusMap[status] || status
  }

  const getShippingStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      CREATED: 'Created',
      PICKED_IN_WAREHOUSE: 'Picked Up',
      IN_TRANSIT: 'In Transit',
      OUT_FOR_DELIVERY: 'Out for Delivery',
      DELIVERED: 'Delivered',
      RETURNED: 'Returned'
    }
    return statusMap[status] || status
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading order details...</p>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h1 className="text-2xl font-bold text-red-800 mb-2">Order Not Found</h1>
          <p className="text-red-600 mb-4">
            {error || 'We couldn\'t find this order. Please check the order ID and try again.'}
          </p>
          <Link
            href="/orders"
            className="bg-green-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-green-700 transition-colors"
          >
            Back to Orders
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-gray-900">Order #{order.orderNo}</h1>
            <Link
              href="/orders"
              className="text-green-600 hover:text-green-700 font-medium"
            >
              ← Back to Orders
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              STATUS_COLORS[order.status as keyof typeof STATUS_COLORS] || 'bg-gray-100 text-gray-800'
            }`}>
              {getStatusText(order.status)}
            </span>
            <span className="text-sm text-gray-500">
              Placed on {formatDate(order.createdAt)}
            </span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Items */}
          <div className="lg:col-span-2 space-y-6">
            {/* Items */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900">Order Items</h2>
              </div>
              <div className="divide-y">
                {order.items.map((item) => (
                  <div key={item.id} className="p-6 flex items-center space-x-4">
                    {item.imageUrl && (
                      <div className="w-20 h-20 bg-gray-100 rounded-lg flex-shrink-0">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{item.title}</h3>
                      <p className="text-sm text-gray-500">{item.variant}</p>
                      <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatPrice(item.unitPrice)} each
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Notes */}
            {order.notes && (
              <div className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b">
                  <h2 className="text-lg font-semibold text-gray-900">Order Notes</h2>
                </div>
                <div className="p-6">
                  <p className="text-gray-700">{order.notes}</p>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary & Details */}
          <div className="space-y-6">
            {/* Order Summary */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900">Order Summary</h2>
              </div>
              <div className="p-6 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">{formatPrice(order.shippingFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax (15%)</span>
                  <span className="font-medium">{formatPrice(order.tax)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t pt-3">
                  <span>Total</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Billing Address */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900">Billing Address</h2>
              </div>
              <div className="p-6">
                <div className="text-sm text-gray-700">
                  <div className="font-medium">{order.billingAddr.fullName}</div>
                  <div>{order.billingAddr.phone}</div>
                  <div>{order.billingAddr.line1}</div>
                  {order.billingAddr.line2 && <div>{order.billingAddr.line2}</div>}
                  <div>{order.billingAddr.city}</div>
                  {order.billingAddr.region && <div>{order.billingAddr.region}</div>}
                  <div>{order.billingAddr.country}</div>
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900">Shipping Address</h2>
              </div>
              <div className="p-6">
                <div className="text-sm text-gray-700">
                  <div className="font-medium">{order.shippingAddr.fullName}</div>
                  <div>{order.shippingAddr.phone}</div>
                  <div>{order.shippingAddr.line1}</div>
                  {order.shippingAddr.line2 && <div>{order.shippingAddr.line2}</div>}
                  <div>{order.shippingAddr.city}</div>
                  {order.shippingAddr.region && <div>{order.shippingAddr.region}</div>}
                  <div>{order.shippingAddr.country}</div>
                </div>
              </div>
            </div>

            {/* Payment Information */}
            {order.payment && (
              <div className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b">
                  <h2 className="text-lg font-semibold text-gray-900">Payment Information</h2>
                </div>
                <div className="p-6">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Method:</span>
                      <span className="font-medium">{order.payment.provider.toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        PAYMENT_STATUS_COLORS[order.payment.status as keyof typeof PAYMENT_STATUS_COLORS] || 'bg-gray-100 text-gray-800'
                      }`}>
                        {getPaymentStatusText(order.payment.status)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Amount:</span>
                      <span className="font-medium">{formatPrice(order.payment.amount)}</span>
                    </div>
                    {order.payment.providerRef && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Transaction ID:</span>
                        <span className="font-mono text-xs">{order.payment.providerRef}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Shipping Information */}
            {order.shipping && (
              <div className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b">
                  <h2 className="text-lg font-semibold text-gray-900">Shipping Information</h2>
                </div>
                <div className="p-6">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Carrier:</span>
                      <span className="font-medium">{order.shipping.carrier.toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        SHIPPING_STATUS_COLORS[order.shipping.status as keyof typeof SHIPPING_STATUS_COLORS] || 'bg-gray-100 text-gray-800'
                      }`}>
                        {getShippingStatusText(order.shipping.status)}
                      </span>
                    </div>
                    {order.shipping.carrierRef && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tracking Number:</span>
                        <span className="font-mono text-xs">{order.shipping.carrierRef}</span>
                      </div>
                    )}
                    {order.shipping.trackingUrl && (
                      <div className="pt-2">
                        <a
                          href={order.shipping.trackingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-green-600 hover:text-green-700 font-medium"
                        >
                          Track Package
                          <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
