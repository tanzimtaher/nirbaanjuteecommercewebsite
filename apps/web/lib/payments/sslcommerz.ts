interface SSLCommerzConfig {
  storeId: string
  storePassword: string
  sandbox: boolean
}

interface SSLCommerzSessionRequest {
  total_amount: number
  currency: string
  tran_id: string
  success_url: string
  fail_url: string
  cancel_url: string
  cus_name: string
  cus_email: string
  cus_phone: string
  cus_add1: string
  cus_city: string
  cus_country: string
  shipping_method: string
  product_name: string
  product_category: string
  product_profile: string
}

interface SSLCommerzSessionResponse {
  status: string
  failedreason?: string
  sessionkey?: string
  GatewayPageURL?: string
  storeBanner?: string
  storeLogo?: string
  redirect_url?: string
}

export class SSLCommerzPayment {
  private config: SSLCommerzConfig

  constructor() {
    this.config = {
      storeId: process.env.SSLZ_STORE_ID || 'test',
      storePassword: process.env.SSLZ_STORE_PASSWD || 'test',
      sandbox: process.env.NODE_ENV !== 'production'
    }
  }

  async createSession(order: any): Promise<SSLCommerzSessionResponse> {
    const sessionData: SSLCommerzSessionRequest = {
      total_amount: order.total / 100, // Convert from paisa to taka
      currency: order.currency,
      tran_id: order.id,
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/success?order=${order.id}`,
      fail_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/failed?order=${order.id}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/cancelled?order=${order.id}`,
      cus_name: order.shippingAddr?.fullName || '',
      cus_email: order.email,
      cus_phone: order.phone || '',
      cus_add1: order.shippingAddr?.line1 || '',
      cus_city: order.shippingAddr?.city || '',
      cus_country: order.shippingAddr?.country || 'Bangladesh',
      shipping_method: 'NO',
      product_name: order.items.map((item: any) => item.title).join(', '),
      product_category: 'Jute Products',
      product_profile: 'general'
    }

    const apiUrl = this.config.sandbox 
      ? 'https://sandbox.sslcommerz.com/gwprocess/v4/api.php'
      : 'https://securepay.sslcommerz.com/gwprocess/v4/api.php'

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(sessionData)
      })

      const result = await response.json()
      
      if (result.status === 'SUCCESS') {
        return {
          ...result,
          redirect_url: result.GatewayPageURL
        }
      } else {
        throw new Error(result.failedreason || 'Payment session creation failed')
      }
    } catch (error) {
      console.error('SSLCommerz session creation error:', error)
      throw new Error('Failed to create payment session')
    }
  }

  verifyResponse(data: any): boolean {
    // In production, you should verify the hash
    // For now, we'll do basic validation
    return data.status === 'VALID' && data.tran_id && data.amount
  }
}

export const sslCommerz = new SSLCommerzPayment()
