import { MarketplaceConfig } from '../types'

/**
 * Interface para servicio de configuración (Port en Einar)
 */
export interface IConfigurationService {
  getMarketplaceConfig(marketplace: string): MarketplaceConfig
  getDatabaseConfig(): {
    host: string
    port: number
    database: string
    username: string
    password: string
  }
  getAppConfig(): {
    port: number
    environment: string
    baseUrl: string
  }
} 