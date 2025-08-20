import { injectable, inject } from 'tsyringe'
import axios, { AxiosInstance } from 'axios'
import type { IMarketplaceAdapter, IConfigurationService } from '@/core/domain/interfaces'
import type { AuthToken, Product, Order, Category, User } from '@/core/domain/types'

@injectable()
export class MLMarketplaceAdapter implements IMarketplaceAdapter {
  private apiClient: AxiosInstance

  constructor(
    @inject('IConfigurationService') private config: IConfigurationService
  ) {
    const mlConfig = this.config.getMarketplaceConfig('mercadolibre')
    this.apiClient = axios.create({
      baseURL: mlConfig.api_base_url,
      timeout: 10000,
      headers: { 'Content-Type': 'application/json' }
    })
  }

  generateAuthUrl(state?: string): string {
    const mlConfig = this.config.getMarketplaceConfig('mercadolibre')
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: mlConfig.client_id,
      redirect_uri: mlConfig.redirect_uri,
      scope: mlConfig.scopes.join(','),
    })
    
    if (state) {
      params.append('state', state)
    }
    
    return `${mlConfig.auth_url}?${params.toString()}`
  }

  async exchangeCodeForToken(code: string): Promise<AuthToken> {
    const mlConfig = this.config.getMarketplaceConfig('mercadolibre')
    
    const response = await this.apiClient.post('/oauth/token', {
      grant_type: 'authorization_code',
      client_id: mlConfig.client_id,
      client_secret: mlConfig.client_secret,
      code,
      redirect_uri: mlConfig.redirect_uri,
    })
    
    return response.data
  }

  async refreshToken(refreshToken: string): Promise<AuthToken> {
    const mlConfig = this.config.getMarketplaceConfig('mercadolibre')
    
    const response = await this.apiClient.post('/oauth/token', {
      grant_type: 'refresh_token',
      client_id: mlConfig.client_id,
      client_secret: mlConfig.client_secret,
      refresh_token: refreshToken,
    })
    
    return response.data
  }

  async getUserInfo(accessToken: string): Promise<User> {
    const response = await this.apiClient.get('/users/me', {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    })
    
    return response.data
  }

  async getCategories(siteId: string = 'MLC'): Promise<Category[]> {
    const response = await this.apiClient.get(`/sites/${siteId}/categories`)
    return response.data
  }

  async getCategoryDetails(categoryId: string): Promise<Category> {
    const response = await this.apiClient.get(`/categories/${categoryId}`)
    return response.data
  }

  async createProduct(product: Product, accessToken: string): Promise<string> {
    try {
      console.log('🔨 Enviando producto a MercadoLibre:', JSON.stringify(product, null, 2))
      
      const response = await this.apiClient.post('/items', product, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      })
      
      console.log('✅ Respuesta de MercadoLibre:', response.data)
      return response.data.id
    } catch (error: any) {
      // Log simple y conciso
      console.error('❌ ML Error:', error.response?.status, error.response?.data?.message)
      
      // Solo detalles si hay errores de validación
      if (error.response?.data?.cause) {
        console.error('🚨 Validación:', error.response.data.cause.map((c: any) => `${c.code}: ${c.message}`).join(' | '))
      }
      
      // Re-throw con más información
      const mlError = error.response?.data
      if (mlError && mlError.message) {
        throw new Error(`MercadoLibre API Error: ${mlError.message}`)
      } else if (mlError && mlError.error) {
        throw new Error(`MercadoLibre API Error: ${mlError.error}`)
      } else {
        throw new Error(`MercadoLibre API Error: ${error.message}`)
      }
    }
  }

  async updateProduct(productId: string, product: Partial<Product>, accessToken: string): Promise<void> {
    await this.apiClient.put(`/items/${productId}`, product, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    })
  }

  async deleteProduct(productId: string, accessToken: string): Promise<void> {
    try {
      console.log('🗑️ Eliminando producto de MercadoLibre:', productId)
      
      // Primer intento: cerrar con status 'closed'
      console.log('📤 Enviando request a ML:', `/items/${productId}`, { status: 'closed' })
      
      const response = await this.apiClient.put(`/items/${productId}`, {
        status: 'closed'
      }, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      })
      
      console.log('🔍 Respuesta completa de ML:', JSON.stringify(response.data, null, 2))
      console.log('✅ Request exitoso. Nuevo status:', response.data?.status)
      
      // Si se cerró correctamente pero queremos asegurar eliminación definitiva
      if (response.data?.status === 'closed') {
        console.log('✅ Producto cerrado exitosamente. Intentando finalización definitiva...')
        
        // Intentar finalizar definitivamente con 'ended'
        try {
          const finalResponse = await this.apiClient.put(`/items/${productId}`, {
            status: 'ended'
          }, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
          })
          
          console.log('🔍 Respuesta finalización definitiva:', JSON.stringify(finalResponse.data, null, 2))
          console.log('🏁 Status final:', finalResponse.data?.status)
        } catch (endError: any) {
          console.warn('⚠️ No se pudo finalizar definitivamente (esto es normal):', endError.response?.data?.message || endError.message)
          console.log('✅ El producto quedó en status "closed" - eliminado del marketplace público')
        }
      } else {
        console.warn('⚠️ El producto no se cerró como esperado. Status actual:', response.data?.status)
      }
      
    } catch (error: any) {
      console.error('❌ Error eliminando producto de ML:', error.response?.data)
      console.error('❌ Status HTTP:', error.response?.status)
      console.error('❌ Error completo:', error)
      throw new Error(`Failed to delete product from MercadoLibre: ${error.message}`)
    }
  }

  async getProduct(productId: string, accessToken?: string): Promise<Product | null> {
    try {
      const config = accessToken ? {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      } : {}
      
      const response = await this.apiClient.get(`/items/${productId}`, config)
      return response.data
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null
      }
      throw error
    }
  }

  async getUserProducts(userId: number, accessToken: string): Promise<Product[]> {
    const response = await this.apiClient.get(`/users/${userId}/items/search`, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    })
    
    const itemIds = response.data.results || []
    console.log('📦 IDs de productos encontrados:', itemIds)
    
    // Obtener detalles completos de cada producto
    const detailedProducts = await Promise.all(
      itemIds.map(async (itemId: string) => {
        try {
          const itemResponse = await this.apiClient.get(`/items/${itemId}`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
          })
          console.log('📦 Detalles producto:', itemId, itemResponse.data.title)
          return itemResponse.data
        } catch (error: any) {
          console.error('❌ Error obteniendo detalles de:', itemId, 'Status:', error.response?.status, 'Mensaje:', error.response?.data?.message)
          return null
        }
      })
    )
    
    return detailedProducts.filter(Boolean)
  }

  async updateStock(productId: string, quantity: number, accessToken: string): Promise<void> {
    await this.updateProduct(productId, { available_quantity: quantity }, accessToken)
  }

  async getOrders(accessToken: string): Promise<Order[]> {
    const response = await this.apiClient.get('/orders/search', {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    })
    
    return response.data.results || []
  }

  async getOrder(orderId: string, accessToken: string): Promise<Order | null> {
    try {
      const response = await this.apiClient.get(`/orders/${orderId}`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      })
      return response.data
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null
      }
      throw error
    }
  }

  async uploadImage(file: File, accessToken: string): Promise<string> {
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      const response = await this.apiClient.post('/pictures/items/upload', formData, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'multipart/form-data',
        },
      })
      
      console.log('🔍 Respuesta de ML:', JSON.stringify(response.data, null, 2))
      
      // MercadoLibre devuelve la URL de la imagen en el array 'sizes'
      let imageUrl = response.data.url || response.data.source || response.data.secure_url
      
      // Si no hay URL directa, extraer de variations o sizes array
      if (!imageUrl && response.data.variations && response.data.variations.length > 0) {
        // Usar la primera URL disponible de variations (formato más común)
        const firstVariation = response.data.variations[0]
        imageUrl = firstVariation.secure_url || firstVariation.url
        console.log('✅ URL extraída de variations:', imageUrl)
      } else if (!imageUrl && response.data.sizes && response.data.sizes.length > 0) {
        // Fallback: usar sizes si no hay variations
        const firstSize = response.data.sizes[0]
        imageUrl = firstSize.secure_url || firstSize.url
        console.log('✅ URL extraída de sizes:', imageUrl)
      }
      
      if (!imageUrl) {
        console.error('❌ ML no retornó URL de imagen. Respuesta completa:', response.data)
        throw new Error('MercadoLibre no retornó URL de imagen válida')
      }
      
      return imageUrl
    } catch (error: any) {
      console.error('❌ Error subiendo imagen a ML:', error.response?.data)
      throw new Error(`Failed to upload image to MercadoLibre: ${error.message}`)
    }
  }

  getSiteFromCountry(countryId: string): string {
    const siteMap: { [key: string]: string } = {
      'AR': 'MLA',
      'MX': 'MLM',
      'CO': 'MCO',
      'CL': 'MLC',
      'UY': 'MLU',
      'PE': 'MPE',
      'VE': 'MLV',
      'CR': 'MCR',
      'EC': 'MEC',
      'PA': 'MPA',
      'BO': 'MBO',
      'PY': 'MPY',
      'BR': 'MLB',
    }
    
    return siteMap[countryId] || 'MLC'
  }

  formatPrice(price: number, currencyId: string): string {
    const currencyMap: { [key: string]: string } = {
      'ARS': '$',
      'USD': 'US$',
      'MXN': '$',
      'COP': '$',
      'CLP': '$',
      'UYU': '$',
      'PEN': 'S/',
      'VEF': 'Bs.',
      'CRC': '₡',
      'BOB': 'Bs.',
      'PYG': '₲',
      'BRL': 'R$',
    }
    
    const symbol = currencyMap[currencyId] || '$'
    return `${symbol}${price.toLocaleString()}`
  }
} 