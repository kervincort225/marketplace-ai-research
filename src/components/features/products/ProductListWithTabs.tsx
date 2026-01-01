'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ProductCard } from './ProductCard'
import { GroupedProductCard } from './GroupedProductCard'
import { ProductFilters } from './ProductFilters'
import { UniversalMetrics } from '@/components/features/dashboard/UniversalMetrics'
import { productsService } from '@/services/productsService'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { useProductFilters } from '@/hooks/useProductFilters'
import { groupProductsByKey } from '@/lib/utils/productGrouping'
import { Modal } from '@/components/ui'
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
  onRefresh?: () => void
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
  onProductPermanentDelete,
  onRefresh
}: ProductListProps) {

  // 🎯 Estado de tab activo
  const [activeTab, setActiveTab] = useState<TabType>('products')
  const router = useRouter()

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

  // 🛠️ Estado para Modal Personalizado (Mejor UX)
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    children: React.ReactNode;
    variant?: 'info' | 'danger' | 'success' | 'warning';
    onConfirm?: () => void;
    confirmText?: string;
    cancelText?: string;
    loading?: boolean;
  }>({
    isOpen: false,
    title: '',
    children: null,
  })

  const closeModal = () => setModalConfig(prev => ({ ...prev, isOpen: false }))

  const showNotification = (title: string, message: string, variant: 'info' | 'success' | 'warning' | 'error' = 'info', onConfirm?: () => void) => {
    setModalConfig({
      isOpen: true,
      title,
      children: <p>{message}</p>,
      variant: variant === 'error' ? 'danger' : variant,
      confirmText: 'Aceptar',
      onConfirm: () => {
        closeModal()
        if (onConfirm) onConfirm()
      }
    })
  }

  // 📦 Agrupar productos cuando esté en modo agrupado
  const groupedProducts = viewMode === 'grouped'
    ? groupProductsByKey(filteredProducts)
    : []

  // 🔄 Handler para sincronizar producto a marketplace faltante
  const handleSyncToMarketplace = async (group: GroupedProduct, targetMarketplace: string) => {
    try {
      console.log('🔄 Sincronizando producto a', targetMarketplace, group)

      // Encontrar el producto original para obtener los datos completos
      const sourceProduct = products.find(p =>
        group.marketplaces.some(m => m.id === p.id)
      )

      if (!sourceProduct) {
        throw new Error('No se encontró el producto origen')
      }

      // Inteligencia para categorías de Mercado Libre
      let targetCategoryId = sourceProduct.category_id || 'MLC1953'

      // Si la categoría no parece un código de ML (ej: 'General' de Shopify)
      if (!targetCategoryId.startsWith('ML')) {
        const titleLower = sourceProduct.title.toLowerCase()

        // Inteligencia Artificial: Predecir categoría real usando API de MercadoLibre
        console.log(`🧠 Prediciendo categoría para: "${sourceProduct.title}"...`)
        const predictedCategory = await productsService.predictCategory(sourceProduct.title)

        if (predictedCategory) {
          targetCategoryId = predictedCategory
          console.log(`✅ Categoría predicha por IA: ${targetCategoryId}`)
        } else {
          // Fallback manual si falla la predicción
          const titleLower = sourceProduct.title.toLowerCase()

          if (titleLower.includes('mueble') || titleLower.includes('mesa') || titleLower.includes('silla') || titleLower.includes('sofa')) {
            targetCategoryId = 'MLC440090' // Hogar, Muebles y Jardín > Muebles del Hogar > Otros (Leaf Category Chile)
          } else if (titleLower.includes('celular') || titleLower.includes('iphone') || titleLower.includes('phone')) {
            targetCategoryId = 'MLC1055' // Celulares y Smartphones
          } else if (titleLower.includes('notebook') || titleLower.includes('laptop') || titleLower.includes('computador')) {
            targetCategoryId = 'MLC1652' // Notebooks
          } else {
            targetCategoryId = 'MLC1953' // Otras categorías (Genérico)
          }
          console.log(`⚠️ Predicción falló. Usando categoría mapeada manualmente: "${targetCategoryId}"`)
        }
      }

      // Asegurar que haya al menos una imagen (ML lo requiere)
      let pictures = sourceProduct.pictures?.map(p => typeof p === 'string' ? p : p.source) || []
      if (pictures.length === 0) {
        // Imagen elegante de respaldo para que no falle la validación
        pictures = ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=800']
        console.log('📸 No pictures found, using elegant fallback image')
      }

      // Preparar DTO para la creación
      const productDto = {
        title: sourceProduct.title,
        sku: sourceProduct.sku,
        category_id: targetCategoryId,
        price: sourceProduct.price,
        currency_id: sourceProduct.currency_id || 'CLP',
        available_quantity: sourceProduct.available_quantity,
        condition: sourceProduct.condition || 'new',
        listing_type_id: 'gold_special', // Default premium listing
        description: sourceProduct.description || sourceProduct.title,
        pictures: pictures
      }

      const result = await productsService.syncProduct(productDto, [targetMarketplace])

      if (result.success) {
        showNotification(
          'Sincronización Exitosa',
          `"${group.title}" se ha sincronizado correctamente a ${targetMarketplace === 'mercadolibre' ? 'MercadoLibre' : 'Shopify'}.`,
          'success',
          () => {
            if (onRefresh) onRefresh()
          }
        )
      } else {
        const error = result.results.find((r: any) => !r.success)?.error
        showNotification('Error de Sincronización', error || 'Error desconocido', 'error')
      }
    } catch (err: any) {
      console.error('❌ Error en sync:', err)
      showNotification('Error inesperado', err.message, 'error')
    }
  }

  const handleDeleteFromMarketplace = (marketplaceId: string, marketplace: string) => {
    const marketplaceName = marketplace === 'mercadolibre' ? 'MercadoLibre' : 'Shopify'

    setModalConfig({
      isOpen: true,
      title: 'Confirmar Eliminación',
      variant: 'danger',
      confirmText: 'Eliminar Producto',
      cancelText: 'Cancelar',
      children: (
        <div className="space-y-2">
          <p>¿Estás seguro de que deseas eliminar permanentemente este producto de <strong>{marketplaceName}</strong>?</p>
          <p className="text-slate-500 text-xs mt-2">Esta acción cerrará la publicación directamente en el marketplace y no se puede deshacer.</p>
        </div>
      ),
      onConfirm: async () => {
        setModalConfig(prev => ({ ...prev, loading: true }))
        try {
          const sessionData = JSON.parse(sessionStorage.getItem('ml_session') || '{}')
          const response = await fetch(`/api/products/${marketplaceId}?marketplace=${marketplace}&accessToken=${sessionData.access_token}`, {
            method: 'DELETE'
          })

          if (!response.ok) {
            const data = await response.json()
            throw new Error(data.error || 'Error al eliminar el producto')
          }

          closeModal()
          // Pequeño delay para que el modal se cierre antes del refresh o mostrar éxito
          setTimeout(() => {
            showNotification('Éxito', 'Producto eliminado correctamente', 'success')
            if (onRefresh) onRefresh()
          }, 300)
        } catch (err: any) {
          console.error('❌ Error eliminando:', err)
          setModalConfig(prev => ({ ...prev, loading: false }))
          showNotification('Error', err.message, 'error')
        }
      }
    })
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
      {/* 🎯 TABS DE NAVEGACIÓN */}
      <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab('products')}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${activeTab === 'products'
            ? 'bg-white text-slate-900 shadow-sm'
            : 'text-slate-600 hover:text-slate-900'
            }`}
        >
          📦 Mis Productos ({metrics.filteredCount})
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${activeTab === 'inventory'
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
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-bold text-slate-900">
                Mis Productos ({metrics.filteredCount}{hasActiveFilters && ` de ${metrics.totalProducts}`})
              </h2>

              {/* Toggle de vista */}
              <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grouped')}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${viewMode === 'grouped'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                  📦 Agrupados
                </button>
                <button
                  onClick={() => setViewMode('separated')}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${viewMode === 'separated'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                    }`}
                >
                  📋 Separados
                </button>
              </div>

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

          {/* 📦 VISTA AGRUPADA - Un card por producto maestro */}
          {viewMode === 'grouped' && groupedProducts.length > 0 && (
            <div className="space-y-4">
              {groupedProducts.map((group) => (
                <GroupedProductCard
                  key={group.masterKey}
                  group={group}
                  onEdit={(marketplaceId, marketplace) => {
                    console.log('✏️ Editar producto', marketplaceId, 'de', marketplace)
                    router.push(`/products/edit/${marketplaceId}?marketplace=${marketplace}`)
                  }}
                  onDelete={handleDeleteFromMarketplace}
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
      )}

      {/* 🚀 Modal de Confirmación y Notificación Personalizado */}
      <Modal
        {...modalConfig}
        onClose={closeModal}
      />
    </div>
  )
}
