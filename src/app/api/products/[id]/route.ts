import { NextRequest, NextResponse } from 'next/server'
import { container, ensureDependenciesRegistered } from '@/core/shared/infrastructure/container/server-bootstrap'
import { IMarketplaceAdapter } from '@/core/domain/interfaces'
import { UpdateProduct } from '@/core/usecase/UpdateProduct'

// GET /api/products/[id] - Obtener producto específico
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    ensureDependenciesRegistered()

    const url = new URL(request.url)
    const accessToken = url.searchParams.get('accessToken')

    console.log('🔍 Obteniendo producto:', params.id)

    const marketplace = url.searchParams.get('marketplace') || 'mercadolibre'
    const adapterToken = marketplace === 'shopify' ? 'ShopifyMarketplaceAdapter' : 'MLMarketplaceAdapter'
    const adapter = container.resolve<IMarketplaceAdapter>(adapterToken)

    if (!accessToken && marketplace === 'mercadolibre') {
      return NextResponse.json(
        { error: 'Missing access token' },
        { status: 401 }
      )
    }

    console.log(`📦 Adapter ${marketplace} resuelto, obteniendo producto...`)
    // Solo pasamos el token si es Mercado Libre. Shopify usa la variable de entorno del servidor.
    const tokenToUse = marketplace === 'mercadolibre' ? (accessToken || undefined) : undefined
    const product = await adapter.getProduct(params.id, tokenToUse)
    console.log('✅ Producto obtenido:', product?.title || 'null')

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(product)
  } catch (error) {
    console.error('Error fetching product:', error)
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    )
  }
}

// PUT /api/products/[id] - Actualizar producto
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    ensureDependenciesRegistered()

    const url = new URL(request.url)
    const accessToken = url.searchParams.get('accessToken')

    const marketplace = url.searchParams.get('marketplace') || 'mercadolibre'
    const adapterToken = marketplace === 'shopify' ? 'ShopifyMarketplaceAdapter' : 'MLMarketplaceAdapter'
    const adapter = container.resolve<IMarketplaceAdapter>(adapterToken)

    if (!accessToken && marketplace === 'mercadolibre') {
      return NextResponse.json(
        { error: 'Missing access token' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const updateData = {
      title: body.title,
      price: body.price,
      available_quantity: body.available_quantity,
      ...(body.description && { description: body.description }),
      ...(body.pictures && { pictures: body.pictures })
    }

    const updateUseCase = container.resolve(UpdateProduct)
    const tokenToUse = marketplace === 'mercadolibre' ? (accessToken || undefined) : undefined

    await updateUseCase.execute({
      productId: params.id,
      accessToken: tokenToUse as string,
      data: updateData,
      marketplace
    })

    return NextResponse.json({
      success: true,
      message: 'Product updated successfully'
    })
  } catch (error) {
    console.error('Error updating product:', error)
    return NextResponse.json(
      { error: 'Failed to update product', details: error },
      { status: 500 }
    )
  }
}

// DELETE /api/products/[id] - Eliminar/Pausar producto
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    ensureDependenciesRegistered()

    const url = new URL(request.url)
    const accessToken = url.searchParams.get('accessToken')

    const marketplace = url.searchParams.get('marketplace') || 'mercadolibre'
    const adapterToken = marketplace === 'shopify' ? 'ShopifyMarketplaceAdapter' : 'MLMarketplaceAdapter'
    const adapter = container.resolve<IMarketplaceAdapter>(adapterToken)

    if (!accessToken && marketplace === 'mercadolibre') {
      return NextResponse.json(
        { error: 'Missing access token' },
        { status: 401 }
      )
    }

    // Eliminar producto completamente (cerrar en MercadoLibre)
    console.log(`🗑️ API DELETE - Eliminando producto ${params.id} de ${marketplace}`)

    const tokenToUse = marketplace === 'mercadolibre' ? (accessToken || undefined) : undefined
    await adapter.deleteProduct(params.id, tokenToUse as string)

    console.log('✅ API DELETE - Adapter.deleteProduct completado exitosamente')

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully'
    })
  } catch (error: any) {
    console.error('❌ API DELETE - Error completo:', error)
    console.error('❌ API DELETE - Error message:', error.message)
    console.error('❌ API DELETE - Stack trace:', error.stack)
    return NextResponse.json(
      { error: 'Failed to delete product', details: error.message },
      { status: 500 }
    )
  }
} 