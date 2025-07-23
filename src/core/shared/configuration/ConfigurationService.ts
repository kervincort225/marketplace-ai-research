import { injectable } from 'tsyringe'
import type { IConfigurationService } from '@/core/domain/interfaces'
import type { MarketplaceConfig } from '@/core/domain/types'

@injectable()
export class ConfigurationService implements IConfigurationService {
  
  getMarketplaceConfig(marketplace: string): MarketplaceConfig {
    switch (marketplace) {
      case 'mercadolibre':
        return {
          client_id: process.env.MERCADOLIBRE_CLIENT_ID || '',
          client_secret: process.env.MERCADOLIBRE_CLIENT_SECRET || '',
          redirect_uri: process.env.MERCADOLIBRE_REDIRECT_URI || 'http://localhost:3000/api/auth/callback',
          api_base_url: process.env.MERCADOLIBRE_API_BASE_URL || 'https://api.mercadolibre.com',
          auth_url: 'https://auth.mercadolibre.cl/authorization',
          scopes: [
            'read',
            'write',
            'offline_access',
            'urn:ml:mktp:comunication:/read-write',
            'urn:ml:mktp:publish-sync:/read-write',
            'urn:ml:mktp:ads:/read-write',
            'urn:ml:mktp:invoices:/read-write',
            'urn:ml:mktp:offers:/read-write',
            'urn:ml:mktp:orders-shipments:/read-write'
          ]
        }
      
      case 'falabella':
        return {
          client_id: process.env.FALABELLA_CLIENT_ID || '',
          client_secret: process.env.FALABELLA_CLIENT_SECRET || '',
          redirect_uri: process.env.FALABELLA_REDIRECT_URI || '',
          api_base_url: process.env.FALABELLA_API_BASE_URL || '',
          auth_url: process.env.FALABELLA_AUTH_URL || '',
          scopes: []
        }
      
      default:
        throw new Error(`Marketplace configuration not found for: ${marketplace}`)
    }
  }

  getDatabaseConfig() {
    return {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME || 'marketplace',
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || ''
    }
  }

  getAppConfig() {
    return {
      port: parseInt(process.env.PORT || '3000'),
      environment: process.env.NODE_ENV || 'development',
      baseUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    }
  }
} 