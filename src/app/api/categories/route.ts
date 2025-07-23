import { NextRequest, NextResponse } from 'next/server'
import { getCategories } from '@/lib/mercadolibre'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const siteId = searchParams.get('site') || 'MLC' // Chile por defecto
    
    const categories = await getCategories(siteId)
    
    return NextResponse.json({
      status: 'success',
      site_id: siteId,
      categories: categories
    })
    
  } catch (error) {
    console.error('Error obteniendo categorías:', error)
    return NextResponse.json(
      { error: 'Failed to get categories' },
      { status: 500 }
    )
  }
} 