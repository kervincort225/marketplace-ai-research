import { injectable } from 'tsyringe'
import type { IMarketplaceAdapter } from '@/core/domain/interfaces'
import type { AuthToken, Product, Order, Category } from '@/core/domain/types'

@injectable()
export class ShopifyMarketplaceAdapter implements IMarketplaceAdapter {
  private readonly baseUrl: string
  private readonly accessToken: string
  private readonly apiVersion: string

  constructor() {
    this.baseUrl = `https://${process.env.SHOPIFY_STORE_DOMAIN}/admin/api`
    this.accessToken = process.env.SHOPIFY_ACCESS_TOKEN || ''
    this.apiVersion = process.env.SHOPIFY_API_VERSION || '2024-10'
  }

  // ==================== AUTHENTICATION ====================
  generateAuthUrl(state?: string): string {
    // Shopify usa Custom Apps con access token directo
    // No necesita OAuth para development stores
    throw new Error('Shopify Custom Apps use direct access tokens')
  }

  async exchangeCodeForToken(code: string): Promise<AuthToken> {
    // No aplica para Custom Apps
    throw new Error('Shopify Custom Apps use direct access tokens')
  }

  async refreshToken(refreshToken: string): Promise<AuthToken> {
    // Access tokens de Shopify no expiran
    throw new Error('Shopify access tokens do not expire')
  }

  async getUserInfo(accessToken: string): Promise<any> {
    const response = await this.shopifyRequest('/shop.json', 'GET', accessToken)
    return response.shop
  }

  // ==================== PRODUCTS ====================
  async createProduct(product: Product, accessToken: string): Promise<string> {
    console.log('🛍️ Shopify - Creando producto:', product.title)

    const shopifyProduct = this.mapToShopifyFormat(product)

    const response = await this.shopifyRequest(
      '/products.json',
      'POST',
      accessToken,
      { product: shopifyProduct }
    )

    console.log('✅ Shopify - Producto creado:', response.product.id)
    return response.product.id.toString()
  }

  async updateProduct(
    productId: string,
    product: Partial<Product>,
    accessToken: string
  ): Promise<void> {
    console.log('🛍️ Shopify - Actualizando producto:', productId)

    const shopifyProduct = this.mapToShopifyFormat(product as Product)

    await this.shopifyRequest(
      `/products/${productId}.json`,
      'PUT',
      accessToken,
      { product: shopifyProduct }
    )

    console.log('✅ Shopify - Producto actualizado')
  }

  async deleteProduct(productId: string, accessToken: string): Promise<void> {
    console.log('🛍️ Shopify - Eliminando producto:', productId)

    await this.shopifyRequest(
      `/products/${productId}.json`,
      'DELETE',
      accessToken
    )

    console.log('✅ Shopify - Producto eliminado')
  }

  async getProduct(productId: string, accessToken?: string): Promise<Product | null> {
    try {
      const response = await this.shopifyRequest(
        `/products/${productId}.json`,
        'GET',
        accessToken || this.accessToken
      )

      return this.mapFromShopifyFormat(response.product)
    } catch (error) {
      console.error('❌ Error obteniendo producto de Shopify:', error)
      return null
    }
  }

  async getUserProducts(userId: number, accessToken: string): Promise<Product[]> {
    console.log('🛍️ Shopify - Obteniendo productos')

    const response = await this.shopifyRequest(
      '/products.json?limit=250',
      'GET',
      accessToken
    )

    const products = response.products.map((p: any) => this.mapFromShopifyFormat(p))
    console.log(`✅ Shopify - ${products.length} productos obtenidos`)

    return products
  }

  async updateStock(
    productId: string,
    quantity: number,
    accessToken: string
  ): Promise<void> {
    console.log('🛍️ Shopify - Actualizando stock:', productId, 'a', quantity)

    // En Shopify, primero necesitamos obtener el inventory_item_id
    const product = await this.getProduct(productId, accessToken)
    if (!product) throw new Error('Product not found')

    // Shopify maneja el stock a través de inventory levels
    // Por ahora, actualizamos el producto completo
    await this.updateProduct(productId, { available_quantity: quantity }, accessToken)

    console.log('✅ Shopify - Stock actualizado')
  }

  // ==================== ORDERS ====================
  async getOrders(accessToken: string): Promise<Order[]> {
    const response = await this.shopifyRequest(
      '/orders.json?status=any&limit=250',
      'GET',
      accessToken
    )

    return response.orders.map((order: any) => this.mapOrderFromShopify(order))
  }

  async getOrder(orderId: string, accessToken: string): Promise<Order | null> {
    try {
      const response = await this.shopifyRequest(
        `/orders/${orderId}.json`,
        'GET',
        accessToken
      )

      return this.mapOrderFromShopify(response.order)
    } catch (error) {
      return null
    }
  }

  // ==================== CATEGORIES ====================
  async getCategories(siteId?: string): Promise<Category[]> {
    // Shopify no tiene categorías predefinidas como MercadoLibre
    // Usa "product_type" y "collections" en su lugar
    return []
  }

