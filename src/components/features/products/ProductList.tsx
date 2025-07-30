'use client'

import { ProductCard } from './ProductCard'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/Alert'
import type { Product } from '@/core/domain/types'

interface ProductListProps {
  products: Product[]
  isLoading: boolean
  error?: string
  onProductEdit?: (product: Product) => void
  onProductView?: (product: Product) => void
  onCreateProduct?: () => void
  onProductDelete?: (productId: string) => void
}

export function ProductList({ 
  products, 
  isLoading, 
  error, 
  onProductEdit, 
  onProductView,
  onCreateProduct,
  onProductDelete
}: ProductListProps) {
  
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-gray-600">Cargando productos...</p>
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="error">
        <AlertTitle>Error al cargar productos</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No tienes productos publicados
        </h3>
        <p className="text-gray-600 mb-6">
          Comienza creando tu primer producto en MercadoLibre
        </p>
        <button 
          onClick={onCreateProduct}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >
          Crear primer producto
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">
          Mis Productos ({products.length})
        </h2>
        <button 
          onClick={onCreateProduct}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          + Nuevo Producto
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard
            key={product.id || `product-${Math.random()}`}
            product={{
              id: product.id || '',
              title: product.title,
              price: product.price,
              currency_id: product.currency_id,
              available_quantity: product.available_quantity,
              thumbnail: product.pictures?.[0]?.source,
              permalink: product.permalink,
              status: product.status
            }}
            onDelete={onProductDelete}
          />
        ))}
      </div>
    </div>
  )
} 