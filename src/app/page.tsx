import Link from 'next/link'
import { ShoppingCartIcon, PlusIcon, ChartBarIcon } from '@heroicons/react/24/outline'

export default function Home() {
  return (
    <main className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Marketplace MVP
          </h1>
          <p className="text-xl text-gray-600">
            Gestiona tus productos en múltiples marketplaces desde un solo lugar
          </p>
        </div>

        {/* Status Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="card text-center">
            <div className="flex justify-center mb-4">
              <ShoppingCartIcon className="h-12 w-12 text-ml-blue" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Productos Publicados
            </h3>
            <p className="text-3xl font-bold text-ml-blue">0</p>
          </div>
          
          <div className="card text-center">
            <div className="flex justify-center mb-4">
              <ChartBarIcon className="h-12 w-12 text-green-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Ventas Totales
            </h3>
            <p className="text-3xl font-bold text-green-500">$0</p>
          </div>
          
          <div className="card text-center">
            <div className="flex justify-center mb-4">
              <div className="h-12 w-12 bg-ml-yellow rounded-full flex items-center justify-center">
                <span className="text-black font-bold">ML</span>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              MercadoLibre
            </h3>
            <p className="text-sm text-gray-600">No conectado</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <Link href="/api/auth/mercadolibre" className="block">
            <div className="card hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Conectar MercadoLibre
                  </h3>
                  <p className="text-gray-600">
                    Conecta tu cuenta de MercadoLibre para comenzar a publicar productos
                  </p>
                </div>
                <div className="ml-4">
                  <div className="h-12 w-12 bg-ml-yellow rounded-full flex items-center justify-center">
                    <span className="text-black font-bold">ML</span>
                  </div>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/products/new" className="block">
            <div className="card hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Crear Producto
                  </h3>
                  <p className="text-gray-600">
                    Publica un nuevo producto en tus marketplaces conectados
                  </p>
                </div>
                <div className="ml-4">
                  <PlusIcon className="h-12 w-12 text-ml-blue" />
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Quick Start Guide */}
        <div className="card">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Guía de Inicio Rápido
          </h3>
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-ml-blue text-white rounded-full flex items-center justify-center text-sm font-bold">
                1
              </div>
              <div className="ml-4">
                <h4 className="font-semibold text-gray-900">Conecta tu cuenta de MercadoLibre</h4>
                <p className="text-gray-600">Autoriza la aplicación para acceder a tu cuenta</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-ml-blue text-white rounded-full flex items-center justify-center text-sm font-bold">
                2
              </div>
              <div className="ml-4">
                <h4 className="font-semibold text-gray-900">Crea tu primer producto</h4>
                <p className="text-gray-600">Completa la información del producto y súbelo a MercadoLibre</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-ml-blue text-white rounded-full flex items-center justify-center text-sm font-bold">
                3
              </div>
              <div className="ml-4">
                <h4 className="font-semibold text-gray-900">Gestiona tus ventas</h4>
                <p className="text-gray-600">Monitorea el rendimiento y gestiona tu inventario</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
} 