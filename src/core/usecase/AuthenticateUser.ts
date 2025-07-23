import { injectable, inject } from 'tsyringe'
import type { IMarketplaceAdapter } from '@/core/domain/interfaces'
import type { AuthToken, User } from '@/core/domain/types'

export interface AuthenticateUserRequest {
  code: string
  marketplace: string
}

export interface AuthenticateUserResponse {
  user: User
  tokens: AuthToken
}

@injectable()
export class AuthenticateUser {
  constructor(
    @inject('IMarketplaceAdapter') private marketplaceAdapter: IMarketplaceAdapter
  ) {}

  async execute(request: AuthenticateUserRequest): Promise<AuthenticateUserResponse> {
    // 1. Exchange code for tokens
    const tokens = await this.marketplaceAdapter.exchangeCodeForToken(request.code)
    
    // 2. Get user information
    const user = await this.marketplaceAdapter.getUserInfo(tokens.access_token)
    
    return {
      user,
      tokens
    }
  }
} 