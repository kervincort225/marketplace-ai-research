'use client'

import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { ProductForm } from '@/components/features/products/ProductForm'

export default function NewProductPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading, login } = useAuth()

  const handleSuccess = (productId: string) => {
    console.log('✅ Producto creado con ID:', productId)
    // Redirigir a la lista de productos después de 2 segundos
    setTimeout(() => {
      router.push('/products')
    }, 2000)
  }

  const handleCancel = () => {
    router.push('/products')
  }

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Verificando autenticación...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="mb-8">
            <svg className="mx-auto h-24 w-24 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">
            Autenticación requerida
          </h2>
          <p className="text-slate-600 mb-8">
            Para crear productos necesitas conectar tu cuenta de MercadoLibre
          </p>
          <button
            onClick={login}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-xl transition-colors shadow-sm hover:shadow-md"
          >
            Conectar MercadoLibre
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <button
            onClick={() => router.push('/products')}
            className="inline-flex items-center text-indigo-600 hover:text-indigo-700 mb-4"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Volver a productos
          </button>
          
          <h1 className="text-3xl font-bold text-slate-900">Crear Nuevo Producto</h1>
          <p className="mt-2 text-slate-600">
            Completa el formulario para publicar tu producto en MercadoLibre
          </p>
        </div>

        <ProductForm
          onSuccess={handleSuccess}
          onCancel={handleCancel}
        />
      </div>
    </div>
  )
}