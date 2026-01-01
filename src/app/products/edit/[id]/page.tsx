'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Alert } from '@/components/ui/Alert'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ImageUpload } from '@/components/ui/ImageUpload'

interface EditProductPageProps {
  params: {
    id: string
  }
}

export default function EditProductPage({ params }: EditProductPageProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const marketplace = searchParams.get('marketplace') || 'mercadolibre'

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [product, setProduct] = useState({
    title: '',
    price: 0,
    available_quantity: 0,
    description: '',
    pictures: [] as string[]
  })

  useEffect(() => {
    fetchProduct()
  }, [params.id])

  const fetchProduct = async () => {
    try {
      // Obtener auth data de sessionStorage (solo necesario para MercadoLibre)
      const authData = JSON.parse(sessionStorage.getItem('ml_session') || '{}')
      const accessToken = authData.access_token || ''

      if (!accessToken && marketplace === 'mercadolibre') {
        console.error('No hay token de acceso para MercadoLibre')
        setError('No hay sesión de MercadoLibre activa. Por favor, conecta tu cuenta.')
        setLoading(false)
        return
      }

      const response = await fetch(`/api/products/${params.id}?accessToken=${accessToken}&marketplace=${marketplace}`)
      if (!response.ok) throw new Error('Error al cargar producto')
      const data = await response.json()
      setProduct({
        title: data.title,
        price: data.price,
        available_quantity: data.available_quantity,
        description: data.description || '',
        pictures: data.pictures?.map((p: any) => typeof p === 'string' ? p : p.source) || []
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      // Obtener auth data de sessionStorage (solo necesario para MercadoLibre)
      const authData = JSON.parse(sessionStorage.getItem('ml_session') || '{}')
      const accessToken = authData.access_token || ''

      if (!accessToken && marketplace === 'mercadolibre') {
        setError('No hay sesión de MercadoLibre activa')
        setSaving(false)
        return
      }

      const response = await fetch(`/api/products/${params.id}?accessToken=${accessToken}&marketplace=${marketplace}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      })

      if (!response.ok) throw new Error('Error al actualizar producto')

      router.push('/products')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="min-h-[40vh] flex items-center justify-center"><LoadingSpinner /></div>

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6 text-slate-900">Editar Producto</h1>

      {error && (
        <>
          <Alert variant="error" className="mb-4">
            {error}
          </Alert>
          {error.includes('sesión') && (
            <Button
              onClick={() => router.push('/products')}
              variant="outline"
              className="mb-4"
            >
              Volver a productos
            </Button>
          )}
        </>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2 text-slate-700">
            Título del producto
          </label>
          <input
            type="text"
            value={product.title}
            onChange={(e) => setProduct({ ...product, title: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-slate-700">
            Precio
          </label>
          <input
            type="number"
            value={product.price}
            onChange={(e) => setProduct({ ...product, price: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
            min="0"
            step="0.01"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-slate-700">
            Stock disponible
          </label>
          <input
            type="number"
            value={product.available_quantity}
            onChange={(e) => setProduct({ ...product, available_quantity: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
            min="0"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-slate-700">
            Descripción
          </label>
          <textarea
            value={product.description}
            onChange={(e) => setProduct({ ...product, description: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows={4}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-slate-700">
            Imágenes del Producto
          </label>
          <ImageUpload
            images={product.pictures}
            onImagesChange={(images) => setProduct({ ...product, pictures: images })}
            showMLRequirements={marketplace === 'mercadolibre'}
            className="mb-6"
          />
        </div>

        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            disabled={saving}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700"
          >
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push('/products')}
            className="flex-1"
          >
            Cancelar
          </Button>
        </div>
      </form>
    </div>
  )
}