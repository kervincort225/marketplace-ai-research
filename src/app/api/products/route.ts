import { NextRequest, NextResponse } from 'next/server'
import { container, ensureDependenciesRegistered } from '@/core/shared/infrastructure/container/server-bootstrap'
import { GetUserProducts } from '@/core/usecase/GetUserProducts'
import { GetAllProducts } from '@/core/usecase/GetAllProducts'
import { CreateProduct } from '@/core/usecase/CreateProduct'

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    ensureDependenciesRegistered()
    
    // Para esta implementación inicial, esperamos que el frontend nos pase
    // userId y accessToken como query parameters (desde sessionStorage)
    const url = new URL(request.url)
    const userId = url.searchParams.get('userId')
    const accessToken = url.searchParams.get('accessToken')
    
    if (!userId || !accessToken) {
      console.log('❌ Faltan parámetros de autenticación')
      return NextResponse.json(
        { 
          error: 'Missing authentication parameters',
          message: 'userId and accessToken are required'
        },
        { status: 401 }
      )
    }
    
    console.log('📦 Obteniendo productos para usuario:', userId)
    
    // Execute use case - obtener productos de TODOS los marketplaces
    const getAllProducts = container.resolve(GetAllProducts)
    const result = await getAllProducts.execute({
      userId: parseInt(userId),
      accessToken: accessToken
    })
    
    console.log('✅ Productos obtenidos exitosamente:', result.totalProducts)
    console.log('   - MercadoLibre:', result.byMarketplace.mercadolibre)
    console.log('   - Shopify:', result.byMarketplace.shopify)
    
    return NextResponse.json({
      success: true,
      data: {
        products: result.products,
        totalProducts: result.totalProducts,
        byMarketplace: result.byMarketplace
      }
    })
    
  } catch (error: any) {
    console.error('❌ Error obteniendo productos:', error)
    return NextResponse.json(
      { 
        error: 'Failed to get products',
        message: error.message,
        details: error instanceof Error ? error.stack : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    ensureDependenciesRegistered()
    
    // Parse request body
    const body = await request.json()
    const { product, accessToken } = body
    
    if (!accessToken || !product) {
      console.log('❌ Faltan datos requeridos para crear producto')
      return NextResponse.json(
        { 
          error: 'Missing required data',
          message: 'accessToken and product are required'
        },
        { status: 400 }
      )
    }
    
    console.log('🔨 Creando producto:', product.title)
    
    // Execute use case
    const createProduct = container.resolve(CreateProduct)
    const result = await createProduct.execute({
      product,
      accessToken,
      marketplace: 'mercadolibre'
    })
    
    if (result.success) {
      console.log('✅ Producto creado exitosamente:', result.productId)
      return NextResponse.json({
        success: true,
        data: {
          productId: result.productId,
          message: result.message
        }
      })
    } else {
      console.log('❌ Error creando producto:', result.message)
      return NextResponse.json(
        { 
          error: 'Failed to create product',
          message: result.message
        },
        { status: 400 }
      )
    }
    
  } catch (error: any) {
    console.error('❌ Error en API de creación de producto:', error)
    return NextResponse.json(
      { 
        error: 'Failed to create product',
        message: error.message,
        details: error instanceof Error ? error.stack : 'Unknown error'
      },
      { status: 500 }
    )
  }
} 