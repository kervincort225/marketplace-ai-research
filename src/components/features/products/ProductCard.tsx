'use client'

import { Card } from '@/components/ui/Card'
import { formatPrice } from '@/lib/utils'
import Link from 'next/link'
import { useState } from 'react'

interface ProductCardProps {
  product: {
    id: string
    title: string
    price: number
    currency_id: string
    available_quantity: number
    thumbnail?: string
    permalink?: string
    status?: string
  }
  onDelete?: (id: string) => void
  onPermanentDelete?: (id: string) => void
}

export function ProductCard({ product, onDelete, onPermanentDelete }: ProductCardProps) {
  const [deleting, setDeleting] = useState(false)
  const [permanentDeleting, setPermanentDeleting] = useState(false)

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de pausar este producto?')) return
    
    setDeleting(true)
    try {
      const sessionData = JSON.parse(sessionStorage.getItem('ml_session') || '{}')
      const response = await fetch(`/api/products/${id}?accessToken=${sessionData.access_token}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'paused' })
      })
      
      if (!response.ok) throw new Error('Error al pausar producto')
      
      if (onDelete) onDelete(id)
    } catch (error) {
      console.error('Error:', error)
      alert('Error al pausar el producto')
    } finally {
      setDeleting(false)
    }
  }

  const handlePermanentDelete = async (id: string) => {
    if (!confirm('⚠️ ¿Estás seguro de ELIMINAR permanentemente este producto?\n\nEsta acción cerrará la publicación en MercadoLibre y no se puede deshacer.')) return
    
    console.log('🗑️ FRONTEND - Iniciando eliminación permanente de:', id)
    setPermanentDeleting(true)
    try {
      const sessionData = JSON.parse(sessionStorage.getItem('ml_session') || '{}')
      console.log('🔑 FRONTEND - Token obtenido:', sessionData.access_token ? `${sessionData.access_token.substring(0, 20)}...` : 'NO TOKEN')
      
      const url = `/api/products/${id}?accessToken=${sessionData.access_token}`
      console.log('📤 FRONTEND - Haciendo DELETE a:', url)
      
      const response = await fetch(url, {
        method: 'DELETE'
      })
      
      console.log('📥 FRONTEND - Respuesta recibida:', response.status, response.statusText)
      
      const responseData = await response.json()
      console.log('📄 FRONTEND - Datos de respuesta:', responseData)
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${responseData.error || 'Error al eliminar producto'}`)
      }
      
      console.log('✅ FRONTEND - Eliminación exitosa, llamando callback')
      if (onPermanentDelete) onPermanentDelete(id)
    } catch (error: any) {
      console.error('❌ FRONTEND - Error completo:', error)
      alert(`Error al eliminar el producto: ${error.message}`)
    } finally {
      setPermanentDeleting(false)
    }
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all">
      {product.thumbnail && (
        <div className="w-full aspect-[4/3] overflow-hidden bg-slate-100">
          <img
            src={product.thumbnail}
            alt={product.title}
            className="h-48 w-full object-cover object-center"
          />
        </div>
      )}
      <div className="p-4">
        <h3 className="text-sm font-medium text-slate-900 line-clamp-2">
          {product.title}
        </h3>
        <div className="mt-2 flex items-baseline justify-between">
          <p className="text-lg font-semibold text-slate-900">
            {formatPrice(product.price, product.currency_id)}
          </p>
          <p className="text-xs text-slate-500">
            Stock: {product.available_quantity}
          </p>
        </div>
        {product.status && (
          <div className="mt-2">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              product.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'
            }`}>
              {product.status === 'active' ? 'Activo' : 'Inactivo'}
            </span>
          </div>
        )}
        
        {/* BOTONES DE ACCIÓN */}
        <div className="mt-4 space-y-2">
          <Link
            href={`/products/edit/${product.id}`}
            className="w-full bg-indigo-600 text-white text-center py-2 px-4 rounded-xl hover:bg-indigo-700 transition-all text-sm font-medium block shadow-sm hover:shadow-md"
          >
            ✏️ Editar
          </Link>
          
          <div className="flex space-x-2">
            <button
              onClick={() => handleDelete(product.id)}
              disabled={deleting || permanentDeleting}
              className="flex-1 bg-amber-600 text-white py-2 px-4 rounded-xl hover:bg-amber-700 transition-all text-sm font-medium disabled:opacity-50 shadow-sm hover:shadow-md"
            >
              {deleting ? '⏳ Pausando...' : '⏸️ Pausar'}
            </button>
            
            <button
              onClick={() => handlePermanentDelete(product.id)}
              disabled={deleting || permanentDeleting}
              className="flex-1 bg-rose-600 text-white py-2 px-4 rounded-xl hover:bg-rose-700 transition-all text-sm font-medium disabled:opacity-50 shadow-sm hover:shadow-md"
            >
              {permanentDeleting ? '⏳ Eliminando...' : '🗑️ Eliminar'}
            </button>
          </div>
        </div>
        
        {product.permalink && (
          <div className="mt-2">
            <a
              href={product.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-indigo-600 hover:underline"
            >
              Ver en MercadoLibre →
            </a>
          </div>
        )}
      </div>
    </Card>
  )
}