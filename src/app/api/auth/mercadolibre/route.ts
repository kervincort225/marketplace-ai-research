import { NextRequest, NextResponse } from 'next/server'
import { container, ensureDependenciesRegistered } from '@/core/shared/infrastructure/container/server-bootstrap'
import type { IMarketplaceAdapter } from '@/core/domain/interfaces'

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    ensureDependenciesRegistered()
    
    const marketplaceAdapter = container.resolve<IMarketplaceAdapter>('IMarketplaceAdapter')
    const url = new URL(request.url)
    const state = url.searchParams.get('state') || undefined
    
    const authUrl = marketplaceAdapter.generateAuthUrl(state)
    console.log('🔗 Generando URL de autorización:', authUrl)
    
    return NextResponse.redirect(authUrl)
  } catch (error: any) {
    console.error('Error generating auth URL:', error)
    return NextResponse.json(
      { error: 'Failed to generate authorization URL', details: error.message },
      { status: 500 }
    )
  }
} 