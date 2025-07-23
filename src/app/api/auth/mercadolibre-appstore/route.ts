import { NextRequest, NextResponse } from 'next/server'
import { exchangeCodeForToken, getUserInfo } from '@/lib/mercadolibre'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const code = searchParams.get('code')
    const error = searchParams.get('error')
    
    console.log('🔍 MercadoLibre AppStore Callback - Parámetros recibidos:')
    console.log('URL completa:', request.url)
    console.log('Code:', code)
    console.log('Error:', error)
    console.log('Todos los parámetros:', Object.fromEntries(searchParams.entries()))
    
    // Si hay error, redirigir a error
    if (error) {
      console.error('❌ Error en AppStore callback:', error)
      return NextResponse.redirect(
        new URL('/auth/error?error=access_denied', request.url)
      )
    }
    
    // Si no hay código, redirigir a error
    if (!code) {
      console.error('❌ No se recibió código en AppStore callback')
      return NextResponse.redirect(
        new URL('/auth/error?error=missing_code', request.url)
      )
    }
    
    // Intercambiar el código por un token de acceso
    console.log('🔄 Intercambiando código por token...')
    console.log('Código recibido:', code)
    
    let tokenResponse: any
    try {
      tokenResponse = await exchangeCodeForToken(code)
      console.log('✅ Token obtenido exitosamente')
      console.log('Access Token:', tokenResponse.access_token.substring(0, 20) + '...')
      console.log('Refresh Token:', tokenResponse.refresh_token.substring(0, 20) + '...')
      console.log('Expires in:', tokenResponse.expires_in, 'segundos')
    } catch (error: any) {
      console.error('❌ Error al intercambiar token:', error.response?.data || error.message)
      return NextResponse.redirect(
        new URL('/auth/error?error=token_exchange_failed', request.url)
      )
    }
    
    // Obtener información del usuario
    const userInfo = await getUserInfo(tokenResponse.access_token)
    
    // Crear la respuesta de redirección
    const response = NextResponse.redirect(
      new URL('/dashboard?auth=success', request.url)
    )
    
    // Guardar los tokens en cookies seguras
    response.cookies.set('ml_access_token', tokenResponse.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: tokenResponse.expires_in,
    })
    
    response.cookies.set('ml_refresh_token', tokenResponse.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365, // 1 año
    })
    
    // Guardar información del usuario
    response.cookies.set('ml_user_info', JSON.stringify({
      id: userInfo.id,
      nickname: userInfo.nickname,
      email: userInfo.email,
      first_name: userInfo.first_name,
      last_name: userInfo.last_name,
      country_id: userInfo.country_id,
    }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 1 semana
    })
    
    return response
  } catch (error) {
    console.error('❌ Error en AppStore callback:', error)
    return NextResponse.redirect(
      new URL('/auth/error?error=callback_failed', request.url)
    )
  }
} 