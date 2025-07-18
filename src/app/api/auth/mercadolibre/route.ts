import { NextRequest, NextResponse } from 'next/server'
import { generateAuthUrl } from '@/lib/mercadolibre'

export async function GET(request: NextRequest) {
  try {
    // Generar URL de autorización (simplificada)
    const authUrl = generateAuthUrl()
    
    // Crear respuesta con redirección
    const response = NextResponse.redirect(authUrl)
    
    return response
  } catch (error) {
    console.error('Error generating auth URL:', error)
    return NextResponse.json(
      { error: 'Failed to generate authorization URL' },
      { status: 500 }
    )
  }
} 