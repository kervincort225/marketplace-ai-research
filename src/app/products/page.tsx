'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { ProductListWithTabs } from '@/components/features/products/ProductListWithTabs'
import { productsService } from '@/services/productsService'
import type { Product } from '@/core/domain/types'
import type { ProductsResponse } from '@/services/productsService'

export default function ProductsPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading, login } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>('')

  const loadProducts = async () => {
    try {
      setIsLoading(true)
      setError('')

      console.log('🔄 Cargando productos...')
      const response: ProductsResponse = await productsService.getUserProducts()

      setProducts(response.products)
      console.log('✅ Productos cargados:', response.totalProducts)

    } catch (err: any) {
      console.error('❌ Error cargando productos:', err)
      setError(err.message || 'Error desconocido')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      loadProducts()
    } else if (!authLoading && !isAuthenticated) {
      setIsLoading(false)
    }
  }, [isAuthenticated, authLoading])

  const handleProductEdit = (product: Product) => {
    console.log('✏️ Editar producto:', product.id, 'de', product.marketplace)
    router.push(`/products/edit/${product.id}?marketplace=${product.marketplace || 'mercadolibre'}`)
  }

  const handleProductView = (product: Product) => {
    console.log('👁️ Ver producto:', product.id)
    // TODO: Implementar vista detallada de producto
  }

  const handleCreateProduct = () => {
    console.log('🔗 Navegando a crear producto...')
    router.push('/products/new')
  }

  const handleProductDelete = async (productId: string) => {
    console.log('⏸️ Producto pausado:', productId)
    // Recargar la lista de productos después de pausar
    await loadProducts()
  }

  const handleProductPermanentDelete = async (productId: string) => {
    console.log('🗑️ Producto eliminado permanentemente:', productId)
    // Recargar la lista de productos después de eliminar
    await loadProducts()
  }

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Verificando autenticación...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="mb-8">
            <svg className="mx-auto h-24 w-24 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">
            Autenticación requerida
          </h2>
          <p className="text-slate-600 mb-8">
            Para ver tus productos necesitas conectar tu cuenta de MercadoLibre
          </p>
          <button
            onClick={login}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-xl transition-colors shadow-sm hover:shadow-md"
          >
            Conectar MercadoLibre
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Gestión de Productos</h1>
          <p className="mt-2 text-slate-600">
            Administra tu inventario desde una plataforma unificada
          </p>
          <div className="mt-3 flex items-center space-x-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-ml-yellow text-black ring-1 ring-black/10">
              📱 MercadoLibre
            </span>
            <span className="text-xs text-slate-400">
              + Falabella, Shopify y más próximamente
            </span>
          </div>
        </div>

        <ProductListWithTabs
          products={products}
          isLoading={isLoading}
          error={error}
          onProductEdit={handleProductEdit}
          onProductView={handleProductView}
          onCreateProduct={handleCreateProduct}
          onProductDelete={handleProductDelete}
          onProductPermanentDelete={handleProductPermanentDelete}
          onRefresh={loadProducts}
        />
      </div>
    </div>
  )
}