import { NextRequest, NextResponse } from 'next/server'
import { container, ensureDependenciesRegistered } from '@/core/shared/infrastructure/container/server-bootstrap'
import { IMarketplaceAdapter } from '@/core/domain/interfaces'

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
    
    if (!accessToken) {
      return NextResponse.json(
        { error: 'Missing access token' },
        { status: 401 }
      )
    }
    
    const adapter = container.resolve<IMarketplaceAdapter>('IMarketplaceAdapter')
    console.log('📦 Adapter resuelto, obteniendo producto...')
    const product = await adapter.getProduct(params.id, accessToken)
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
    
    if (!accessToken) {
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
      ...(body.description && { description: body.description })
    }
    
    const adapter = container.resolve<IMarketplaceAdapter>('IMarketplaceAdapter')
    await adapter.updateProduct(params.id, updateData, accessToken)
    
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
    
    if (!accessToken) {
      return NextResponse.json(
        { error: 'Missing access token' },
        { status: 401 }
      )
    }
    
    const adapter = container.resolve<IMarketplaceAdapter>('IMarketplaceAdapter')
    
    // Eliminar producto completamente (cerrar en MercadoLibre)
    console.log('🗑️ API DELETE - Eliminando producto:', params.id)
    console.log('🔑 API DELETE - Access token:', accessToken ? `${accessToken.substring(0, 20)}...` : 'NO TOKEN')
    
    await adapter.deleteProduct(params.id, accessToken)
    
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