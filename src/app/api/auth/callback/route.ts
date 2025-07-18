import { NextRequest, NextResponse } from 'next/server'
import { exchangeCodeForToken, getUserInfo } from '@/lib/mercadolibre'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const error = searchParams.get('error')
    
    // Verificar si hubo un error en la autorización
    if (error) {
      console.error('OAuth error:', error)
      return NextResponse.redirect(
        new URL('/auth/error?error=access_denied', request.url)
      )
    }
    
    // Verificar que tengamos el código de autorización
    if (!code) {
      return NextResponse.redirect(
        new URL('/auth/error?error=missing_code', request.url)
      )
    }
    
    // Nota: No verificamos state porque no lo estamos enviando para simplificar
    
    // Intercambiar el código por un token de acceso
    const tokenResponse = await exchangeCodeForToken(code)
    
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
    console.error('Error in OAuth callback:', error)
    return NextResponse.redirect(
      new URL('/auth/error?error=token_exchange_failed', request.url)
    )
  }
} 