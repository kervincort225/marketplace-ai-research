'use client'

import { Card } from '@/components/ui/Card'
import { formatPrice } from '@/lib/utils'
import Link from 'next/link'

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
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      {product.thumbnail && (
        <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden bg-gray-200">
          <img
            src={product.thumbnail}
            alt={product.title}
            className="h-48 w-full object-cover object-center"
          />
        </div>
      )}
      <div className="p-4">
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2">
          {product.title}
        </h3>
        <div className="mt-2 flex items-baseline space-x-2">
          <p className="text-lg font-semibold text-gray-900">
            {formatPrice(product.price, product.currency_id)}
          </p>
          <p className="text-sm text-gray-500">
            Stock: {product.available_quantity}
          </p>
        </div>
        {product.status && (
          <div className="mt-2">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              product.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
            }`}>
              {product.status === 'active' ? 'Activo' : 'Inactivo'}
            </span>
          </div>
        )}
        
        {/* BOTONES DE ACCIÓN - NUEVO! */}
        <div className="mt-4 flex space-x-2">
          <Link
            href={`/products/edit/${product.id}`}
            className="flex-1 bg-blue-600 text-white text-center py-2 px-4 rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            ✏️ Editar
          </Link>
          <button
            onClick={() => console.log('Eliminar:', product.id)}
            className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
          >
            🗑️ Eliminar
          </button>
        </div>
        
        {product.permalink && (
          <div className="mt-2">
            <a
              href={product.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 hover:underline"
            >
              Ver en MercadoLibre →
            </a>
          </div>
        )}
      </div>
    </Card>
  )
} 