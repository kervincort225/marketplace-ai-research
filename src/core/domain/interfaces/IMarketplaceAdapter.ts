import { AuthToken, Product, Order, Category } from '../types'

/**
 * Interface para adaptadores de marketplace (Port en Einar)
 * Define el contrato que deben implementar todos los marketplaces
 */
export interface IMarketplaceAdapter {
  // Authentication
  generateAuthUrl(state?: string): string
  exchangeCodeForToken(code: string): Promise<AuthToken>
  refreshToken(refreshToken: string): Promise<AuthToken>
  
  // User Management
  getUserInfo(accessToken: string): Promise<any>
  
  // Categories
  getCategories(siteId?: string): Promise<Category[]>
  getCategoryDetails(categoryId: string): Promise<Category>
  
  // Products
  createProduct(product: Product, accessToken: string): Promise<string>
  updateProduct(productId: string, product: Partial<Product>, accessToken: string): Promise<void>
  deleteProduct(productId: string, accessToken: string): Promise<void>
  getProduct(productId: string, accessToken?: string): Promise<Product | null>
  getUserProducts(userId: number, accessToken: string): Promise<Product[]>
  updateStock(productId: string, quantity: number, accessToken: string): Promise<void>
  
  // Orders
  getOrders(accessToken: string): Promise<Order[]>
  getOrder(orderId: string, accessToken: string): Promise<Order | null>
  
  // Images
  uploadImage(file: File, accessToken: string): Promise<string>
  
  // Utility
  getSiteFromCountry(countryId: string): string
  formatPrice(price: number, currencyId: string): string
} 