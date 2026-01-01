import { apiClient } from './api'
import type { Product, CreateProductDTO } from '@/core/domain/types'

export interface ProductsResponse {
  products: Product[]
  totalProducts: number
  paging?: {
    total: number
    limit: number
    offset: number
  }
}

export interface ApiProductsResponse {
  success: boolean
  data: ProductsResponse
}

export const productsService = {
  async predictCategory(title: string): Promise<string | null> {
    try {
      const response = await apiClient.get<{ category_id: string }>(`/api/categories/predict?title=${encodeURIComponent(title)}`)
      if (response.data && response.data.category_id) {
        return response.data.category_id
      }
      return null
    } catch (error) {
      console.warn('⚠️ Could not predict category:', error)
      return null
    }
  },

  async getUserProducts(): Promise<ProductsResponse> {
    try {
      // Obtener datos de sesión desde sessionStorage
      const sessionData = sessionStorage.getItem('ml_session')
      if (!sessionData) {
        throw new Error('No session data found')
      }

      const session = JSON.parse(sessionData)

      // Verificar que la sesión no haya expirado
      if (session.expires_at && Date.now() >= session.expires_at) {
        throw new Error('Session expired')
      }

      console.log('📦 Obteniendo productos del usuario...')

      // Construir URL con query parameters
      const params = new URLSearchParams({
        userId: session.user.id.toString(),
        accessToken: session.access_token
      })

      // Llamar a la API
      const response = await apiClient.get<ApiProductsResponse>(`/api/products?${params.toString()}`)

      if (response.error || !response.data) {
        throw new Error(response.error || 'No data received')
      }

      console.log('✅ Productos obtenidos (total):', response.data.data.totalProducts)

      // Log detallado de todos los productos y sus status
      console.log('📋 Análisis detallado de productos:')
      response.data.data.products.forEach((product, index) => {
        console.log(`${index + 1}. ${product.id} - "${product.title}" - Status: ${product.status}`)
      })

      // Filtrar productos cerrados/eliminados/problemáticos para que no aparezcan en la UI
      const activeProducts = response.data.data.products.filter(product => {
        // Excluir productos cerrados/eliminados/en revisión
        if (product.status === 'closed' ||
          product.status === 'ended' ||
          product.status === 'deleted' ||
          product.status === 'cancelled' ||
          product.status === 'expired' ||
          product.status === 'under_review') {
          return false
        }

        // Excluir productos sin ID válido (pueden causar errores en ML)
        if (!product.id || product.id.trim() === '') {
          console.warn('⚠️ Producto sin ID válido encontrado:', product.title)
          return false
        }

        // Excluir productos con títulos vacíos o problemáticos
        if (!product.title || product.title.trim() === '') {
          console.warn('⚠️ Producto sin título válido encontrado:', product.id)
          return false
        }

        return true
      })

      console.log('🔍 Productos activos (filtrados):', activeProducts.length)
      console.log('🗑️ Productos filtrados (cerrados/eliminados):', response.data.data.totalProducts - activeProducts.length)

      return {
        ...response.data.data,
        products: activeProducts,
        totalProducts: activeProducts.length
      }

    } catch (error: any) {
      console.error('❌ Error obteniendo productos:', error)
      throw new Error(`Failed to get products: ${error.message}`)
    }
  },

  async createProduct(product: CreateProductDTO): Promise<{ productId: string, message: string }> {
    try {
      // Obtener datos de sesión desde sessionStorage
      const sessionData = sessionStorage.getItem('ml_session')
      if (!sessionData) {
        throw new Error('No session data found')
      }

      const session = JSON.parse(sessionData)

      // Verificar que la sesión no haya expirado
      if (session.expires_at && Date.now() >= session.expires_at) {
        throw new Error('Session expired')
      }

      console.log('🔨 Creando producto:', product.title)

      // Llamar a la API
      const response = await apiClient.post<{ success: boolean, data: { productId: string, message: string } }>('/api/products', {
        product,
        accessToken: session.access_token
      })

      if (response.error || !response.data) {
        throw new Error(response.error || 'No data received')
      }

      if (!response.data.success) {
        throw new Error('Failed to create product')
      }

      console.log('✅ Producto creado exitosamente:', response.data.data.productId)

      return response.data.data

    } catch (error: any) {
      console.error('❌ Error creando producto:', error)
      throw new Error(`Failed to create product: ${error.message}`)
    }
  },

  async syncProduct(
    product: CreateProductDTO,
    marketplaces: string[]
  ): Promise<{
    success: boolean
    results: Array<{
      marketplace: string
      productId?: string
      success: boolean
      error?: string
    }>
  }> {
    try {
      // Obtener datos de sesión desde sessionStorage
      const sessionData = sessionStorage.getItem('ml_session')
      if (!sessionData) {
        throw new Error('No session data found')
      }

      const session = JSON.parse(sessionData)

      // Verificar que la sesión no haya expirado
      if (session.expires_at && Date.now() >= session.expires_at) {
        throw new Error('Session expired')
      }

      console.log('🔄 Sincronizando producto a marketplaces:', marketplaces)

      // Llamar a la API de sync
      const response = await apiClient.post<{
        success: boolean
        results: Array<{
          marketplace: string
          productId?: string
          success: boolean
          error?: string
        }>
      }>('/api/products/sync', {
        product,
        marketplaces,
        accessToken: session.access_token
      })

      if (response.error) {
        throw new Error(response.error)
      }

      if (!response.data) {
        throw new Error('No data received')
      }

      console.log('✅ Sincronización completada:', response.data)

      return response.data

    } catch (error: any) {
      console.error('❌ Error sincronizando producto:', error)
      throw new Error(`Failed to sync product: ${error.message}`)
    }
  }
} 