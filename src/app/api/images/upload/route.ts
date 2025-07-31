import { NextRequest, NextResponse } from 'next/server'
import { container, ensureDependenciesRegistered } from '@/core/shared/infrastructure/container/server-bootstrap'
import { IMarketplaceAdapter } from '@/core/domain/interfaces'

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    ensureDependenciesRegistered()
    
    const formData = await request.formData()
    const file = formData.get('file') as File
    const accessToken = formData.get('accessToken') as string
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }
    
    if (!accessToken) {
      return NextResponse.json(
        { error: 'Access token required' },
        { status: 401 }
      )
    }
    
    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'File must be an image' },
        { status: 400 }
      )
    }
    
    // Validar tamaño (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be less than 5MB' },
        { status: 400 }
      )
    }
    
    console.log('📸 Subiendo imagen:', file.name, `(${Math.round(file.size / 1024)}KB)`)
    
    const adapter = container.resolve<IMarketplaceAdapter>('IMarketplaceAdapter')
    const imageUrl = await adapter.uploadImage(file, accessToken)
    
    console.log('✅ Imagen subida:', imageUrl)
    
    return NextResponse.json({
      success: true,
      imageUrl
    })
    
  } catch (error: any) {
    console.error('❌ Error subiendo imagen:', error)
    return NextResponse.json(
      { 
        error: 'Failed to upload image',
        message: error.message 
      },
      { status: 500 }
    )
  }
}