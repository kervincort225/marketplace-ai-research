import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { CheckCircleIcon, PlusIcon, ShoppingBagIcon, UserIcon } from '@heroicons/react/24/outline'

export default async function Dashboard() {
  const cookieStore = cookies()
  const accessToken = cookieStore.get('ml_access_token')?.value
  const userInfoCookie = cookieStore.get('ml_user_info')?.value
  
  // Redireccionar si no está autenticado
  if (!accessToken || !userInfoCookie) {
    redirect('/?error=not_authenticated')
  }
  
  let userInfo
  try {
    userInfo = JSON.parse(userInfoCookie)
  } catch {
    redirect('/?error=invalid_user_data')
  }
  
  return (
    <main className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header with success message */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8">
          <div className="flex items-center">
            <CheckCircleIcon className="h-6 w-6 text-green-600 mr-2" />
            <div>
              <h2 className="text-green-800 font-semibold">¡Conexión exitosa!</h2>
              <p className="text-green-700">Tu cuenta de MercadoLibre ha sido conectada correctamente.</p>
            </div>
          </div>
        </div>
        
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            ¡Bienvenido, {userInfo.first_name}!
          </h1>
          <p className="text-xl text-gray-600">
            Dashboard de gestión de productos para MercadoLibre
          </p>
        </div>
        
        {/* User Info Card */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <div className="card">
            <div className="flex items-center mb-4">
              <UserIcon className="h-6 w-6 text-ml-blue mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">
                Información de la cuenta
              </h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Usuario:</span>
                <span className="font-medium">{userInfo.nickname}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Email:</span>
                <span className="font-medium">{userInfo.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">País:</span>
                <span className="font-medium">{userInfo.country_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">ID de usuario:</span>
                <span className="font-medium">{userInfo.id}</span>
              </div>
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center mb-4">
              <ShoppingBagIcon className="h-6 w-6 text-ml-blue mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">
                Resumen de productos
              </h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Productos publicados:</span>
                <span className="font-medium">0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Productos activos:</span>
                <span className="font-medium">0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Ventas del mes:</span>
                <span className="font-medium">0</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <Link href="/products/new" className="block">
            <div className="card hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Crear Producto
                  </h3>
                  <p className="text-gray-600">
                    Publica un nuevo producto en MercadoLibre
                  </p>
                </div>
                <div className="ml-4">
                  <PlusIcon className="h-12 w-12 text-ml-blue" />
                </div>
              </div>
            </div>
          </Link>
          
          <Link href="/products" className="block">
            <div className="card hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Gestionar Productos
                  </h3>
                  <p className="text-gray-600">
                    Ve y administra tus productos publicados
                  </p>
                </div>
                <div className="ml-4">
                  <ShoppingBagIcon className="h-12 w-12 text-ml-blue" />
                </div>
              </div>
            </div>
          </Link>
        </div>
        
        {/* Next Steps */}
        <div className="card">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Próximos pasos
          </h3>
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-ml-blue text-white rounded-full flex items-center justify-center text-sm font-bold">
                1
              </div>
              <div className="ml-4">
                <h4 className="font-semibold text-gray-900">Crea tu primer producto</h4>
                <p className="text-gray-600">
                  Completa la información del producto y publícalo en MercadoLibre
                </p>
                <Link href="/products/new" className="text-ml-blue hover:text-ml-dark-blue font-medium">
                  Crear producto →
                </Link>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center text-sm font-bold">
                2
              </div>
              <div className="ml-4">
                <h4 className="font-semibold text-gray-900">Gestiona tu inventario</h4>
                <p className="text-gray-600">
                  Actualiza stock, precios y estados de tus productos
                </p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center text-sm font-bold">
                3
              </div>
              <div className="ml-4">
                <h4 className="font-semibold text-gray-900">Monitorea tus ventas</h4>
                <p className="text-gray-600">
                  Revisa el rendimiento de tus productos y optimiza tus publicaciones
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Footer */}
        <div className="text-center mt-12 pt-8 border-t border-gray-200">
          <Link href="/" className="text-ml-blue hover:text-ml-dark-blue font-medium">
            ← Volver al inicio
          </Link>
        </div>
      </div>
    </main>
  )
} 