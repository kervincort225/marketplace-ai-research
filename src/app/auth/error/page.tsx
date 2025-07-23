'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button, Card, CardContent } from '@/components/ui'
import { AuthButton } from '@/components/features/auth/AuthButton'

export default function AuthErrorPage() {
  const searchParams = useSearchParams()
  const error = searchParams.get('error')
  const details = searchParams.get('details')

  const getErrorMessage = (error: string | null) => {
    switch (error) {
      case 'access_denied':
        return 'Acceso denegado por el usuario'
      case 'missing_code':
        return 'No se recibió código de autorización'
      case 'token_exchange_failed':
        return 'Error al intercambiar el código por token'
      case 'authentication_failed':
        return 'Error durante la autenticación'
      default:
        return 'Error desconocido en la autenticación'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Card>
          <CardContent className="text-center py-8">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-6">
              <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Error de Autenticación
            </h2>
            
            <p className="text-sm text-gray-600 mb-4">
              {getErrorMessage(error)}
            </p>

            {details && (
              <p className="text-xs text-gray-500 mb-6 bg-gray-50 p-2 rounded">
                Detalles: {decodeURIComponent(details)}
              </p>
            )}
            
            <div className="space-y-3">
              <AuthButton className="w-full" />
              
              <Link href="/">
                <Button variant="outline" className="w-full">
                  Volver al inicio
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 