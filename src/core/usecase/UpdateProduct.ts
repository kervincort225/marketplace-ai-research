import { inject, injectable } from 'tsyringe'
import type { IMarketplaceAdapter } from '../domain/interfaces'
import type { Product } from '../domain/types'

interface UpdateProductRequest {
  productId: string
  accessToken: string
  data: Partial<Product>
}

@injectable()
export class UpdateProduct {
  constructor(
    @inject('MLMarketplaceAdapter') private marketplaceAdapter: IMarketplaceAdapter
  ) {}

  async execute(request: UpdateProductRequest): Promise<void> {
    const { productId, accessToken, data } = request
    
    // Validar que al menos hay un campo para actualizar
    if (!data || Object.keys(data).length === 0) {
      throw new Error('No data to update')
    }
    
    // Actualizar producto en MercadoLibre
    await this.marketplaceAdapter.updateProduct(productId, data, accessToken)
  }
} 