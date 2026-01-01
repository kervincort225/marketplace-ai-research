import { NextRequest, NextResponse } from 'next/server'
import { container, ensureDependenciesRegistered } from '@/core/shared/infrastructure/container/server-bootstrap'
import { SyncProductToMarketplaces } from '@/core/usecase/SyncProductToMarketplaces'
import type { Product } from '@/core/domain/types'

/**
 * POST /api/products/sync
 * Sincroniza un producto en múltiples marketplaces
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    ensureDependenciesRegistered()
    
    const body = await request.json()
    const { product, marketplaces, accessToken } = body as {
      product: Product
      marketplaces: string[]
      accessToken: string
    }

    if (!product || !marketplaces || marketplaces.length === 0) {
      return NextResponse.json(
        { error: 'Product and marketplaces are required' },
        { status: 400 }
      )
    }

    console.log('🔄 Sync request received')
    console.log('📦 Product:', product.title)
    console.log('🛒 Marketplaces:', marketplaces)

    const syncUseCase = container.resolve(SyncProductToMarketplaces)
    const result = await syncUseCase.execute({
      product,
      marketplaces,
      accessToken
    })

    if (result.success) {
      console.log('✅ Product synced successfully to all marketplaces')
      return NextResponse.json(result, { status: 201 })
    } else {
      console.log('⚠️ Product sync completed with some errors')
      return NextResponse.json(result, { status: 207 }) // Multi-Status
    }
  } catch (error) {
    console.error('❌ Sync product error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to sync product',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
