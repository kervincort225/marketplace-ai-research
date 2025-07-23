import { User, AuthToken } from '../types'

/**
 * Interface para repositorio de usuarios (Port en Einar)
 */
export interface IUserRepository {
  saveUser(user: User): Promise<void>
  getUserById(id: number): Promise<User | null>
  getUserByToken(accessToken: string): Promise<User | null>
  
  saveAuthTokens(userId: number, tokens: AuthToken): Promise<void>
  getAuthTokens(userId: number): Promise<AuthToken | null>
  updateAuthTokens(userId: number, tokens: AuthToken): Promise<void>
  
  deleteUser(id: number): Promise<void>
  deleteUserTokens(userId: number): Promise<void>
} 