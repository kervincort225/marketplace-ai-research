import 'reflect-metadata'
import { container } from 'tsyringe'
import type { IMarketplaceAdapter, IConfigurationService } from '@/core/domain/interfaces'
import { MLMarketplaceAdapter } from '@/core/adapter/out/marketplace/mercadolibre/MLMarketplaceAdapter'
import { ConfigurationService } from '@/core/shared/configuration/ConfigurationService'
import { AuthenticateUser } from '@/core/usecase/AuthenticateUser'
import { GetCategories } from '@/core/usecase/GetCategories'
import { CreateProduct } from '@/core/usecase/CreateProduct'

// Interfaces to Implementation mappings
export function registerDependencies() {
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

  console.log('✅ Dependencies registered successfully')
}

export { container } 