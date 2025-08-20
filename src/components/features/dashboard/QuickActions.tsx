import Link from 'next/link'
import { Card, CardContent } from '@/components/ui'
import { AuthButton } from '@/components/features/auth/AuthButton'
import { PlusIcon, CubeIcon } from '@heroicons/react/24/outline'

interface QuickActionsProps {
  className?: string
}

export function QuickActions({ className }: QuickActionsProps) {
  return (
    <div className={`grid md:grid-cols-3 gap-6 ${className}`}>
      <ActionCard
        title="Conectar MercadoLibre"
        description="Conecta tu cuenta de MercadoLibre para comenzar a publicar productos"
        icon={
          <div className="h-12 w-12 bg-ml-yellow rounded-full flex items-center justify-center ring-1 ring-black/10">
            <span className="text-black font-bold">ML</span>
          </div>
        }
        action={<AuthButton />}
      />

      <ActionCard
        title="Ver Productos"
        description="Explora y gestiona todos tus productos publicados"
        icon={<CubeIcon className="h-12 w-12 text-emerald-600" />}
        action={
          <Link href="/products">
            <span className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-xl text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm hover:shadow-md transition-all">
              Ver Productos
            </span>
          </Link>
        }
      />

      <ActionCard
        title="Crear Producto"
        description="Publica un nuevo producto en tus marketplaces conectados"
        icon={<PlusIcon className="h-12 w-12 text-indigo-600" />}
        action={
          <Link href="/products/new">
            <span className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm hover:shadow-md transition-all">
              Crear Producto
            </span>
          </Link>
        }
      />
    </div>
  )
}

interface ActionCardProps {
  title: string
  description: string
  icon: React.ReactNode
  action: React.ReactNode
}

function ActionCard({ title, description, icon, action }: ActionCardProps) {
  return (
    <Card hover>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              {title}
            </h3>
            <p className="text-slate-600 mb-4">
              {description}
            </p>
            {action}
          </div>
          <div className="ml-4">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}