  async getCategoryDetails(categoryId: string): Promise<Category> {
    throw new Error('Shopify does not use predefined categories')
  }

  // ==================== IMAGES ====================
  async uploadImage(file: File, accessToken: string): Promise<string> {
    // En Shopify, las imágenes se suben junto con el producto
    // o se pueden usar URLs externas directamente

    // Por ahora, convertimos el File a base64 y lo retornamos
    // Shopify acepta imágenes en base64 o URLs
    const base64 = await this.fileToBase64(file)
    return base64
  }

  // ==================== UTILITY ====================
  getSiteFromCountry(countryId: string): string {
    // Shopify es global, no tiene concepto de "sites" por país
    return 'shopify'
  }

  formatPrice(price: number, currencyId: string): string {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: currencyId || 'CLP'
    }).format(price)
  }

  // ==================== PRIVATE METHODS ====================

  private async shopifyRequest(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    accessToken?: string,
    body?: any
  ): Promise<any> {
    const url = `${this.baseUrl}/${this.apiVersion}${endpoint}`

    // Usar el token proporcionado o el del archivo .env por defecto
    const token = accessToken && accessToken !== 'undefined' ? accessToken : this.accessToken

    const headers: HeadersInit = {
      'X-Shopify-Access-Token': token,
      'Content-Type': 'application/json'
    }

    const options: RequestInit = {
      method,
      headers
    }

    if (body && (method === 'POST' || method === 'PUT')) {
      options.body = JSON.stringify(body)
    }

    console.log(`🔗 Shopify API ${method}:`, endpoint)

    const response = await fetch(url, options)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ Shopify API Error:', response.status, errorText)
      throw new Error(`Shopify API Error: ${response.status} - ${errorText}`)
    }

    if (method === 'DELETE') {
      return { success: true }
    }

    return await response.json()
  }

  private mapToShopifyFormat(product: Product): any {
    return {
      title: product.title,
      body_html: product.description || '',
      vendor: this.extractBrand(product),
      product_type: product.category_id || 'General',
      status: product.status === 'active' ? 'active' : 'draft',
      variants: [
        {
          price: product.price?.toString() || '0',
          sku: product.sku || `SKU-${Date.now()}`,
          inventory_quantity: product.available_quantity || 0,
          inventory_management: 'shopify'
        }
      ],
      images: product.pictures?.map((pic) => {
        const source = typeof pic === 'string' ? pic : pic.source
        if (source?.startsWith('data:image/')) {
          // Si es base64, Shopify espera el campo 'attachment' (sin el prefijo data:image/xxx;base64,)
          const base64Data = source.split(',')[1]
          return { attachment: base64Data }
        }
        return { src: source }
      }) || []
    }
  }

  private mapFromShopifyFormat(shopifyProduct: any): Product {
    const variant = shopifyProduct.variants?.[0] || {}

    return {
      id: shopifyProduct.id?.toString(),
      title: shopifyProduct.title,
      description: shopifyProduct.body_html,
      category_id: shopifyProduct.product_type,
      price: parseFloat(variant.price || '0'),
      currency_id: 'CLP', // Shopify maneja múltiples monedas
      available_quantity: variant.inventory_quantity || 0,
      condition: 'new',
      listing_type_id: 'shopify',
      status: shopifyProduct.status === 'active' ? 'active' : 'paused',
      pictures: shopifyProduct.images?.map((img: any) => ({
        source: img.src
      })) || [],
      permalink: `https://${process.env.SHOPIFY_STORE_DOMAIN}/products/${shopifyProduct.handle}`,
      sku: variant.sku
    }
  }

  private mapOrderFromShopify(shopifyOrder: any): Order {
    return {
      id: shopifyOrder.id?.toString(),
      status: shopifyOrder.financial_status,
      date_created: shopifyOrder.created_at,
      total_amount: parseFloat(shopifyOrder.total_price || '0'),
      currency_id: shopifyOrder.currency,
      buyer: {
        id: shopifyOrder.customer?.id,
        nickname: shopifyOrder.customer?.email
      },
      items: shopifyOrder.line_items?.map((item: any) => ({
        id: item.id?.toString(),
        title: item.title,
        quantity: item.quantity,
        unit_price: parseFloat(item.price || '0')
      })) || []
    }
  }

  private extractBrand(product: Product): string {
    // Intentar extraer marca de los atributos
    const brandAttr = product.attributes?.find(attr => attr.id === 'BRAND')
    if (brandAttr) return brandAttr.value_name || 'Unknown'

    // Si no, extraer del título
    const titleLower = product.title.toLowerCase()
    if (titleLower.includes('apple')) return 'Apple'
    if (titleLower.includes('samsung')) return 'Samsung'
    if (titleLower.includes('xiaomi')) return 'Xiaomi'

    return 'Generic'
  }

  private async fileToBase64(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    return `data:${file.type};base64,${buffer.toString('base64')}`
  }
}
