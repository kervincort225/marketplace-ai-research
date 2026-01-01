import { inject, injectable } from 'tsyringe'
import type { IMarketplaceAdapter } from '@/core/domain/interfaces'
import type { Product } from '@/core/domain/types'

export interface SyncProductRequest {
  product: Product
  marketplaces: string[] // ['mercadolibre', 'shopify']
  accessToken: string
}

export interface SyncProductResponse {
  success: boolean
  results: {
    marketplace: string
    productId?: string
    success: boolean
    error?: string
  }[]
}

@injectable()
export class SyncProductToMarketplaces {
  constructor(
    @inject('MLMarketplaceAdapter') private mlAdapter: IMarketplaceAdapter,
    @inject('ShopifyMarketplaceAdapter') private shopifyAdapter: IMarketplaceAdapter
  ) {}

  async execute(request: SyncProductRequest): Promise<SyncProductResponse> {
    console.log('🔄 Syncing product to marketplaces:', request.marketplaces)
    
    const results: SyncProductResponse['results'] = []
    
    // Publicar en cada marketplace seleccionado
    for (const marketplace of request.marketplaces) {
      try {
        console.log(`📤 Publishing to ${marketplace}...`)
        
        let productId: string
        
        if (marketplace === 'mercadolibre') {
          productId = await this.mlAdapter.createProduct(
            request.product,
            request.accessToken
          )
          console.log(`✅ MercadoLibre product created: ${productId}`)
          
          results.push({
            marketplace: 'mercadolibre',
            productId,
            success: true
          })
        } else if (marketplace === 'shopify') {
          // Para Shopify usamos el access token del .env
          const shopifyToken = process.env.SHOPIFY_ACCESS_TOKEN || ''
          productId = await this.shopifyAdapter.createProduct(
            request.product,
            shopifyToken
          )
          console.log(`✅ Shopify product created: ${productId}`)
          
          results.push({
            marketplace: 'shopify',
            productId,
            success: true
          })
        } else {
          console.warn(`⚠️ Unknown marketplace: ${marketplace}`)
          results.push({
            marketplace,
            success: false,
            error: `Unknown marketplace: ${marketplace}`
          })
        }
      } catch (error) {
        console.error(`❌ Error publishing to ${marketplace}:`, error)
        results.push({
          marketplace,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }
    
    const allSuccess = results.every(r => r.success)
    
    return {
      success: allSuccess,
      results
    }
  }
}
