import { NextRequest, NextResponse } from 'next/server'
import { container, ensureDependenciesRegistered } from '@/core/shared/infrastructure/container/server-bootstrap'
import { AuthenticateUser } from '@/core/usecase/AuthenticateUser'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    ensureDependenciesRegistered()
    
    const url = new URL(request.url)
    const code = url.searchParams.get('code')
    const state = url.searchParams.get('state')
    const error = url.searchParams.get('error')
    const errorDescription = url.searchParams.get('error_description')
    
    // Handle OAuth errors
    if (error) {
      console.error('OAuth error:', error, errorDescription)
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:8080'
      return NextResponse.redirect(
        new URL(`/auth/error?error=${encodeURIComponent(error)}&description=${encodeURIComponent(errorDescription || '')}`, baseUrl)
      )
    }
    
    if (!code) {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:8080'
      return NextResponse.redirect(new URL('/auth/error?error=missing_code', baseUrl))
    }
    
    console.log('🔐 Procesando callback con código:', code.substring(0, 10) + '...')
    
    // Execute authentication use case
    const authenticateUser = container.resolve(AuthenticateUser)
    const result = await authenticateUser.execute({ 
      code, 
      marketplace: 'mercadolibre' 
    })
    
    // Set auth cookies
    const cookieStore = cookies()
    
    console.log('🍪 Guardando cookies de autenticación...')
    console.log('🔑 Access token length:', result.tokens.access_token.length)
    console.log('👤 User ID:', result.user.id)
    
    cookieStore.set('ml_access_token', result.tokens.access_token, {
      httpOnly: true,
      secure: false, // Siempre false en desarrollo para evitar problemas
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 6 // 6 hours
    })
    
    if (result.tokens.refresh_token) {
      cookieStore.set('ml_refresh_token', result.tokens.refresh_token, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30 // 30 days
      })
    }
    
    // Store user info
    cookieStore.set('ml_user_id', result.user.id.toString(), {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30 // 30 days
    })
    
    console.log('✅ Cookies guardadas exitosamente')
    
    console.log('✅ Autenticación exitosa para usuario:', result.user.nickname)
    
    // Crear un token temporal para transferir los datos al frontend
    const sessionData = {
      access_token: result.tokens.access_token,
      refresh_token: result.tokens.refresh_token,
      user: result.user,
      expires_at: Date.now() + (60 * 60 * 6 * 1000) // 6 hours
    }
    
    // Codificar los datos en base64 para la URL
    const sessionToken = Buffer.from(JSON.stringify(sessionData)).toString('base64')
    
    console.log('🔄 Redirigiendo al dashboard con token de sesión')
    
    // Redirect al dashboard con el token temporal
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:8080'
    const dashboardUrl = new URL('/dashboard', baseUrl)
    dashboardUrl.searchParams.set('session', sessionToken)
    
    return NextResponse.redirect(dashboardUrl)
    
  } catch (error: any) {
    console.error('Error handling callback:', error)
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:8080'
    return NextResponse.redirect(
      new URL(`/auth/error?error=authentication_failed&details=${encodeURIComponent(error.message)}`, baseUrl)
    )
  }
} 