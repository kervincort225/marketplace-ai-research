'use client'

import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import type { Product } from '@/core/domain/types'
import { formatPrice } from '@/lib/utils'

interface ProductCardProps {
  product: Product
  onEdit?: (product: Product) => void
  onView?: (product: Product) => void
}

export function ProductCard({ product, onEdit, onView }: ProductCardProps) {
  const mainImage = product.pictures?.[0]?.source || 'https://via.placeholder.com/300x200/cccccc/666666?text=Producto'
  const condition = product.condition === 'new' ? 'Nuevo' : 
                   product.condition === 'used' ? 'Usado' : 'No especificado'

  return (
    <Card className="group hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="p-0">
        <div className="relative overflow-hidden rounded-t-lg">
          <img
            src={mainImage}
            alt={product.title}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
            onError={(e) => {
              e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjY2NjIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNiIgZmlsbD0iIzY2NiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlbiBubyBkaXNwb25pYmxlPC90ZXh0Pjwvc3ZnPg=='
            }}
          />
          <div className="absolute top-2 right-2">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
              product.available_quantity > 0 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              Stock: {product.available_quantity}
            </span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-4">
        <div className="space-y-2">
          <h3 className="font-semibold text-gray-900 line-clamp-2 min-h-[3rem]">
            {product.title}
          </h3>
          
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-green-600">
              ${(product.price || 0).toLocaleString('es-CL')}
            </span>
            <span className="text-sm text-gray-500">
              {condition}
            </span>
          </div>
          
          {product.id && (
            <p className="text-xs text-gray-400 font-mono">
              ID: {product.id}
            </p>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0 space-x-2">
        {onView && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onView(product)}
            className="flex-1"
          >
            Ver detalles
          </Button>
        )}
        {onEdit && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onEdit(product)}
            className="flex-1"
          >
            Editar
          </Button>
        )}
      </CardFooter>
    </Card>
  )
} 