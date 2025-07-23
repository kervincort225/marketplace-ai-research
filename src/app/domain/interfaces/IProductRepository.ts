import { Product, CreateProductDTO, UpdateProductDTO } from '../types'

/**
 * Interface para repositorio de productos (Port en Einar)
 */
export interface IProductRepository {
  saveProduct(product: Product): Promise<void>
  getProductById(id: string): Promise<Product | null>
  getProductsByUserId(userId: number): Promise<Product[]>
  
  updateProduct(id: string, updates: UpdateProductDTO): Promise<void>
  updateStock(id: string, quantity: number): Promise<void>
  
  deleteProduct(id: string): Promise<void>
  
  // Sync status tracking
  markAsSynced(productId: string, marketplace: string): Promise<void>
  getUnsyncedProducts(marketplace: string): Promise<Product[]>
} 