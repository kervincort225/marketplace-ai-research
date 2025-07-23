import { NextRequest, NextResponse } from 'next/server'
import { container, ensureDependenciesRegistered } from '@/app/shared/infrastructure/container/server-bootstrap'
import { AuthenticateUser } from '@/app/usecase/AuthenticateUser'

export class AuthController {
  
  static async handleCallback(request: NextRequest): Promise<NextResponse> {
    try {
      // Ensure dependencies are registered in server context
      ensureDependenciesRegistered()
      
      const searchParams = request.nextUrl.searchParams
      const code = searchParams.get('code')
      const error = searchParams.get('error')
      
      console.log('🔍 OAuth Callback - Parámetros recibidos:')
      console.log('URL completa:', request.url)
      console.log('Code:', code)
      console.log('Error:', error)
      
      // Verificar si hubo un error en la autorización
      if (error) {
        console.error('OAuth error:', error)
        return NextResponse.redirect(
          new URL('/auth/error?error=access_denied', request.url)
        )
      }
      
      // Verificar que tengamos el código de autorización
      if (!code) {
        console.error('❌ Error: No se recibió código de autorización')
        return NextResponse.redirect(
          new URL('/auth/error?error=missing_code', request.url)
        )
      }
      
      // Usar caso de uso para autenticar
      const authenticateUser = container.resolve(AuthenticateUser)
      
      console.log('🔄 Intercambiando código por token...')
      const result = await authenticateUser.execute({
        code,
        marketplace: 'mercadolibre'
      })
      
      console.log('✅ Token obtenido exitosamente')
      console.log('Access Token:', result.tokens.access_token.substring(0, 20) + '...')
      console.log('User:', result.user.nickname)
      
      // Crear la respuesta de redirección
      const response = NextResponse.redirect(
        new URL('/dashboard?auth=success', request.url)
      )
      
      // Guardar los tokens en cookies seguras
      response.cookies.set('ml_access_token', result.tokens.access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: result.tokens.expires_in,
      })
      
      response.cookies.set('ml_refresh_token', result.tokens.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60, // 30 días
      })
      
      // Guardar info del usuario
      response.cookies.set('ml_user_info', JSON.stringify(result.user), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: result.tokens.expires_in,
      })
      
      return response
      
    } catch (error: any) {
      console.error('❌ Error en callback:', error.message)
      return NextResponse.redirect(
        new URL('/auth/error?error=token_exchange_failed', request.url)
      )
    }
  }

  static async generateAuthUrl(request: NextRequest): Promise<NextResponse> {
    try {
      // Ensure dependencies are registered in server context
      ensureDependenciesRegistered()
      
      // Obtener adapter desde contenedor
      const marketplaceAdapter = container.resolve<any>('IMarketplaceAdapter')
      
      // Generar URL de autorización
      const authUrl = marketplaceAdapter.generateAuthUrl()
      
      console.log('🔗 Generando URL de autorización:', authUrl)
      
      // Redirigir a la URL de autorización
      return NextResponse.redirect(authUrl)
      
    } catch (error: any) {
      console.error('Error generating auth URL:', error)
      return NextResponse.json(
        { error: 'Failed to generate authorization URL' },
        { status: 500 }
      )
    }
  }
} 