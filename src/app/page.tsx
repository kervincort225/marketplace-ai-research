import { StatsCards } from '@/components/features/dashboard/StatsCards'
import { QuickActions } from '@/components/features/dashboard/QuickActions'
import { QuickStartGuide } from '@/components/features/dashboard/QuickStartGuide'
import type { DashboardStats } from '@/types/frontend'

export default function Home() {
  // Mock data - en el futuro esto vendrá de una API
  const mockStats: DashboardStats = {
    productsPublished: 0,
    totalSales: 0,
    connectedMarketplaces: {
      mercadolibre: false,
      falabella: false,
      ripley: false,
      shopify: false,
      woocommerce: false
    }
  }

  return (
    <main className="container mx-auto px-4 py-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-indigo-700 mb-4">
            Marketplace MVP
          </h1>
          <p className="text-lg md:text-xl text-slate-600">
            Gestiona tus productos en múltiples marketplaces desde un solo lugar
          </p>
        </div>

        {/* Stats Cards */}
        <StatsCards stats={mockStats} className="mb-12" />

        {/* Quick Actions */}
        <QuickActions className="mb-12" />

        {/* Quick Start Guide */}
        <QuickStartGuide />
      </div>
    </main>
  )
}