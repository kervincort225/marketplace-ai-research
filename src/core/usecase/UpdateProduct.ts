import { inject, injectable } from 'tsyringe'
import type { IMarketplaceAdapter } from '../domain/interfaces'
import type { Product } from '../domain/types'

interface UpdateProductRequest {
  productId: string
  accessToken: string
  data: Partial<Product>
  marketplace?: string
}

@injectable()
export class UpdateProduct {
  constructor(
    @inject('MLMarketplaceAdapter') private mlAdapter: IMarketplaceAdapter,
    @inject('ShopifyMarketplaceAdapter') private shopifyAdapter: IMarketplaceAdapter
  ) { }

  async execute(request: UpdateProductRequest): Promise<void> {
    const { productId, accessToken, data, marketplace = 'mercadolibre' } = request

    // Escoger el adapter correcto
    const adapter = marketplace === 'shopify' ? this.shopifyAdapter : this.mlAdapter

    // Validar que al menos hay un campo para actualizar
    if (!data || Object.keys(data).length === 0) {
      throw new Error('No data to update')
    }

    // Procesar imágenes si vienen en formato base64
    if (data.pictures && Array.isArray(data.pictures) && data.pictures.length > 0) {
      const processedPictures: any[] = []

      for (const pic of data.pictures) {
        const source = typeof pic === 'string' ? pic : pic.source

        if (source && source.startsWith('data:image/')) {
          // Es base64, subir al marketplace (solo ML por ahora soporta esto vía uploadImage)
          console.log('📤 Procesando imagen base64 para actualización...')
          try {
            const file = await this.base64ToFile(source)
            const uploadedUrl = await adapter.uploadImage(file, accessToken)
            processedPictures.push({ source: uploadedUrl })
            console.log('✅ Imagen subida y procesada:', uploadedUrl)
          } catch (error) {
            console.error('❌ Error procesando imagen en update:', error)
            // Mantener el base64 si falla o ignorar? ML fallará si le mandamos base64.
            // Por ahora mantenemos el original si no podemos procesarlo
            processedPictures.push(typeof pic === 'string' ? { source: pic } : pic)
          }
        } else {
          // Ya es una URL o formato correcto
          processedPictures.push(typeof pic === 'string' ? { source: pic } : pic)
        }
      }

      data.pictures = processedPictures
    }

    // Actualizar producto
    await adapter.updateProduct(productId, data, accessToken)
  }

  private async base64ToFile(base64: string): Promise<File> {
    const [header, data] = base64.split(',')
    const mimeMatch = header.match(/data:(.*?);/)
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg'

    const buffer = Buffer.from(data, 'base64')
    const blob = new Blob([buffer], { type: mimeType })
    return new File([blob], 'image.jpg', { type: mimeType })
  }
} 