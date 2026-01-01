'use client'

import { useState } from 'react'
import type { GroupedProduct } from '@/lib/utils/productGrouping'
import {
  getMarketplaceName,
  getMarketplaceEmoji,
  getMissingMarketplaces
} from '@/lib/utils/productGrouping'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

interface GroupedProductCardProps {
  group: GroupedProduct
  onEdit?: (marketplaceId: string, marketplace: string) => void
  onDelete?: (marketplaceId: string, marketplace: string) => void
  onSync?: (group: GroupedProduct, targetMarketplace: string) => void
}

export function GroupedProductCard({
  group,
  onEdit,
  onDelete,
  onSync
}: GroupedProductCardProps) {
  const [syncing, setSyncing] = useState(false)
  const missingMarketplaces = getMissingMarketplaces(group)

  const handleSync = async (marketplace: string) => {
    setSyncing(true)
    try {
      await onSync?.(group, marketplace)
    } finally {
      setSyncing(false)
    }
  }

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <div className="flex gap-4">
        {/* Imagen del producto */}
        {group.thumbnail ? (
          <img
            src={group.thumbnail}
            alt={group.title}
            onError={(e) => {
              const target = e.target as HTMLImageElement
              target.onerror = null // Prevent infinite loop
              target.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=300'
            }}
            className="w-24 h-24 object-cover rounded-xl flex-shrink-0 shadow-sm border border-slate-100"
          />
        ) : (
          <div className="w-24 h-24 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-gray-400 text-sm">Sin imagen</span>
          </div>
        )}

        {/* Información del producto */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-lg mb-2 truncate">{group.title}</h3>

          {/* Precio y stock total */}
          <div className="flex items-center gap-4 mb-3">
            <span className="text-2xl font-bold text-green-600">
              {group.currency_id} ${group.price.toLocaleString()}
            </span>
            <span className="text-sm text-gray-600">
              Stock total: <span className="font-semibold">{group.totalStock}</span>
            </span>
          </div>

          {/* Badges de marketplaces activos */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {group.marketplaces.map((marketplace, index) => (
                <div
                  key={`${marketplace.name}-${index}`}
                  className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <span className="text-lg">
                    {getMarketplaceEmoji(marketplace.name)}
                  </span>
                  <div className="text-sm">
                    <span className="font-medium">
                      {getMarketplaceName(marketplace.name)}
                    </span>
                    <span className="text-gray-600 ml-2">
                      Stock: {marketplace.stock}
                    </span>
                    {marketplace.status && (
                      <span className="ml-2">
                        {marketplace.status === 'active' ? (
                          <span className="text-green-600">● Activo</span>
                        ) : (
                          <span className="text-gray-500">● {marketplace.status}</span>
                        )}
                      </span>
                    )}
                  </div>
                  {marketplace.permalink && (
                    <a
                      href={marketplace.permalink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 text-indigo-600 hover:text-indigo-800 text-sm font-medium flex items-center gap-1"
                    >
                      Ver ↗
                    </a>
                  )}
                  {onEdit && (
                    <button
                      onClick={() => onEdit(marketplace.id, marketplace.name)}
                      className="ml-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Editar
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => onDelete(marketplace.id, marketplace.name)}
                      className="ml-2 text-rose-600 hover:text-rose-800 text-sm font-medium"
                    >
                      Eliminar
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Botones para sincronizar a marketplaces faltantes */}
            {missingMarketplaces.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
                <span className="text-sm text-gray-600 self-center">
                  Sincronizar a:
                </span>
                {missingMarketplaces.map((marketplace) => (
                  <Button
                    key={marketplace}
                    variant="secondary"
                    size="sm"
                    onClick={() => handleSync(marketplace)}
                    disabled={syncing}
                    className="text-sm"
                  >
                    {syncing ? (
                      <>⏳ Sincronizando...</>
                    ) : (
                      <>
                        {getMarketplaceEmoji(marketplace)}{' '}
                        {getMarketplaceName(marketplace)}
                      </>
                    )}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}
