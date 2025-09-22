'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function CheckoutFailedPage() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('order')

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Payment Failed</h1>
        <p className="text-lg text-gray-600 mb-8">
          We're sorry, but your payment could not be processed. This could be due to insufficient funds, 
          incorrect card details, or network issues.
        </p>

        {orderId && (
          <div className="bg-gray-50 rounded-lg p-4 mb-8">
            <p className="text-sm text-gray-600">
              Order ID: <span className="font-mono">{orderId}</span>
            </p>
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">What you can do:</h2>
          <ul className="text-left text-gray-600 space-y-2">
            <li>• Check your payment method details</li>
            <li>• Ensure you have sufficient funds</li>
            <li>• Try a different payment method</li>
            <li>• Contact your bank if the issue persists</li>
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

        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            Need help? Contact our support team at{' '}
            <a href="mailto:support@nirbaanjute.com" className="font-medium underline">
              support@nirbaanjute.com
            </a>
            {' '}or call us at +880-1234-567890
          </p>
        </div>
      </div>
    </div>
  )
}
