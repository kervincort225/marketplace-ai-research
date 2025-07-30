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
    
    if (!accessToken) {
      return NextResponse.json(
        { error: 'Missing access token' },
        { status: 401 }
      )
    }
    
    const adapter = container.resolve<IMarketplaceAdapter>('MLMarketplaceAdapter')
    const product = await adapter.getProduct(params.id)
    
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
    
    const adapter = container.resolve<IMarketplaceAdapter>('MLMarketplaceAdapter')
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
    
    const adapter = container.resolve<IMarketplaceAdapter>('MLMarketplaceAdapter')
    
    // En MercadoLibre es mejor pausar que eliminar
    await adapter.updateProduct(params.id, { status: 'paused' }, accessToken)
    
    return NextResponse.json({ 
      success: true, 
      message: 'Product paused successfully' 
    })
  } catch (error) {
    console.error('Error deleting product:', error)
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    )
  }
} 