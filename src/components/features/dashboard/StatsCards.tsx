import { Card, CardContent } from '@/components/ui'
import { ShoppingCartIcon, ChartBarIcon } from '@heroicons/react/24/outline'
import type { DashboardStats } from '@/types/frontend'

interface StatsCardsProps {
  stats: DashboardStats
  className?: string
}

export function StatsCards({ stats, className }: StatsCardsProps) {
  return (
    <div className={`grid md:grid-cols-3 gap-6 ${className}`}>
      <StatCard
        title="Productos Publicados"
        value={stats.productsPublished}
        icon={<ShoppingCartIcon className="h-12 w-12 text-blue-600" />}
        className="text-blue-600"
      />
      
      <StatCard
        title="Ventas Totales"
        value={`$${stats.totalSales.toLocaleString()}`}
        icon={<ChartBarIcon className="h-12 w-12 text-green-500" />}
        className="text-green-500"
      />
      
      <StatCard
        title="MercadoLibre"
        value={stats.connectedMarketplaces.mercadolibre ? "Conectado" : "No conectado"}
        icon={
          <div className="h-12 w-12 bg-yellow-400 rounded-full flex items-center justify-center">
            <span className="text-black font-bold">ML</span>
          </div>
        }
        className={stats.connectedMarketplaces.mercadolibre ? "text-green-600" : "text-gray-600"}
      />
    </div>
  )
}

interface StatCardProps {
  title: string
  value: string | number
  icon: React.ReactNode
  className?: string
}

function StatCard({ title, value, icon, className }: StatCardProps) {
  return (
    <Card className="text-center">
      <CardContent>
        <div className="flex justify-center mb-4">
          {icon}
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {title}
        </h3>
        <p className={`text-3xl font-bold ${className}`}>
          {value}
        </p>
      </CardContent>
    </Card>
  )
} 