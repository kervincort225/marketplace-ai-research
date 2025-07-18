import Link from 'next/link'
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline'

interface ErrorPageProps {
  searchParams: {
    error?: string
  }
}

const errorMessages: { [key: string]: { title: string; description: string } } = {
  access_denied: {
    title: 'Acceso denegado',
    description: 'Has cancelado la autorización o denegado el acceso a tu cuenta de MercadoLibre.'
  },
  missing_code: {
    title: 'Código de autorización faltante',
    description: 'No se recibió el código de autorización de MercadoLibre.'
  },
  invalid_state: {
    title: 'Estado de seguridad inválido',
    description: 'El estado de seguridad no coincide. Por favor, intenta nuevamente.'
  },
  token_exchange_failed: {
    title: 'Error al obtener el token',
    description: 'Hubo un problema al intercambiar el código de autorización por un token de acceso.'
  },
  default: {
    title: 'Error de autenticación',
    description: 'Ocurrió un error durante el proceso de autenticación.'
  }
}

export default function AuthError({ searchParams }: ErrorPageProps) {
  const errorType = searchParams.error || 'default'
  const error = errorMessages[errorType] || errorMessages.default
  
  return (
    <main className="container mx-auto px-4 py-8">
      <div className="max-w-md mx-auto">
        <div className="card text-center">
          <div className="flex justify-center mb-4">
            <ExclamationTriangleIcon className="h-16 w-16 text-red-500" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {error.title}
          </h1>
          
          <p className="text-gray-600 mb-6">
            {error.description}
          </p>
          
          <div className="space-y-3">
            <Link
              href="/api/auth/mercadolibre"
              className="btn-primary w-full block text-center"
            >
              Intentar nuevamente
            </Link>
            
            <Link
              href="/"
              className="btn-secondary w-full block text-center"
            >
              Volver al inicio
            </Link>
          </div>
          
          {errorType !== 'default' && (
            <div className="mt-6 p-3 bg-gray-50 rounded-md">
              <p className="text-sm text-gray-500">
                Código de error: {errorType}
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
} 