'use client'

import { useState } from 'react'
import { ProductCard } from './ProductCard'
import { GroupedProductCard } from './GroupedProductCard'
import { ProductFilters } from './ProductFilters'
import { UniversalMetrics } from '@/components/features/dashboard/UniversalMetrics'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { useProductFilters } from '@/hooks/useProductFilters'
import { groupProductsByKey } from '@/lib/utils/productGrouping'
import type { Product } from '@/core/domain/types'
import type { GroupedProduct } from '@/lib/utils/productGrouping'

interface ProductListProps {
  products: Product[]
  isLoading: boolean
  error?: string
  onProductEdit?: (product: Product) => void
  onProductView?: (product: Product) => void
  onCreateProduct?: () => void
  onProductDelete?: (productId: string) => void
  onProductPermanentDelete?: (productId: string) => void
}

export function ProductList({ 
  products, 
  isLoading, 
  error, 
  onProductEdit, 
  onProductView,
  onCreateProduct,
  onProductDelete,
  onProductPermanentDelete
}: ProductListProps) {
  
  // �️ Toggle entre vista agrupada y separada
  const [viewMode, setViewMode] = useState<'grouped' | 'separated'>('grouped')
  
  // �🌟 HOOK UNIVERSAL para filtros y métricas
  const { 
    filters, 
    filteredProducts, 
    metrics, 
    updateFilters, 
    hasActiveFilters 
  } = useProductFilters(products)

  // 📦 Agrupar productos cuando esté en modo agrupado
  const groupedProducts = viewMode === 'grouped' 
    ? groupProductsByKey(filteredProducts)
    : []

  // 🔄 Handler para sincronizar producto a marketplace faltante
  const handleSyncToMarketplace = async (group: GroupedProduct, targetMarketplace: string) => {
    console.log('🔄 Sincronizando producto a', targetMarketplace, group)
    // TODO: Implementar lógica de sync
    alert(`Sincronizando "${group.title}" a ${targetMarketplace}`)
  }
  
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-slate-600">Cargando productos...</p>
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
        <div className="mx-auto w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-slate-900 mb-2">
          No tienes productos publicados
        </h3>
        <p className="text-slate-600 mb-6">
          Comienza creando tu primer producto en MercadoLibre
        </p>
        <button 
          onClick={onCreateProduct}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-xl font-medium transition-colors shadow-sm hover:shadow-md"
        >
          Crear primer producto
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 📊 MÉTRICAS UNIVERSALES */}
      <UniversalMetrics 
        metrics={metrics} 
        isFiltered={hasActiveFilters} 
      />
      
      {/* 🔍 FILTROS UNIVERSALES */}
      <ProductFilters
        filters={filters}
        onFiltersChange={updateFilters}
        totalProducts={metrics.totalProducts}
        filteredCount={metrics.filteredCount}
      />

      {/* Header con contador dinámico y toggle de vista */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-slate-900">
            Mis Productos ({metrics.filteredCount}{hasActiveFilters && ` de ${metrics.totalProducts}`})
          </h2>
          
          {/* Toggle de vista */}
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grouped')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'grouped'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              📦 Agrupados
            </button>
            <button
              onClick={() => setViewMode('separated')}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'separated'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              📋 Separados
            </button>
          </div>
        </div>
        
        <button 
          onClick={onCreateProduct}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-medium transition-colors shadow-sm hover:shadow-md"
        >
          + Nuevo Producto
        </button>
      </div>

      {/* Mensaje cuando no hay resultados de filtro */}
      {hasActiveFilters && filteredProducts.length === 0 && (
        <div className="text-center py-8">
          <div className="mx-auto w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-slate-900 mb-2">
            No se encontraron productos
          </h3>
          <p className="text-slate-600 mb-4">
            No hay productos que coincidan con los filtros actuales
          </p>
          <button
            onClick={() => updateFilters({ searchText: '', status: 'all', sortBy: 'date', sortOrder: 'desc' })}
            className="text-indigo-600 hover:text-indigo-700 font-medium"
          >
            🔄 Limpiar filtros
          </button>
        </div>
      )}
      
      {/* 📦 VISTA AGRUPADA - Un card por producto maestro */}
      {viewMode === 'grouped' && groupedProducts.length > 0 && (
        <div className="space-y-4">
          {groupedProducts.map((group) => (
            <GroupedProductCard
              key={group.masterKey}
              group={group}
              onEdit={(marketplaceId, marketplace) => {
                console.log('✏️ Editar producto', marketplaceId, 'de', marketplace)
                // TODO: Implementar edición por marketplace
              }}
              onSync={handleSyncToMarketplace}
            />
          ))}
        </div>
      )}

      {/* 📋 VISTA SEPARADA - Grid tradicional */}
      {viewMode === 'separated' && filteredProducts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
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
              marketplace={product.marketplace}
              onDelete={onProductDelete}
              onPermanentDelete={onProductPermanentDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}