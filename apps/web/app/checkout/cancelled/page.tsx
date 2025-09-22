'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function CheckoutCancelledPage() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('order')

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto text-center">
        <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Payment Cancelled</h1>
        <p className="text-lg text-gray-600 mb-8">
          Your payment has been cancelled. No charges have been made to your account.
        </p>

        {orderId && (
          <div className="bg-gray-50 rounded-lg p-4 mb-8">
            <p className="text-sm text-gray-600">
              Order ID: <span className="font-mono">{orderId}</span>
            </p>
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">What happened?</h2>
          <ul className="text-left text-gray-600 space-y-2">
            <li>• You cancelled the payment process</li>
            <li>• The payment gateway timed out</li>
            <li>• You closed the payment window</li>
            <li>• No charges were made to your account</li>
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
          <Link
            href="/checkout"
            className="bg-green-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-green-700 transition-colors"
          >
            Try Again
          </Link>
          <Link
            href="/cart"
            className="bg-gray-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-gray-700 transition-colors"
          >
            Back to Cart
          </Link>
          <Link
            href="/shop"
            className="bg-blue-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-blue-700 transition-colors"
          >
            Continue Shopping
          </Link>
        </div>

        <div className="mt-8 p-4 bg-green-50 rounded-lg">
          <p className="text-sm text-green-800">
            Your items are still in your cart. You can complete your purchase anytime.
          </p>
        </div>
      </div>
    </div>
  )
}
