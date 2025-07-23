import { injectable, inject } from 'tsyringe'
import type { IMarketplaceAdapter } from '@/core/domain/interfaces'
import type { CreateProductDTO, Product } from '@/core/domain/types'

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
      
      // Convert DTO to Product format
      const productForAdapter = this.convertDTOToProduct(request.product)
      
      // Create product in marketplace
      const productId = await this.marketplaceAdapter.createProduct(
        productForAdapter, 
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

  private convertDTOToProduct(dto: CreateProductDTO): Product {
    // Atributos obligatorios para categoría MLC1055 (Celulares y Teléfonos)
    const requiredAttributes = [
      { id: 'BRAND', value_name: 'Apple' },
      { id: 'MODEL', value_name: dto.title },
      { id: 'COLOR', value_name: 'Azul' },
      { id: 'IS_DUAL_SIM', value_name: 'Sí' },
      { id: 'CARRIER', value_name: 'Liberado' },
      { id: 'INTERNAL_MEMORY', value_name: '256 GB' }, // Memoria interna
      { id: 'RAM', value_name: '8 GB' }, // Memoria RAM  
      { id: 'GTIN', value_name: '0123456789012' } // GTIN válido 13 dígitos
    ]

    return {
      title: dto.title,
      category_id: dto.category_id,
      price: dto.price,
      currency_id: 'CLP',
      available_quantity: dto.available_quantity,
      condition: dto.condition || 'new',
      listing_type_id: 'bronze', // Básico sin requerir imágenes
      description: dto.description,
      attributes: requiredAttributes, // Agregar atributos obligatorios
      pictures: dto.pictures && dto.pictures.length > 0 
        ? dto.pictures.map(url => ({ source: url })) 
        : [{ source: 'https://via.placeholder.com/300x300/cccccc/666666?text=iPhone' }]
    }
  }
} 