import { NextRequest, NextResponse } from 'next/server'
import { container, ensureDependenciesRegistered } from '@/core/shared/infrastructure/container/server-bootstrap'
import { GetCategories } from '@/core/usecase/GetCategories'

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    ensureDependenciesRegistered()
    
    const url = new URL(request.url)
    const siteId = url.searchParams.get('siteId') || 'MLC' // Default a Chile
    
    console.log('📂 Obteniendo categorías para site:', siteId)
    
    // Execute use case
    const getCategories = container.resolve(GetCategories)
    const result = await getCategories.execute({
      marketplace: 'mercadolibre',
      siteId
    })
    
    console.log('✅ Categorías obtenidas exitosamente:', result.categories.length)
    
    return NextResponse.json({
      success: true,
      data: result
    })
    
  } catch (error: any) {
    console.error('❌ Error obteniendo categorías:', error)
    return NextResponse.json(
      { 
        error: 'Failed to get categories',
        message: error.message,
        details: error instanceof Error ? error.stack : 'Unknown error'
      },
      { status: 500 }
    )
  }
} 