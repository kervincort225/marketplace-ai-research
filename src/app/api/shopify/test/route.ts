import { NextRequest, NextResponse } from 'next/server'
import { container, ensureDependenciesRegistered } from '@/core/shared/infrastructure/container/server-bootstrap'
import type { IMarketplaceAdapter } from '@/core/domain/interfaces'

/**
 * GET /api/shopify/test
 * Prueba la conexión con Shopify
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    ensureDependenciesRegistered()
    
    console.log('🛍️ Testing Shopify connection...')
    
    const shopifyAdapter = container.resolve<IMarketplaceAdapter>('ShopifyMarketplaceAdapter')
    
    // Obtener información de la tienda
    const accessToken = process.env.SHOPIFY_ACCESS_TOKEN || ''
    const shopInfo = await shopifyAdapter.getUserInfo(accessToken)
    
    console.log('✅ Shopify connection successful!')
    console.log('🏪 Shop:', shopInfo.name)
    
    return NextResponse.json({
      success: true,
      shop: {
        name: shopInfo.name,
        email: shopInfo.email,
        domain: shopInfo.domain,
        currency: shopInfo.currency
      }
    })
  } catch (error: any) {
    console.error('❌ Shopify test failed:', error)
    return NextResponse.json(
      { 
        success: false,
        error: error.message 
      },
      { status: 500 }
    )
  }
}

/**
 * POST /api/shopify/test
 * Crea un producto de prueba en Shopify
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    ensureDependenciesRegistered()
    
    console.log('🛍️ Creating test product in Shopify...')
    
    const shopifyAdapter = container.resolve<IMarketplaceAdapter>('ShopifyMarketplaceAdapter')
    const accessToken = process.env.SHOPIFY_ACCESS_TOKEN || ''
    
    // Producto de prueba
    const testProduct = {
      title: 'iPhone 15 Pro Max - Test Shopify',
      category_id: 'Electronics',
      price: 999,
      currency_id: 'CLP',
      available_quantity: 5,
      condition: 'new' as const,
      listing_type_id: 'shopify',
      description: 'Producto de prueba creado desde Marketplace MVP',
      pictures: [
        { source: 'https://via.placeholder.com/500x500/0066FF/FFFFFF?text=iPhone+15' }
      ],
      attributes: [
        { id: 'BRAND', value_name: 'Apple' }
      ]
    }
    
    const productId = await shopifyAdapter.createProduct(testProduct, accessToken)
    
    console.log('✅ Test product created in Shopify!')
    console.log('🆔 Product ID:', productId)
    
    return NextResponse.json({
      success: true,
      productId,
      message: 'Product created successfully in Shopify',
      shopifyUrl: `https://${process.env.SHOPIFY_STORE_DOMAIN}/admin/products/${productId}`
    })
  } catch (error: any) {
    console.error('❌ Failed to create test product:', error)
    return NextResponse.json(
      { 
        success: false,
        error: error.message 
      },
      { status: 500 }
    )
  }
}
