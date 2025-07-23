import { apiClient } from './api'
import type { Product } from '@/core/domain/types'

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
      
      console.log('✅ Productos obtenidos:', response.data.data.totalProducts)
      
      return response.data.data
      
    } catch (error: any) {
      console.error('❌ Error obteniendo productos:', error)
      throw new Error(`Failed to get products: ${error.message}`)
    }
  }
} 