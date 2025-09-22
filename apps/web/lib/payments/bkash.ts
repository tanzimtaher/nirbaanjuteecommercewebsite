interface BkashConfig {
  appKey: string
  appSecret: string
  username: string
  password: string
  sandbox: boolean
}

interface BkashAccessTokenResponse {
  statusCode: string
  statusMessage: string
  access_token: string
  refresh_token: string
  scope: string
  expires_in: number
}

interface BkashPaymentRequest {
  mode: string
  payerReference: string
  callbackURL: string
  amount: number
  currency: string
  intent: string
  merchantInvoiceNumber: string
}

interface BkashPaymentResponse {
  statusCode: string
  statusMessage: string
  paymentID: string
  bkashURL: string
  callbackURL: string
  successCallbackURL: string
  failureCallbackURL: string
  cancelledCallbackURL: string
  amount: string
  currency: string
  intent: string
  merchantInvoiceNumber: string
}

export class BkashPayment {
  private config: BkashConfig
  private accessToken: string | null = null
  private tokenExpiry: number = 0

  constructor() {
    this.config = {
      appKey: process.env.BKASH_APP_KEY || '',
      appSecret: process.env.BKASH_APP_SECRET || '',
      username: process.env.BKASH_USERNAME || '',
      password: process.env.BKASH_PASSWORD || '',
      sandbox: process.env.NODE_ENV !== 'production'
    }
  }

  private async getAccessToken(): Promise<string> {
    // Check if we have a valid token
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken
    }

    const baseUrl = this.config.sandbox 
      ? 'https://tokenized.sandbox.bka.sh/v1.2.0-beta'
      : 'https://tokenized.pay.bka.sh/v1.2.0-beta'

    try {
      const response = await fetch(`${baseUrl}/tokenized/checkout/token/grant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-APP-Key': this.config.appKey
        },
        body: JSON.stringify({
          app_key: this.config.appKey,
          app_secret: this.config.appSecret
        })
      })

      const data: BkashAccessTokenResponse = await response.json()
      
      if (data.statusCode === '0000') {
        this.accessToken = data.access_token
        this.tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000 // 1 minute buffer
        return this.accessToken
      } else {
        throw new Error(data.statusMessage || 'Failed to get access token')
      }
    } catch (error) {
      console.error('bKash access token error:', error)
      throw new Error('Failed to get bKash access token')
    }
  }

  async createPayment(order: any): Promise<BkashPaymentResponse> {
    const token = await this.getAccessToken()
    const baseUrl = this.config.sandbox 
      ? 'https://tokenized.sandbox.bka.sh/v1.2.0-beta'
      : 'https://tokenized.pay.bka.sh/v1.2.0-beta'

    const paymentData: BkashPaymentRequest = {
      mode: '0011', // Checkout
      payerReference: order.email,
      callbackURL: `${process.env.NEXT_PUBLIC_BASE_URL}/api/webhooks/bkash`,
      amount: order.total / 100, // Convert from paisa to taka
      currency: 'BDT',
      intent: 'sale',
      merchantInvoiceNumber: order.id
    }

    try {
      const response = await fetch(`${baseUrl}/tokenized/checkout/payment/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-APP-Key': this.config.appKey
        },
        body: JSON.stringify(paymentData)
      })

      const data: BkashPaymentResponse = await response.json()
      
      if (data.statusCode === '0000') {
        return {
          ...data,
          redirect_url: data.bkashURL
        } as BkashPaymentResponse & { redirect_url: string }
      } else {
        throw new Error(data.statusMessage || 'Payment creation failed')
      }
    } catch (error) {
      console.error('bKash payment creation error:', error)
      throw new Error('Failed to create bKash payment')
    }
  }

  async executePayment(paymentID: string): Promise<any> {
    const token = await this.getAccessToken()
    const baseUrl = this.config.sandbox 
      ? 'https://tokenized.sandbox.bka.sh/v1.2.0-beta'
      : 'https://tokenized.pay.bka.sh/v1.2.0-beta'

    try {
      const response = await fetch(`${baseUrl}/tokenized/checkout/payment/execute/${paymentID}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-APP-Key': this.config.appKey
        }
      })

      return await response.json()
    } catch (error) {
      console.error('bKash payment execution error:', error)
      throw new Error('Failed to execute bKash payment')
    }
  }

  verifyResponse(data: any): boolean {
    return data.statusCode === '0000' && data.paymentID && data.amount
  }
}

export const bkash = new BkashPayment()
