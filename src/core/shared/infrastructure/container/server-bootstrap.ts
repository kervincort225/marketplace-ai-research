import 'reflect-metadata'
import { container } from 'tsyringe'
import type { IMarketplaceAdapter, IConfigurationService } from '@/core/domain/interfaces'
import { MLMarketplaceAdapter } from '@/core/adapter/out/marketplace/mercadolibre/MLMarketplaceAdapter'
import { ShopifyMarketplaceAdapter } from '@/core/adapter/out/marketplace/shopify/ShopifyMarketplaceAdapter'
import { ConfigurationService } from '@/core/shared/configuration/ConfigurationService'
import { AuthenticateUser } from '@/core/usecase/AuthenticateUser'
import { GetCategories } from '@/core/usecase/GetCategories'
import { CreateProduct } from '@/core/usecase/CreateProduct'
import { GetUserProducts } from '@/core/usecase/GetUserProducts'
import { GetAllProducts } from '@/core/usecase/GetAllProducts'
import { SyncProductToMarketplaces } from '@/core/usecase/SyncProductToMarketplaces'
import { UpdateProduct } from '@/core/usecase/UpdateProduct'

let isRegistered = false

export function ensureDependenciesRegistered() {
  if (!isRegistered) {
    console.log('🔧 Registering server dependencies...')

    // Configuration Service
    container.register<IConfigurationService>('IConfigurationService', {
      useClass: ConfigurationService
    })

    // Marketplace Adapters
    container.register<IMarketplaceAdapter>('IMarketplaceAdapter', {
      useClass: MLMarketplaceAdapter
    })

    container.register<IMarketplaceAdapter>('MLMarketplaceAdapter', {
      useClass: MLMarketplaceAdapter
    })

    container.register<IMarketplaceAdapter>('ShopifyMarketplaceAdapter', {
      useClass: ShopifyMarketplaceAdapter
    })

    // Use Cases
    container.register('AuthenticateUser', {
      useClass: AuthenticateUser
    })

    container.register('GetCategories', {
      useClass: GetCategories
    })

    container.register('CreateProduct', {
      useClass: CreateProduct
    })

    container.register('GetUserProducts', {
      useClass: GetUserProducts
    })

    container.register('GetAllProducts', {
      useClass: GetAllProducts
    })

    container.register('SyncProductToMarketplaces', {
      useClass: SyncProductToMarketplaces
    })

    container.register('UpdateProduct', {
      useClass: UpdateProduct
    })

    isRegistered = true
    console.log('✅ Server dependencies registered successfully')
  }
}

export { container } 