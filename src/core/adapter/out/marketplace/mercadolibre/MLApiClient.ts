import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import { injectable, inject } from 'tsyringe'
import type { IConfigurationService } from '@/core/domain/interfaces'

@injectable()
export class MLApiClient {
  private client: AxiosInstance

  constructor(
    @inject('IConfigurationService') private config: IConfigurationService
  ) {
    const mlConfig = this.config.getMarketplaceConfig('mercadolibre')
    
    this.client = axios.create({
      baseURL: mlConfig.api_base_url,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }

  async get(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse> {
    return this.client.get(url, config)
  }

  async post(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse> {
    return this.client.post(url, data, config)
  }

  async put(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse> {
    return this.client.put(url, data, config)
  }

  async delete(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse> {
    return this.client.delete(url, config)
  }
} 