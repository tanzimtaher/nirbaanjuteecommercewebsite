interface NagadConfig {
  merchantId: string
  merchantPrivateKey: string
  nagadPublicKey: string
  sandbox: boolean
}

interface NagadPaymentRequest {
  merchantId: string
  orderId: string
  amount: number
  currency: string
  challenge: string
  orderDateTime: string
  callbackURL: string
}

interface NagadPaymentResponse {
  status: string
  message: string
  paymentRefId: string
  challenge: string
  orderId: string
  amount: number
  currency: string
  base64: string
  gatewayUrl: string
}

export class NagadPayment {
  private config: NagadConfig

  constructor() {
    this.config = {
      merchantId: process.env.NAGAD_MERCHANT_ID || '',
      merchantPrivateKey: process.env.NAGAD_MERCHANT_PRIVATE_KEY || '',
      nagadPublicKey: process.env.NAGAD_PUBLIC_KEY || '',
      sandbox: process.env.NODE_ENV !== 'production'
    }
  }

  private generateChallenge(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
  }

  private generateOrderDateTime(): string {
    return new Date().toISOString().replace('T', ' ').substring(0, 19)
  }

  async createPayment(order: any): Promise<NagadPaymentResponse> {
    const baseUrl = this.config.sandbox 
      ? 'https://api-sandbox.nagad.com'
      : 'https://api.mynagad.com'

    const challenge = this.generateChallenge()
    const orderDateTime = this.generateOrderDateTime()

    const paymentData: NagadPaymentRequest = {
      merchantId: this.config.merchantId,
      orderId: order.id,
      amount: order.total / 100, // Convert from paisa to taka
      currency: 'BDT',
      challenge,
      orderDateTime,
      callbackURL: `${process.env.NEXT_PUBLIC_BASE_URL}/api/webhooks/nagad`
    }

    try {
      const response = await fetch(`${baseUrl}/api/dfs/check-out/initialize/${this.config.merchantId}/${order.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-KM-Api-Version': 'v-0.2.0',
          'X-KM-Client-Type': 'PC_WEB'
        },
        body: JSON.stringify(paymentData)
      })

      const data: NagadPaymentResponse = await response.json()
      
      if (data.status === 'Success') {
        return {
          ...data,
          redirect_url: data.gatewayUrl
        } as NagadPaymentResponse & { redirect_url: string }
      } else {
        throw new Error(data.message || 'Payment creation failed')
      }
    } catch (error) {
      console.error('Nagad payment creation error:', error)
      throw new Error('Failed to create Nagad payment')
    }
  }

  async verifyPayment(paymentRefId: string, orderId: string): Promise<any> {
    const baseUrl = this.config.sandbox 
      ? 'https://api-sandbox.nagad.com'
      : 'https://api.mynagad.com'

    try {
      const response = await fetch(`${baseUrl}/api/dfs/verify/payment/${this.config.merchantId}/${paymentRefId}/${orderId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-KM-Api-Version': 'v-0.2.0',
          'X-KM-Client-Type': 'PC_WEB'
        }
      })

      return await response.json()
    } catch (error) {
      console.error('Nagad payment verification error:', error)
      throw new Error('Failed to verify Nagad payment')
    }
  }

  verifyResponse(data: any): boolean {
    return data.status === 'Success' && data.paymentRefId && data.amount
  }
}

export const nagad = new NagadPayment()
