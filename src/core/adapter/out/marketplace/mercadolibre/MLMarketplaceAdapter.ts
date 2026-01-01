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

  async predictCategory(title: string): Promise<string | null> {
    try {
      console.log('🧠 Prediciendo categoría para:', title)
      const response = await this.apiClient.get(`/sites/MLC/domain_discovery/search`, {
        params: { limit: 1, q: title }
      })

      if (response.data && response.data.length > 0) {
        return response.data[0].category_id
      }
      return null
    } catch (error) {
      console.error('❌ Error predicting category:', error)
      return null
    }
  }

  async createProduct(product: Product, accessToken: string): Promise<string> {
    try {
      const mlProduct = this.mapToMLFormat(product)
      console.log('🔨 Enviando producto a MercadoLibre:', JSON.stringify(mlProduct, null, 2))

      const response = await this.apiClient.post('/items', mlProduct, {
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

      let errorMessage = 'MercadoLibre API Error'
      if (mlError) {
        if (mlError.cause && Array.isArray(mlError.cause)) {
          const causes = mlError.cause.map((c: any) => c.message || c.code).join(', ')
          errorMessage += `: ${mlError.message || 'Validation error'} (${causes})`
        } else {
          errorMessage += `: ${mlError.message || mlError.error || error.message}`
        }
      } else {
        errorMessage += `: ${error.message}`
      }

      throw new Error(errorMessage)
    }
  }

  async updateProduct(productId: string, product: Partial<Product>, accessToken: string): Promise<void> {
    const mlProduct = this.mapToMLFormat(product as Product)
    await this.apiClient.put(`/items/${productId}`, mlProduct, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    })
  }

  private mapToMLFormat(product: Product): any {
    const mlProduct: any = {}

    if (product.title) mlProduct.title = product.title
    if (product.category_id) mlProduct.category_id = product.category_id
    if (product.price !== undefined) mlProduct.price = product.price
    if (product.currency_id) mlProduct.currency_id = product.currency_id
    if (product.available_quantity !== undefined) mlProduct.available_quantity = product.available_quantity
    if (product.condition) mlProduct.condition = product.condition
    if (product.listing_type_id) mlProduct.listing_type_id = product.listing_type_id

    // Mercado Libre requiere buying_mode
    mlProduct.buying_mode = 'buy_it_now'

    // Formatear imágenes
    if (product.pictures && Array.isArray(product.pictures)) {
      mlProduct.pictures = product.pictures.map(pic => {
        if (typeof pic === 'string') return { source: pic }
        return { source: pic.source }
      })
    }

    // Descripción (en ML es un endpoint aparte, pero en el create inicial se puede mandar así en algunos casos 
    // o se procesa aparte. Para el create, ML espera 'description' como un objeto o se ignora si no es el formato correcto)
    // Nota: ML maneja la descripción a través de /items/{id}/description. 
    // Pero para simplificar el create, a veces se permite mandarlo.
    // Atributos y envío
    const attributes = [...(product.attributes || [])]

    // Asegurar atributos obligatorios para la categoría de Muebles (MLC440090)
    // También para cualquier producto que parezca un mueble por su título
    const isFurniture = product.category_id === 'MLC440090' ||
      product.title?.toLowerCase().includes('mueble') ||
      product.title?.toLowerCase().includes('mesa') ||
      product.title?.toLowerCase().includes('silla')

    if (isFurniture) {
      if (!attributes.find(a => a.id === 'BRAND')) {
        attributes.push({ id: 'BRAND', value_name: 'Genérico' })
      }
      if (!attributes.find(a => a.id === 'MODEL')) {
        // En ML el modelo no puede ser igual a la marca en algunas categorías, 
        // usamos el título truncado o 'Original'
        attributes.push({ id: 'MODEL', value_name: product.title?.substring(0, 25) || 'Estándar' })
      }
      if (!attributes.find(a => a.id === 'INCLUDES_ASSEMBLY_MANUAL')) {
        // Para muebles generales
        attributes.push({ id: 'INCLUDES_ASSEMBLY_MANUAL', value_id: '242084' }) // 242084 = No
      }
      if (!attributes.find(a => a.id === 'REQUIRES_ASSEMBLY')) {
        // Para muebles de cocina y otros
        attributes.push({ id: 'REQUIRES_ASSEMBLY', value_id: '242084' }) // 242084 = No
      }
      // Algunos muebles de cocina piden tipo
      if (product.category_id === 'MLC159391' && !attributes.find(a => a.id === 'KITCHEN_FURNITURE_TYPE')) {
        attributes.push({ id: 'KITCHEN_FURNITURE_TYPE', value_name: 'Alacena' })
      }

      // VELADORES (MLC9979) - Requieren dimensiones
      // Si el usuario proporcionó dimensiones genéricas, las mapeamos a las específicas de Veladores
      if (product.category_id === 'MLC9979' || product.title?.toLowerCase().includes('velador') || product.title?.toLowerCase().includes('noche')) {
        const genericWidth = attributes.find(a => a.id === 'WIDTH')?.value_name
        const genericHeight = attributes.find(a => a.id === 'HEIGHT')?.value_name
        const genericDepth = attributes.find(a => a.id === 'DEPTH')?.value_name

        if (!attributes.find(a => a.id === 'NIGHTSTAND_WIDTH')) {
          attributes.push({ id: 'NIGHTSTAND_WIDTH', value_name: genericWidth || '40 cm' })
        }
        if (!attributes.find(a => a.id === 'NIGHTSTAND_DEPTH')) {
          attributes.push({ id: 'NIGHTSTAND_DEPTH', value_name: genericDepth || '35 cm' })
        }
        if (!attributes.find(a => a.id === 'NIGHTSTAND_HEIGHT')) {
          attributes.push({ id: 'NIGHTSTAND_HEIGHT', value_name: genericHeight || '60 cm' })
        }
      }
    }

    // Si sigue faltando BRAND o MODEL (muchas categorías lo piden)
    if (!attributes.find(a => a.id === 'BRAND')) attributes.push({ id: 'BRAND', value_name: 'Genérico' })
    if (!attributes.find(a => a.id === 'MODEL')) attributes.push({ id: 'MODEL', value_name: 'Estándar' })

    if (attributes.length > 0) mlProduct.attributes = attributes

    // Configuración de envío por defecto para evitar errores de modo me1/me2
    mlProduct.shipping = {
      mode: 'me2', // Mercado Envios 2 es el estándar para la mayoría de productos
      local_pick_up: true,
      free_shipping: false,
      ...product.shipping
    }

    return mlProduct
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
          return this.mapFromMLFormat(itemResponse.data)
        } catch (error: any) {
          console.error('❌ Error detalles:', itemId, error.response?.status)
          return null
        }
      })
    )

    return detailedProducts.filter((p): p is Product => p !== null)
  }

  private mapFromMLFormat(mlItem: any): Product {
    return {
      id: mlItem.id,
      title: mlItem.title,
      category_id: mlItem.category_id,
      price: mlItem.price,
      currency_id: mlItem.currency_id,
      available_quantity: mlItem.available_quantity,
      condition: mlItem.condition,
      listing_type_id: mlItem.listing_type_id,
      permalink: mlItem.permalink,
      status: mlItem.status, // 'active', 'paused', etc.
      marketplace: 'mercadolibre',
      pictures: mlItem.pictures?.map((pic: any) => ({
        source: pic.secure_url || pic.url
      })) || [],
      attributes: mlItem.attributes?.map((attr: any) => ({
        id: attr.id,
        value_name: attr.value_name,
        value_id: attr.value_id
      })) || []
    }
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