'use client'

import { useState } from 'react'
import { ProductCard } from './ProductCard'
import { ProductFilters } from './ProductFilters'
import { UniversalMetrics } from '@/components/features/dashboard/UniversalMetrics'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/Alert'
import { useProductFilters } from '@/hooks/useProductFilters'
import type { Product } from '@/core/domain/types'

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

type TabType = 'inventory' | 'products'

export function ProductListWithTabs({ 
  products, 
  isLoading, 
  error, 
  onProductEdit, 
  onProductView,
  onCreateProduct,
  onProductDelete,
  onProductPermanentDelete
}: ProductListProps) {
  
  // 🎯 Estado de tab activo
  const [activeTab, setActiveTab] = useState<TabType>('products')
  
  // 🌟 HOOK UNIVERSAL para filtros y métricas
  const { 
    filters, 
    filteredProducts, 
    metrics, 
    updateFilters, 
    hasActiveFilters 
  } = useProductFilters(products)
  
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
      {/* 🎯 TABS DE NAVEGACIÓN */}
      <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab('products')}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'products'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          📦 Mis Productos ({metrics.filteredCount})
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'inventory'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          🌟 Inventario Universal
        </button>
      </div>

      {/* 🎯 CONTENIDO SEGÚN TAB ACTIVO */}
      {activeTab === 'inventory' && (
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

          {/* Explicación del Inventario Universal */}
          <div className="bg-gradient-to-r from-indigo-50 to-emerald-50 p-6 rounded-xl border border-indigo-100">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              🌟 ¿Qué es el Inventario Universal?
            </h3>
            <p className="text-slate-600 mb-4">
              Una vista unificada que funciona para cualquier marketplace. Las métricas y filtros 
              que ves aquí son universales y funcionarán igual cuando conectes Falabella, Shopify, Amazon, etc.
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white/60 p-4 rounded-lg">
                <div className="text-indigo-600 font-semibold">📱 MercadoLibre</div>
                <div className="text-sm text-slate-600">Conectado</div>
              </div>
              <div className="bg-white/60 p-4 rounded-lg opacity-60">
                <div className="text-slate-400 font-semibold">🏪 Falabella</div>
                <div className="text-sm text-slate-400">Próximamente</div>
              </div>
              <div className="bg-white/60 p-4 rounded-lg opacity-60">
                <div className="text-slate-400 font-semibold">🛒 Shopify</div>
                <div className="text-sm text-slate-400">Próximamente</div>
              </div>
            </div>
          </div>

          {/* Preview de productos con métricas */}
          {filteredProducts.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-4">
                Vista previa de productos filtrados
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredProducts.slice(0, 8).map((product) => (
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
                    onPermanentDelete={onProductPermanentDelete}
                  />
                ))}
              </div>
              {filteredProducts.length > 8 && (
                <div className="text-center mt-4">
                  <button
                    onClick={() => setActiveTab('products')}
                    className="text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    Ver todos los productos ({filteredProducts.length - 8} más) →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'products' && (
        <div className="space-y-6">
          {/* 🔍 FILTROS SIMPLIFICADOS PARA PRODUCTOS */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h2 className="text-2xl font-bold text-slate-900">
                Mis Productos ({metrics.filteredCount}{hasActiveFilters && ` de ${metrics.totalProducts}`})
              </h2>
              {hasActiveFilters && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                  Filtros activos
                </span>
              )}
            </div>
            <button 
              onClick={onCreateProduct}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-medium transition-colors shadow-sm hover:shadow-md"
            >
              + Nuevo Producto
            </button>
          </div>

          {/* 🔍 FILTROS COMPACTOS */}
          <ProductFilters
            filters={filters}
            onFiltersChange={updateFilters}
            totalProducts={metrics.totalProducts}
            filteredCount={metrics.filteredCount}
            compact={true}
          />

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
          
          {/* Grid de productos filtrados */}
          {filteredProducts.length > 0 && (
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
                  onDelete={onProductDelete}
                  onPermanentDelete={onProductPermanentDelete}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
