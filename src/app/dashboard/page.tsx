'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { Alert, AlertTitle, AlertDescription, LoadingSpinner } from '@/components/ui'
import { UserInfo } from '@/components/features/auth/UserInfo'
import { AuthButton } from '@/components/features/auth/AuthButton'
import { useAuth } from '@/hooks/useAuth'

export default function DashboardPage() {
  const searchParams = useSearchParams()
  const { isAuthenticated, user, isLoading, refetch } = useAuth()

  useEffect(() => {
    const sessionToken = searchParams.get('session')
    if (sessionToken) {
      try {
        // Decodificar el token de sesión (usando atob para el cliente)
        const sessionData = JSON.parse(atob(sessionToken))
        
        console.log('📥 Recibiendo datos de sesión del callback')
        console.log('👤 Usuario:', sessionData.user.nickname)
        
        // Guardar en sessionStorage
        sessionStorage.setItem('ml_session', JSON.stringify(sessionData))
        
        console.log('💾 Sesión guardada en sessionStorage')
        
        // Limpiar la URL
        window.history.replaceState({}, '', '/dashboard')
        
        // Refrescar el estado de auth
        refetch()
        
      } catch (error) {
        console.error('Error procesando token de sesión:', error)
      }
    }
  }, [searchParams, refetch])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Cargando dashboard..." />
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
                <Alert variant="success" className="mb-6">
                  <AlertTitle>¡Autenticación exitosa!</AlertTitle>
                  <AlertDescription>
                    Has sido autenticado correctamente con Mercado Libre.
                  </AlertDescription>
                </Alert>
              )}

              <h1 className="text-2xl font-bold text-gray-900 mb-6">
                Dashboard de Mercado Libre
              </h1>

              {isAuthenticated && user ? (
                <div className="space-y-6">
                  <UserInfo />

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
                    <AuthButton />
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