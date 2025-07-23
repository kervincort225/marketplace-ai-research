'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

interface UserInfo {
  id: number
  nickname: string
  email: string
  first_name: string
  last_name: string
  country_id: string
}

export default function DashboardPage() {
  const searchParams = useSearchParams()
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simular obtención de datos del usuario desde cookies
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/status')
        if (response.ok) {
          const data = await response.json()
          setUserInfo(data.user)
        }
      } catch (error) {
        console.error('Error checking auth status:', error)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              {searchParams.get('auth') === 'success' && (
                <div className="mb-6 bg-green-50 border border-green-200 rounded-md p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-green-800">
                        ¡Autenticación exitosa!
                      </h3>
                      <p className="mt-2 text-sm text-green-700">
                        Has sido autenticado correctamente con Mercado Libre.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <h1 className="text-2xl font-bold text-gray-900 mb-6">
                Dashboard de Mercado Libre
              </h1>

              {userInfo ? (
                <div className="space-y-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">
                      Información del Usuario
                    </h2>
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                      <div>
                        <dt className="text-sm font-medium text-gray-500">ID</dt>
                        <dd className="mt-1 text-sm text-gray-900">{userInfo.id}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Nickname</dt>
                        <dd className="mt-1 text-sm text-gray-900">{userInfo.nickname}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Email</dt>
                        <dd className="mt-1 text-sm text-gray-900">{userInfo.email}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Nombre</dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {userInfo.first_name} {userInfo.last_name}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">País</dt>
                        <dd className="mt-1 text-sm text-gray-900">{userInfo.country_id}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="bg-blue-50 rounded-lg p-6">
                    <h2 className="text-lg font-medium text-blue-900 mb-4">
                      Próximos Pasos
                    </h2>
                    <ul className="space-y-3 text-sm text-blue-800">
                      <li className="flex items-start">
                        <span className="flex-shrink-0 w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3"></span>
                        <span>Sincronizar productos con Mercado Libre</span>
                      </li>
                      <li className="flex items-start">
                        <span className="flex-shrink-0 w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3"></span>
                        <span>Configurar webhooks para notificaciones</span>
                      </li>
                      <li className="flex items-start">
                        <span className="flex-shrink-0 w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3"></span>
                        <span>Gestionar inventario y precios</span>
                      </li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No autenticado</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Necesitas autenticarte con Mercado Libre para continuar.
                  </p>
                  <div className="mt-6">
                    <a
                      href="/api/auth/mercadolibre"
                      className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Autenticarse con Mercado Libre
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 