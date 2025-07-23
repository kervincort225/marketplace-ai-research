import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  try {
    const cookieStore = cookies()
    const accessToken = cookieStore.get('ml_access_token')?.value
    const userInfoCookie = cookieStore.get('ml_user_info')?.value

    if (!accessToken || !userInfoCookie) {
      return NextResponse.json({ 
        authenticated: false,
        message: 'No autenticado'
      })
    }

    let userInfo
    try {
      userInfo = JSON.parse(userInfoCookie)
    } catch (error) {
      console.error('Error parsing user info:', error)
      return NextResponse.json({ 
        authenticated: false,
        message: 'Datos de usuario inválidos'
      })
    }

    return NextResponse.json({
      authenticated: true,
      user: userInfo,
      accessToken: accessToken.substring(0, 20) + '...' // Solo mostrar parte del token por seguridad
    })

  } catch (error) {
    console.error('Error checking auth status:', error)
    return NextResponse.json({ 
      authenticated: false,
      message: 'Error al verificar autenticación'
    })
  }
} 