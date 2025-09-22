import Stripe from 'stripe'

interface StripeConfig {
  secretKey: string
  publishableKey: string
  webhookSecret: string
}

export class StripePayment {
  private stripe: Stripe
  private config: StripeConfig

  constructor() {
    this.config = {
      secretKey: process.env.STRIPE_SECRET_KEY || '',
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || ''
    }

    this.stripe = new Stripe(this.config.secretKey, {
      apiVersion: '2024-12-18.acacia'
    })
  }

  async createCheckoutSession(order: any): Promise<Stripe.Checkout.Session> {
    try {
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: order.items.map((item: any) => ({
          price_data: {
            currency: order.currency.toLowerCase(),
            product_data: {
              name: item.title,
              description: item.variant,
              images: item.imageUrl ? [item.imageUrl] : []
            },
            unit_amount: item.unitPrice
          },
          quantity: item.quantity
        })),
        mode: 'payment',
        success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/success?order=${order.id}`,
        cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/cancelled?order=${order.id}`,
        metadata: {
          orderId: order.id,
          orderNo: order.orderNo.toString()
        },
        customer_email: order.email,
        shipping_address_collection: {
          allowed_countries: ['BD', 'US', 'GB', 'CA', 'AU']
        },
        billing_address_collection: 'required'
      })

      return session
    } catch (error) {
      console.error('Stripe checkout session creation error:', error)
      throw new Error('Failed to create Stripe checkout session')
    }
  }

  async createPaymentIntent(order: any): Promise<Stripe.PaymentIntent> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: order.total,
        currency: order.currency.toLowerCase(),
        metadata: {
          orderId: order.id,
          orderNo: order.orderNo.toString()
        },
        automatic_payment_methods: {
          enabled: true
        }
      })

      return paymentIntent
    } catch (error) {
      console.error('Stripe payment intent creation error:', error)
      throw new Error('Failed to create Stripe payment intent')
    }
  }

  async constructWebhookEvent(payload: string, signature: string): Promise<Stripe.Event> {
    try {
      return this.stripe.webhooks.constructEvent(
        payload,
        signature,
        this.config.webhookSecret
      )
    } catch (error) {
      console.error('Stripe webhook signature verification failed:', error)
      throw new Error('Invalid webhook signature')
    }
  }

  verifyWebhookEvent(event: Stripe.Event): boolean {
    return event.type && event.data && event.created
  }
}

export const stripe = new StripePayment()
