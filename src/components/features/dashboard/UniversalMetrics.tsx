'use client'

import { formatPrice } from '@/lib/utils'

// 🌟 MÉTRICAS UNIVERSALES - Funcionan para cualquier marketplace
interface UniversalMetricsProps {
  metrics: {
    totalProducts: number
    filteredCount: number
    activeCount: number
    pausedCount: number
    closedCount: number
    totalValue: number
    averagePrice: number
    lowStockCount: number
  }
  isFiltered: boolean
}

export function UniversalMetrics({ metrics, isFiltered }: UniversalMetricsProps) {
  
  const metricCards = [
    {
      title: 'Total Productos',
      value: isFiltered ? metrics.filteredCount : metrics.totalProducts,
      subtitle: isFiltered ? `de ${metrics.totalProducts} total` : 'en total',
      icon: '📦',
      color: 'blue',
      trend: metrics.totalProducts > 0 ? 'stable' : 'neutral'
    },
    {
      title: 'Productos Activos',
      value: metrics.activeCount,
      subtitle: `${((metrics.activeCount / Math.max(metrics.totalProducts, 1)) * 100).toFixed(0)}% del total`,
      icon: '✅',
      color: 'green',
      trend: metrics.activeCount > metrics.pausedCount ? 'up' : 'stable'
    },
    {
      title: 'Valor Inventario',
      value: formatPrice(metrics.totalValue),
      subtitle: `Promedio ${formatPrice(metrics.averagePrice)}`,
      icon: '💰',
      color: 'purple',
      trend: metrics.totalValue > 0 ? 'up' : 'neutral'
    },
    {
      title: 'Stock Bajo',
      value: metrics.lowStockCount,
      subtitle: metrics.lowStockCount > 0 ? 'requieren atención' : 'todo en orden',
      icon: metrics.lowStockCount > 0 ? '⚠️' : '🎯',
      color: metrics.lowStockCount > 0 ? 'red' : 'green',
      trend: metrics.lowStockCount > 0 ? 'warning' : 'good'
    }
  ]

  const getColorClasses = (color: string, trend: string) => {
    const baseClasses = 'bg-white rounded-lg shadow-sm border'
    
    switch (trend) {
      case 'warning':
        return `${baseClasses} border-red-200 bg-red-50`
      case 'good':
        return `${baseClasses} border-green-200`
      case 'up':
        return `${baseClasses} border-green-200`
      default:
        return `${baseClasses} border-gray-200`
    }
  }

  const getTextColorClasses = (color: string, trend: string) => {
    switch (trend) {
      case 'warning':
        return 'text-red-900'
      case 'good':
        return 'text-green-900'
      case 'up':
        return 'text-green-900'
      default:
        return 'text-gray-900'
    }
  }

  return (
    <div className="mb-6">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center">
          📊 Resumen del Inventario
          {isFiltered && (
            <span className="ml-2 text-sm text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
              Vista filtrada
            </span>
          )}
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Métricas universales que funcionan en cualquier marketplace
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricCards.map((metric) => (
          <div
            key={metric.title}
            className={getColorClasses(metric.color, metric.trend)}
          >
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600">
                    {metric.title}
                  </p>
                  <p className={`text-2xl font-bold ${getTextColorClasses(metric.color, metric.trend)}`}>
                    {metric.value}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {metric.subtitle}
                  </p>
                </div>
                <div className="text-3xl ml-4">
                  {metric.icon}
                </div>
              </div>

              {/* Indicador de tendencia */}
              {metric.trend === 'warning' && (
                <div className="mt-4 p-2 bg-red-100 rounded-md">
                  <p className="text-xs text-red-700 font-medium">
                    💡 Considera reponer stock pronto
                  </p>
                </div>
              )}
              
              {metric.trend === 'good' && metric.title === 'Stock Bajo' && (
                <div className="mt-4 p-2 bg-green-100 rounded-md">
                  <p className="text-xs text-green-700 font-medium">
                    ✨ Inventario bien gestionado
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Estados detallados */}
      <div className="mt-4 bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Distribución por Estado</h3>
        <div className="flex space-x-6 text-sm">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-400 rounded-full mr-2"></div>
            <span className="text-gray-600">Activos: </span>
            <span className="font-medium ml-1">{metrics.activeCount}</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-yellow-400 rounded-full mr-2"></div>
            <span className="text-gray-600">Pausados: </span>
            <span className="font-medium ml-1">{metrics.pausedCount}</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-gray-400 rounded-full mr-2"></div>
            <span className="text-gray-600">Cerrados: </span>
            <span className="font-medium ml-1">{metrics.closedCount}</span>
          </div>
        </div>
      </div>
    </div>
  )
}