'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/Alert'
import { ImageUpload } from '@/components/ui/ImageUpload'
import type { CreateProductDTO, Category } from '@/core/domain/types'
import { categoriesService } from '@/services/categoriesService'
import { productsService } from '@/services/productsService'

interface ProductFormProps {
  onSuccess?: (productId: string) => void
  onCancel?: () => void
}

export function ProductForm({ onSuccess, onCancel }: ProductFormProps) {
  const [formData, setFormData] = useState<CreateProductDTO>({
    title: '',
    category_id: '',
    price: 0,
    currency_id: 'CLP', // Mantenemos en frontend para compatibilidad
    available_quantity: 1,
    condition: 'new',
    listing_type_id: 'bronze', // Básico sin requerir imágenes
    description: '',
    pictures: []
  })

  const [selectedMarketplaces, setSelectedMarketplaces] = useState<string[]>(['mercadolibre'])
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoadingCategories, setIsLoadingCategories] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<string>('')

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      setIsLoadingCategories(true)

      // Intentar cargar desde API primero
      try {
        const cats = await categoriesService.getCategories('MLC')
        setCategories(cats)
      } catch (apiError) {
        console.warn('API categories failed, using fallback categories')

        // Usar categorías comunes como fallback
        const fallbackCategories: Category[] = [
          { id: 'MLC1055', name: 'Celulares y Teléfonos' },
          { id: 'MLC1002', name: 'Electrónica, Audio y Video' },
          { id: 'MLC1144', name: 'Consolas y Videojuegos' },
          { id: 'MLC1039', name: 'Cámaras y Accesorios' },
          { id: 'MLC1051', name: 'Computación' },
          { id: 'MLC1430', name: 'Ropa y Accesorios' },
          { id: 'MLC1276', name: 'Deportes y Fitness' },
          { id: 'MLC1574', name: 'Hogar, Muebles y Jardín' },
          { id: 'MLC1953', name: 'Libros, Revistas y Comics' },
          { id: 'MLC1071', name: 'Animales y Mascotas' },
          { id: 'MLC1540', name: 'Servicios' },
          { id: 'MLC1459', name: 'Inmuebles' },
          { id: 'MLC1743', name: 'Autos, Motos y Otros' },
          { id: 'MLC1648', name: 'Bebés' },
          { id: 'MLC1367', name: 'Salud y Belleza' },
          { id: 'MLC1384', name: 'Herramientas y Construcción' },
          { id: 'MLC1499', name: 'Industrias y Oficinas' },
          { id: 'MLC1182', name: 'Música, Películas y Series' },
          { id: 'MLC1168', name: 'Instrumentos Musicales' }
        ]
        setCategories(fallbackCategories)
      }

    } catch (err: any) {
      setError(`Error cargando categorías: ${err.message}`)
    } finally {
      setIsLoadingCategories(false)
    }
  }

  const handleInputChange = (field: keyof CreateProductDTO, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    if (selectedMarketplaces.length === 0) {
      setError('Debes seleccionar al menos un marketplace')
      return
    }

    try {
      setIsSubmitting(true)
      setError('')

      console.log('🚀 Enviando producto con formData:', {
        ...formData,
        marketplaces: selectedMarketplaces,
        pictures: formData.pictures?.map(p => p.substring(0, 50) + '...') || []
      })

      // Si solo es MercadoLibre, usar el endpoint antiguo
      if (selectedMarketplaces.length === 1 && selectedMarketplaces[0] === 'mercadolibre') {
        const result = await productsService.createProduct(formData)
        setSuccess(`¡Producto creado exitosamente en MercadoLibre! ID: ${result.productId}`)
        if (onSuccess) {
          onSuccess(result.productId)
        }
      } else {
        // Usar el nuevo endpoint de sync para múltiples marketplaces
        const result = await productsService.syncProduct(formData, selectedMarketplaces)

        const successfulMarketplaces = result.results
          .filter(r => r.success)
          .map(r => r.marketplace)
          .join(', ')

        if (result.success) {
          setSuccess(`¡Producto publicado exitosamente en: ${successfulMarketplaces}!`)
        } else {
          const failedMarketplaces = result.results
            .filter(r => !r.success)
            .map(r => `${r.marketplace}: ${r.error}`)
            .join(', ')
          setError(`Errores en: ${failedMarketplaces}`)
        }

        if (onSuccess && result.results.some(r => r.success)) {
          const firstSuccessId = result.results.find(r => r.success)?.productId
          if (firstSuccessId) {
            onSuccess(firstSuccessId)
          }
        }
      }

    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const toggleMarketplace = (marketplace: string) => {
    setSelectedMarketplaces(prev =>
      prev.includes(marketplace)
        ? prev.filter(m => m !== marketplace)
        : [...prev, marketplace]
    )
  }

  const validateForm = (): boolean => {
    if (!formData.title.trim()) {
      setError('El título es requerido')
      return false
    }
    if (!formData.category_id) {
      setError('La categoría es requerida')
      return false
    }
    if (formData.price <= 0) {
      setError('El precio debe ser mayor a 0')
      return false
    }
    if (formData.available_quantity < 0) {
      setError('La cantidad debe ser 0 o mayor')
      return false
    }
    return true
  }

  if (isLoadingCategories) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Cargando categorías...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Crear Nuevo Producto</CardTitle>
        <p className="text-gray-600">Completa la información para publicar en tus marketplaces</p>
      </CardHeader>

      <CardContent>
        {error && (
          <Alert variant="error" className="mb-6">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert variant="success" className="mb-6">
            <AlertTitle>¡Éxito!</AlertTitle>
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Selección de Marketplaces */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
            <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-3">
              🛒 Publicar en: *
            </label>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center space-x-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={selectedMarketplaces.includes('mercadolibre')}
                  onChange={() => toggleMarketplace('mercadolibre')}
                  className="w-5 h-5 text-yellow-500 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 rounded focus:ring-yellow-500"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-yellow-600 dark:group-hover:text-yellow-400 transition-colors">
                  MercadoLibre 🟡
                </span>
              </label>

              <label className="flex items-center space-x-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={selectedMarketplaces.includes('shopify')}
                  onChange={() => toggleMarketplace('shopify')}
                  className="w-5 h-5 text-green-600 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 rounded focus:ring-green-500"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
                  Shopify 🟢
                </span>
              </label>
            </div>
            {selectedMarketplaces.length === 0 && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-2">
                Selecciona al menos un marketplace
              </p>
            )}
            {selectedMarketplaces.length > 1 && (
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                ✨ Se publicará en {selectedMarketplaces.length} marketplaces simultáneamente
              </p>
            )}
          </div>

          {/* Título */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Título del Producto *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ej: iPhone 15 Pro Max 256GB"
              required
            />
          </div>

          {/* Categoría */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Categoría *
            </label>
            <select
              value={formData.category_id}
              onChange={(e) => handleInputChange('category_id', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Seleccionar categoría</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Precio y Cantidad */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Precio (CLP) *
              </label>
              <input
                type="number"
                value={formData.price || ''}
                onChange={(e) => {
                  const value = e.target.value === '' ? 0 : Number(e.target.value)
                  handleInputChange('price', value)
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="99990"
                min="1"
                step="1"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cantidad *
              </label>
              <input
                type="number"
                value={formData.available_quantity || ''}
                onChange={(e) => {
                  const value = e.target.value === '' ? 0 : Number(e.target.value)
                  handleInputChange('available_quantity', value)
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="1"
                step="1"
                min="0"
                required
              />
            </div>
          </div>

          {/* Condición */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Condición
            </label>
            <select
              value={formData.condition}
              onChange={(e) => handleInputChange('condition', e.target.value as 'new' | 'used' | 'not_specified')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="new">Nuevo</option>
              <option value="used">Usado</option>
              <option value="not_specified">No especificado</option>
            </select>
          </div>

          {/* Marca y Modelo */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Marca
              </label>
              <input
                type="text"
                value={formData.brand || ''}
                onChange={(e) => handleInputChange('brand', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ej: Samsung, Sony, Genérico"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Modelo
              </label>
              <input
                type="text"
                value={formData.model || ''}
                onChange={(e) => handleInputChange('model', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ej: Galaxy S24, PS5, etc."
              />
            </div>
          </div>

          {/* Dimensiones (Opcional, pero recomendado para muebles) */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ancho (cm)
              </label>
              <input
                type="number"
                value={formData.width || ''}
                onChange={(e) => handleInputChange('width', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="40"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Altura (cm)
              </label>
              <input
                type="number"
                value={formData.height || ''}
                onChange={(e) => handleInputChange('height', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="60"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Profundidad (cm)
              </label>
              <input
                type="number"
                value={formData.depth || ''}
                onChange={(e) => handleInputChange('depth', parseFloat(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="35"
              />
            </div>
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descripción
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
              placeholder="Describe tu producto..."
            />
          </div>

          {/* Imágenes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Imágenes del Producto
            </label>
            <ImageUpload
              images={formData.pictures || []}
              onImagesChange={(images) => handleInputChange('pictures', images)}
              maxImages={10}
            />
            <p className="text-sm text-gray-500 mt-1">
              Sube hasta 10 imágenes. La primera será la imagen principal.
            </p>
          </div>

          {/* Botones */}
          <div className="flex gap-4 pt-4">
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="flex-1"
              >
                Cancelar
              </Button>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Creando...
                </>
              ) : (
                'Crear Producto'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
} 