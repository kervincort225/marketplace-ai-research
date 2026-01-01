import { NextRequest, NextResponse } from 'next/server'
import { container, ensureDependenciesRegistered } from '@/core/shared/infrastructure/container/server-bootstrap'
import { MLMarketplaceAdapter } from '@/core/adapter/out/marketplace/mercadolibre/MLMarketplaceAdapter'

/**
 * GET /api/categories/predict?title=...
 * Predice la categoría de MercadoLibre basada en el título
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
    try {
        ensureDependenciesRegistered()

        const searchParams = request.nextUrl.searchParams
        const title = searchParams.get('title')

        if (!title) {
            return NextResponse.json(
                { error: 'Title parameter is required' },
                { status: 400 }
            )
        }

        const mlAdapter = container.resolve(MLMarketplaceAdapter)
        const categoryId = await mlAdapter.predictCategory(title)

        if (categoryId) {
            console.log(`🧠 Categoría predicha para "${title}": ${categoryId}`)
            return NextResponse.json({ category_id: categoryId })
        }

        return NextResponse.json(
            { error: 'Could not predict category' },
            { status: 404 }
        )

    } catch (error) {
        console.error('❌ Error predicting category:', error)
        return NextResponse.json(
            { error: 'Failed to predict category' },
            { status: 500 }
        )
    }
}
