import 'reflect-metadata'
import { container } from 'tsyringe'
import type { IMarketplaceAdapter, IConfigurationService } from '@/app/domain/interfaces'
import { MLMarketplaceAdapter } from '@/app/adapter/out/marketplace/mercadolibre/MLMarketplaceAdapter'
import { ConfigurationService } from '@/app/shared/configuration/ConfigurationService'
import { AuthenticateUser } from '@/app/usecase/AuthenticateUser'
import { GetCategories } from '@/app/usecase/GetCategories'
import { CreateProduct } from '@/app/usecase/CreateProduct'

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

    isRegistered = true
    console.log('✅ Server dependencies registered successfully')
  }
}

export { container } 