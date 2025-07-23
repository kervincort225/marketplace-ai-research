import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const cookieStore = cookies()
    
    // Limpiar todas las cookies relacionadas con MercadoLibre
    cookieStore.delete('ml_access_token')
    cookieStore.delete('ml_refresh_token')
    cookieStore.delete('ml_user_id')
    
    console.log('🚪 Usuario desconectado exitosamente')
    
    return NextResponse.json({ 
      success: true, 
      message: 'Logout exitoso' 
    })
    
  } catch (error: any) {
    console.error('Error during logout:', error)
    return NextResponse.json(
      { error: 'Failed to logout', details: error.message },
      { status: 500 }
    )
  }
} 