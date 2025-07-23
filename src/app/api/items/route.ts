import { NextRequest, NextResponse } from 'next/server'
import { createItem, getUserInfo } from '@/lib/mercadolibre'

export async function GET(request: NextRequest) {
  try {
    // TODO: Obtener access token de cookies
    const accessToken = request.cookies.get('ml_access_token')?.value
    
    if (!accessToken) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }
    
    // TODO: Implementar listado de productos
    return NextResponse.json({
      status: 'success',
      message: 'Listado de productos (pendiente)',
      items: []
    })
    
  } catch (error) {
    console.error('Error obteniendo productos:', error)
    return NextResponse.json(
      { error: 'Failed to get items' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const accessToken = request.cookies.get('ml_access_token')?.value
    
    if (!accessToken) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }
    
    // Crear producto en Mercado Libre
    const newItem = await createItem(body, accessToken)
    
    return NextResponse.json({
      status: 'success',
      message: 'Producto creado exitosamente',
      item: newItem
    })
    
  } catch (error) {
    console.error('Error creando producto:', error)
    return NextResponse.json(
      { error: 'Failed to create item' },
      { status: 500 }
    )
  }
} 