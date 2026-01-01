'use client'

import { Card } from '@/components/ui/Card'
import { formatPrice } from '@/lib/utils'
import Link from 'next/link'
import { useState } from 'react'
import { Modal } from '@/components/ui'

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
  marketplace?: 'mercadolibre' | 'shopify'
  onDelete?: (id: string) => void
  onPermanentDelete?: (id: string) => void
}

export function ProductCard({ product, marketplace, onDelete, onPermanentDelete }: ProductCardProps) {
  const [deleting, setDeleting] = useState(false)
  const [permanentDeleting, setPermanentDeleting] = useState(false)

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

  const showNotification = (title: string, message: string, variant: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    setModalConfig({
      isOpen: true,
      title,
      children: <p>{message}</p>,
      variant: variant === 'error' ? 'danger' : variant,
      confirmText: 'Aceptar',
      onConfirm: closeModal
    })
  }

  const handleDelete = (id: string) => {
    setModalConfig({
      isOpen: true,
      title: 'Pausar publicación',
      variant: 'warning',
      confirmText: 'Sí, pausar',
      cancelText: 'Cancelar',
      children: <p>¿Estás seguro de que deseas pausar este producto? Dejará de estar visible para los compradores temporalmente.</p>,
      onConfirm: async () => {
        setDeleting(true)
        setModalConfig(prev => ({ ...prev, loading: true }))
        try {
          const sessionData = JSON.parse(sessionStorage.getItem('ml_session') || '{}')
          const response = await fetch(`/api/products/${id}?accessToken=${sessionData.access_token}&marketplace=${marketplace || 'mercadolibre'}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'paused' })
          })

          if (!response.ok) throw new Error('Error al pausar producto')

          closeModal()
          if (onDelete) onDelete(id)
        } catch (error: any) {
          console.error('Error:', error)
          setModalConfig(prev => ({ ...prev, loading: false }))
          showNotification('Error', error.message || 'No se pudo pausar el producto', 'error')
        } finally {
          setDeleting(false)
        }
      }
    })
  }

  const handlePermanentDelete = (id: string) => {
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
          <p className="text-slate-500 text-xs mt-2">Esta acción no se puede deshacer y cerrará la publicación inmediatamente.</p>
        </div>
      ),
      onConfirm: async () => {
        setPermanentDeleting(true)
        setModalConfig(prev => ({ ...prev, loading: true }))
        try {
          const sessionData = JSON.parse(sessionStorage.getItem('ml_session') || '{}')
          const url = `/api/products/${id}?accessToken=${sessionData.access_token}&marketplace=${marketplace || 'mercadolibre'}`

          const response = await fetch(url, { method: 'DELETE' })

          if (!response.ok) {
            const responseData = await response.json()
            throw new Error(responseData.error || 'Error al eliminar producto')
          }

          closeModal()
          if (onPermanentDelete) onPermanentDelete(id)
        } catch (error: any) {
          console.error('❌ Error:', error)
          setModalConfig(prev => ({ ...prev, loading: false }))
          showNotification('Error', error.message, 'error')
        } finally {
          setPermanentDeleting(false)
        }
      }
    })
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all">
      {product.thumbnail && (
        <div className="w-full aspect-[4/3] overflow-hidden bg-slate-100">
          <img
            src={product.thumbnail}
            alt={product.title}
            onError={(e) => {
              const target = e.target as HTMLImageElement
              target.onerror = null
              target.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=600'
            }}
            className="h-full w-full object-cover object-center transition-transform hover:scale-105 duration-500"
          />
        </div>
      )}
      <div className="p-4">
        {/* Badge de Marketplace */}
        {marketplace && (
          <div className="mb-3">
            {marketplace === 'mercadolibre' ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-yellow-100 text-yellow-800 border border-yellow-200">
                🟡 MercadoLibre
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-green-100 text-green-800 border border-green-200">
                🟢 Shopify
              </span>
            )}
          </div>
        )}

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
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${product.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'
              }`}>
              {product.status === 'active' ? 'Activo' : 'Inactivo'}
            </span>
          </div>
        )}

        {/* BOTONES DE ACCIÓN */}
        <div className="mt-4 space-y-2">
          <Link
            href={`/products/edit/${product.id}?marketplace=${marketplace || 'mercadolibre'}`}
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

      <Modal {...modalConfig} onClose={closeModal} />
    </Card>
  )
}