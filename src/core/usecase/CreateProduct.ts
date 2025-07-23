import { injectable, inject } from 'tsyringe'
import type { IMarketplaceAdapter } from '@/core/domain/interfaces'
import type { CreateProductDTO } from '@/core/domain/types'

export interface CreateProductRequest {
  product: CreateProductDTO
  accessToken: string
  marketplace: string
}

export interface CreateProductResponse {
  productId: string
  success: boolean
  message?: string
}

@injectable()
export class CreateProduct {
  constructor(
    @inject('IMarketplaceAdapter') private marketplaceAdapter: IMarketplaceAdapter
  ) {}

  async execute(request: CreateProductRequest): Promise<CreateProductResponse> {
    try {
      // Validate required fields
      this.validateProduct(request.product)
      
      // Create product in marketplace
      const productId = await this.marketplaceAdapter.createProduct(
        request.product, 
        request.accessToken
      )
      
      return {
        productId,
        success: true,
        message: 'Product created successfully'
      }
    } catch (error: any) {
      return {
        productId: '',
        success: false,
        message: error.message || 'Failed to create product'
      }
    }
  }

  private validateProduct(product: CreateProductDTO): void {
    if (!product.title) {
      throw new Error('Product title is required')
    }
    if (!product.category_id) {
      throw new Error('Product category is required')
    }
    if (!product.price || product.price <= 0) {
      throw new Error('Product price must be greater than 0')
    }
    if (!product.available_quantity || product.available_quantity < 0) {
      throw new Error('Product quantity must be 0 or greater')
    }
  }
} 