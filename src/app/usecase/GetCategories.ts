import { injectable, inject } from 'tsyringe'
import type { IMarketplaceAdapter } from '@/app/domain/interfaces'
import type { Category } from '@/app/domain/types'

export interface GetCategoriesRequest {
  marketplace: string
  siteId?: string
}

export interface GetCategoriesResponse {
  categories: Category[]
}

@injectable()
export class GetCategories {
  constructor(
    @inject('IMarketplaceAdapter') private marketplaceAdapter: IMarketplaceAdapter
  ) {}

  async execute(request: GetCategoriesRequest): Promise<GetCategoriesResponse> {
    const categories = await this.marketplaceAdapter.getCategories(request.siteId)
    
    return {
      categories
    }
  }
} 