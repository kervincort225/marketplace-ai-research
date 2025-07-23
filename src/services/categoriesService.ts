import { apiClient } from './api'
import type { Category } from '@/core/domain/types'

export interface CategoriesResponse {
  categories: Category[]
}

export interface ApiCategoriesResponse {
  success: boolean
  data: CategoriesResponse
}

export const categoriesService = {
  async getCategories(siteId: string = 'MLC'): Promise<Category[]> {
    try {
      console.log('📂 Obteniendo categorías para site:', siteId)
      
      // Llamar a la API
      const response = await apiClient.get<ApiCategoriesResponse>(`/api/categories?siteId=${siteId}`)
      
      if (response.error || !response.data) {
        throw new Error(response.error || 'No data received')
      }
      
      console.log('✅ Categorías obtenidas:', response.data.data.categories.length)
      
      return response.data.data.categories
      
    } catch (error: any) {
      console.error('❌ Error obteniendo categorías:', error)
      throw new Error(`Failed to get categories: ${error.message}`)
    }
  }
} 