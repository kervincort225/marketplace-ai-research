import { inject, injectable } from 'tsyringe'
import type { IMarketplaceAdapter } from '@/core/domain/interfaces'
import type { Product } from '@/core/domain/types'

export interface GetAllProductsRequest {
  userId: number
  accessToken: string
}

export interface GetAllProductsResponse {
  products: Product[]
  totalProducts: number
  byMarketplace: {
    mercadolibre: number
    shopify: number
  }
}

@injectable()
export class GetAllProducts {
  constructor(
    @inject('MLMarketplaceAdapter') private mlAdapter: IMarketplaceAdapter,
    @inject('ShopifyMarketplaceAdapter') private shopifyAdapter: IMarketplaceAdapter
  ) {}

  async execute(request: GetAllProductsRequest): Promise<GetAllProductsResponse> {
    console.log('🔄 Obteniendo productos de todos los marketplaces...')
    
    const allProducts: Product[] = []
    let mlCount = 0
    let shopifyCount = 0

    // Obtener productos de MercadoLibre
    try {
      console.log('📦 Obteniendo productos de MercadoLibre...')
      const mlProducts = await this.mlAdapter.getUserProducts(
        request.userId,
        request.accessToken
      )
      
      // Marcar productos de ML con metadata
      const mlProductsWithMarketplace = mlProducts.map(p => ({
        ...p,
        marketplace: 'mercadolibre' as const
      }))
      
      allProducts.push(...mlProductsWithMarketplace)
      mlCount = mlProducts.length
      console.log(`✅ MercadoLibre: ${mlCount} productos`)
    } catch (error) {
      console.error('❌ Error obteniendo productos de MercadoLibre:', error)
      // Continuar aunque falle ML
    }

    // Obtener productos de Shopify
    try {
      console.log('📦 Obteniendo productos de Shopify...')
      const shopifyToken = process.env.SHOPIFY_ACCESS_TOKEN || ''
      const shopifyProducts = await this.shopifyAdapter.getUserProducts(
        request.userId,
        shopifyToken
      )
      
      // Marcar productos de Shopify con metadata
      const shopifyProductsWithMarketplace = shopifyProducts.map(p => ({
        ...p,
        marketplace: 'shopify' as const
      }))
      
      allProducts.push(...shopifyProductsWithMarketplace)
      shopifyCount = shopifyProducts.length
      console.log(`✅ Shopify: ${shopifyCount} productos`)
    } catch (error) {
      console.error('❌ Error obteniendo productos de Shopify:', error)
      // Continuar aunque falle Shopify
    }

    console.log(`✅ Total de productos obtenidos: ${allProducts.length}`)
    console.log(`   - MercadoLibre: ${mlCount}`)
    console.log(`   - Shopify: ${shopifyCount}`)

    return {
      products: allProducts,
      totalProducts: allProducts.length,
      byMarketplace: {
        mercadolibre: mlCount,
        shopify: shopifyCount
      }
    }
  }
}
