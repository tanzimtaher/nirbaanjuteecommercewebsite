interface CarrierConfig {
  name: string
  apiUrl: string
  credentials: Record<string, string>
}

interface ShipmentRequest {
  orderId: string
  recipientName: string
  recipientPhone: string
  recipientAddress: string
  recipientCity: string
  recipientArea?: string
  productType: string
  productWeight: number
  productPrice: number
  paymentMethod: string
  specialInstruction?: string
}

interface ShipmentResponse {
  success: boolean
  trackingNumber: string
  trackingUrl: string
  labelUrl?: string
  estimatedDelivery: Date
  carrierRef?: string
}

export class ShippingManager {
  private carriers: Map<string, CarrierConfig> = new Map()
  
  constructor() {
    // Initialize carrier configurations
    this.carriers.set('paperfly', {
      name: 'Paperfly',
      apiUrl: process.env.PAPERFLY_API_URL || 'https://api.paperfly.com.bd',
      credentials: {
        apiKey: process.env.PAPERFLY_API_KEY || '',
        secretKey: process.env.PAPERFLY_SECRET_KEY || ''
      }
    })
    
    this.carriers.set('steadfast', {
      name: 'Steadfast',
      apiUrl: process.env.STEADFAST_API_URL || 'https://api.steadfast.com.bd',
      credentials: {
        apiKey: process.env.STEADFAST_API_KEY || '',
        secretKey: process.env.STEADFAST_SECRET_KEY || ''
      }
    })
    
    this.carriers.set('pathao', {
      name: 'Pathao',
      apiUrl: process.env.PATHAO_API_URL || 'https://api.pathao.com',
      credentials: {
        apiKey: process.env.PATHAO_API_KEY || '',
        secretKey: process.env.PATHAO_SECRET_KEY || ''
      }
    })
    
    this.carriers.set('dhl', {
      name: 'DHL',
      apiUrl: process.env.DHL_API_URL || 'https://api.dhl.com',
      credentials: {
        apiKey: process.env.DHL_API_KEY || '',
        secretKey: process.env.DHL_SECRET_KEY || ''
      }
    })
  }
  
  async createShipment(order: any, carrier: string): Promise<ShipmentResponse> {
    const config = this.carriers.get(carrier)
    if (!config) throw new Error(`Unsupported carrier: ${carrier}`)
    
    switch (carrier) {
      case 'paperfly':
        return this.createPaperflyShipment(order, config)
      case 'steadfast':
        return this.createSteadfastShipment(order, config)
      case 'pathao':
        return this.createPathaoShipment(order, config)
      case 'dhl':
        return this.createDHLShipment(order, config)
      default:
        throw new Error(`Carrier not implemented: ${carrier}`)
    }
  }
  
