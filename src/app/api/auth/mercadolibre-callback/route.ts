import { NextRequest, NextResponse } from 'next/server'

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
    
    // Redirigir al callback estándar con el código
    const callbackUrl = new URL('/api/auth/callback', request.url)
    callbackUrl.searchParams.set('code', code)
    
    console.log('🔄 Redirigiendo a callback estándar con código:', code)
    
    return NextResponse.redirect(callbackUrl)
  } catch (error) {
    console.error('❌ Error en AppStore callback:', error)
    return NextResponse.redirect(
      new URL('/auth/error?error=callback_failed', request.url)
    )
  }
} 