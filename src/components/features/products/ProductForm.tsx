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
    
    try {
      setIsSubmitting(true)
      setError('')
      
      console.log('🚀 Enviando producto con formData:', {
        ...formData,
        pictures: formData.pictures?.map(p => p.substring(0, 50) + '...') || []
      })
      
      const result = await productsService.createProduct(formData)
      
      setSuccess(`¡Producto creado exitosamente! ID: ${result.productId}`)
      
      if (onSuccess) {
        onSuccess(result.productId)
      }
      
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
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
        <p className="text-gray-600">Completa la información para publicar en MercadoLibre</p>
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