  private async createPaperflyShipment(order: any, config: CarrierConfig): Promise<ShipmentResponse> {
    const shipmentData = {
      merchant_order_id: order.id,
      recipient_name: order.shippingAddr?.fullName,
      recipient_phone: order.shippingAddr?.phone,
      recipient_address: `${order.shippingAddr?.line1}, ${order.shippingAddr?.city}`,
      recipient_city: order.shippingAddr?.city,
      recipient_area: order.shippingAddr?.region,
      product_type: 'Parcel',
      product_weight: this.calculateTotalWeight(order.items),
      product_price: order.total / 100,
      payment_method: 'Prepaid',
      special_instruction: order.notes || ''
    }
    
    try {
      const response = await fetch(`${config.apiUrl}/api/v1/shipment/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.credentials.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(shipmentData)
      })
      
      const result = await response.json()
      
      if (result.success) {
        return {
          success: true,
          trackingNumber: result.tracking_number,
          trackingUrl: result.tracking_url,
          labelUrl: result.label_url,
          estimatedDelivery: new Date(result.estimated_delivery),
          carrierRef: result.carrier_ref
        }
      } else {
        throw new Error(result.message || 'Paperfly shipment creation failed')
      }
    } catch (error) {
      console.error('Paperfly shipment error:', error)
      throw new Error('Failed to create Paperfly shipment')
    }
  }
  
  private async createSteadfastShipment(order: any, config: CarrierConfig): Promise<ShipmentResponse> {
    const shipmentData = {
      order_id: order.id,
      customer_name: order.shippingAddr?.fullName,
      customer_phone: order.shippingAddr?.phone,
      customer_address: `${order.shippingAddr?.line1}, ${order.shippingAddr?.city}`,
      customer_city: order.shippingAddr?.city,
      customer_area: order.shippingAddr?.region,
      product_type: 'Parcel',
      product_weight: this.calculateTotalWeight(order.items),
      product_price: order.total / 100,
      payment_method: 'Prepaid',
      special_instruction: order.notes || ''
    }
    
    try {
      const response = await fetch(`${config.apiUrl}/api/v1/shipment/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.credentials.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(shipmentData)
      })
      
      const result = await response.json()
      
      if (result.success) {
        return {
          success: true,
          trackingNumber: result.tracking_number,
          trackingUrl: result.tracking_url,
          labelUrl: result.label_url,
          estimatedDelivery: new Date(result.estimated_delivery),
          carrierRef: result.carrier_ref
        }
      } else {
        throw new Error(result.message || 'Steadfast shipment creation failed')
      }
    } catch (error) {
      console.error('Steadfast shipment error:', error)
      throw new Error('Failed to create Steadfast shipment')
    }
  }
  
  private async createPathaoShipment(order: any, config: CarrierConfig): Promise<ShipmentResponse> {
    const shipmentData = {
      order_id: order.id,
      customer_name: order.shippingAddr?.fullName,
      customer_phone: order.shippingAddr?.phone,
      customer_address: `${order.shippingAddr?.line1}, ${order.shippingAddr?.city}`,
      customer_city: order.shippingAddr?.city,
      customer_area: order.shippingAddr?.region,
      product_type: 'Parcel',
      product_weight: this.calculateTotalWeight(order.items),
      product_price: order.total / 100,
      payment_method: 'Prepaid',
      special_instruction: order.notes || ''
    }
    
    try {
      const response = await fetch(`${config.apiUrl}/api/v1/shipment/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.credentials.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(shipmentData)
      })
      
      const result = await response.json()
      
      if (result.success) {
        return {
          success: true,
          trackingNumber: result.tracking_number,
          trackingUrl: result.tracking_url,
          labelUrl: result.label_url,
          estimatedDelivery: new Date(result.estimated_delivery),
          carrierRef: result.carrier_ref
        }
      } else {
        throw new Error(result.message || 'Pathao shipment creation failed')
      }
    } catch (error) {
      console.error('Pathao shipment error:', error)
      throw new Error('Failed to create Pathao shipment')
    }
  }
  
  private async createDHLShipment(order: any, config: CarrierConfig): Promise<ShipmentResponse> {
    const shipmentData = {
      order_id: order.id,
      customer_name: order.shippingAddr?.fullName,
      customer_phone: order.shippingAddr?.phone,
      customer_address: `${order.shippingAddr?.line1}, ${order.shippingAddr?.city}`,
      customer_city: order.shippingAddr?.city,
      customer_area: order.shippingAddr?.region,
      product_type: 'Parcel',
      product_weight: this.calculateTotalWeight(order.items),
      product_price: order.total / 100,
      payment_method: 'Prepaid',
      special_instruction: order.notes || ''
    }
    
    try {
      const response = await fetch(`${config.apiUrl}/api/v1/shipment/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.credentials.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(shipmentData)
      })
      
      const result = await response.json()
      
      if (result.success) {
        return {
          success: true,
          trackingNumber: result.tracking_number,
          trackingUrl: result.tracking_url,
          labelUrl: result.label_url,
          estimatedDelivery: new Date(result.estimated_delivery),
          carrierRef: result.carrier_ref
        }
      } else {
        throw new Error(result.message || 'DHL shipment creation failed')
      }
    } catch (error) {
      console.error('DHL shipment error:', error)
      throw new Error('Failed to create DHL shipment')
    }
  }
  
  private calculateTotalWeight(items: any[]): number {
    // Default weight calculation - can be enhanced with actual product weights
    return items.length * 0.5 // 500g per item
  }
}

export const shippingManager = new ShippingManager()
