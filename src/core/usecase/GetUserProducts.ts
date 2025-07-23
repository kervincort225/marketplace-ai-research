import { inject, injectable } from 'tsyringe'
import type { IMarketplaceAdapter } from '@/core/domain/interfaces'
import type { Product } from '@/core/domain/types'

export interface GetUserProductsRequest {
  userId: number
  accessToken: string
  marketplace: string
}

export interface GetUserProductsResponse {
  products: Product[]
  totalProducts: number
  paging?: {
    total: number
    limit: number
    offset: number
  }
}

@injectable()
export class GetUserProducts {
  constructor(
    @inject('IMarketplaceAdapter')
    private readonly marketplaceAdapter: IMarketplaceAdapter
  ) {}

  async execute(request: GetUserProductsRequest): Promise<GetUserProductsResponse> {
    console.log('📦 Obteniendo productos del usuario:', request.userId)
    
    try {
      const products = await this.marketplaceAdapter.getUserProducts(
        request.userId, 
        request.accessToken
      )
      
      console.log('✅ Productos obtenidos exitosamente:', products.length)
      
      return {
        products,
        totalProducts: products.length,
        paging: {
          total: products.length,
          limit: 50, // Default de ML
          offset: 0
        }
      }
    } catch (error) {
      console.error('❌ Error obteniendo productos:', error)
      throw new Error(`Failed to get user products: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }
} 