import { injectable, inject } from 'tsyringe'
import type { IMarketplaceAdapter } from '@/core/domain/interfaces'
import type { CreateProductDTO, Product } from '@/core/domain/types'

export interface CreateProductRequest {
  product: CreateProductDTO
  accessToken: string
  marketplace: string
}

export interface CreateProductResponse {
  productId: string
  success: boolean
  message?: string
}

@injectable()
export class CreateProduct {
  constructor(
    @inject('IMarketplaceAdapter') private marketplaceAdapter: IMarketplaceAdapter
  ) {}

  async execute(request: CreateProductRequest): Promise<CreateProductResponse> {
    try {
      // Validate required fields
      this.validateProduct(request.product)
      
      // Process images: if base64, upload to ML first
      let processedPictures: string[] = []
      console.log('🔍 DEBUG - request.product.pictures:', request.product.pictures)
      console.log('🔍 DEBUG - pictures existe?', !!request.product.pictures)
      console.log('🔍 DEBUG - pictures.length:', request.product.pictures?.length)
      
      if (request.product.pictures && request.product.pictures.length > 0) {
        console.log('📸 Procesando', request.product.pictures.length, 'imágenes...')
        console.log('📸 Tipo de pictures:', typeof request.product.pictures, Array.isArray(request.product.pictures))
        console.log('📸 Pictures[0] sample:', request.product.pictures[0]?.substring(0, 100) + '...')
        console.log('📸 Pictures[0] typeof:', typeof request.product.pictures[0])
        console.log('📸 Pictures[0] startsWith data:image/?', request.product.pictures[0]?.startsWith('data:image/'))
        
        for (let i = 0; i < request.product.pictures.length; i++) {
          const picture = request.product.pictures[i]
          console.log(`📷 Procesando imagen ${i + 1}:`, picture.substring(0, 50) + '...')
          console.log(`📷 Imagen ${i + 1} inicia con data:image/?`, picture.startsWith('data:image/'))
          
          if (picture.startsWith('data:image/')) {
            // Es base64, convertir a File y subir a ML
            console.log('📤 Convirtiendo base64 a File...')
            try {
              const file = await this.base64ToFile(picture)
              console.log('✅ File creado:', file.name, `(${Math.round(file.size / 1024)}KB)`)
              
              console.log('📤 Subiendo a MercadoLibre...')
              const mlImageUrl = await this.marketplaceAdapter.uploadImage(file, request.accessToken)
              processedPictures.push(mlImageUrl)
              console.log('✅ Imagen subida exitosamente:', mlImageUrl)
            } catch (error: any) {
              console.error('❌ Error completo subiendo imagen:', error)
              console.error('❌ Stack trace:', error.stack)
              // Si falla, continuar sin esa imagen
            }
          } else {
            // Ya es una URL válida
            console.log('🔗 URL válida detectada, usando directamente')
            processedPictures.push(picture)
          }
        }
        console.log('📸 Imágenes procesadas:', processedPictures.length, 'de', request.product.pictures.length)
      } else {
        console.log('📸 No hay imágenes para procesar')
      }
      
      // Convert DTO to Product format with processed images
      const productForAdapter = this.convertDTOToProduct({
        ...request.product,
        pictures: processedPictures
      })
      
      // Create product in marketplace
      const productId = await this.marketplaceAdapter.createProduct(
        productForAdapter, 
        request.accessToken
      )
      
      return {
        productId,
        success: true,
        message: 'Product created successfully'
      }
    } catch (error: any) {
      return {
        productId: '',
        success: false,
        message: error.message || 'Failed to create product'
      }
    }
  }

  private async base64ToFile(base64: string): Promise<File> {
    // Extraer tipo MIME y datos
    const [header, data] = base64.split(',')
    const mimeMatch = header.match(/data:(.*?);/)
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg'
    
    // Convertir base64 a bytes
    const bytes = atob(data)
    const byteArray = new Uint8Array(bytes.length)
    for (let i = 0; i < bytes.length; i++) {
      byteArray[i] = bytes.charCodeAt(i)
    }
    
    // Crear File object
    const blob = new Blob([byteArray], { type: mimeType })
    return new File([blob], 'image.jpg', { type: mimeType })
  }

  private validateProduct(product: CreateProductDTO): void {
    if (!product.title) {
      throw new Error('Product title is required')
    }
    if (product.title.trim().length < 10) {
      throw new Error('El título debe tener al menos 10 caracteres. Incluye marca, modelo y características del producto.')
    }
    if (!product.category_id) {
      throw new Error('Product category is required')
    }
    if (!product.price || product.price <= 0) {
      throw new Error('Product price must be greater than 0')
    }
    if (!product.available_quantity || product.available_quantity < 0) {
      throw new Error('Product quantity must be 0 or greater')
    }
  }

  private convertDTOToProduct(dto: CreateProductDTO): Product {
    // Atributos según la categoría
    let requiredAttributes = []
    const titleLower = dto.title.toLowerCase()
    
    // Detectar marca genérica
    let brand = 'Genérico'
    if (titleLower.includes('apple') || titleLower.includes('iphone') || titleLower.includes('ipad') || titleLower.includes('macbook')) {
      brand = 'Apple'
    } else if (titleLower.includes('samsung') || titleLower.includes('galaxy')) {
      brand = 'Samsung'
    } else if (titleLower.includes('xiaomi') || titleLower.includes('redmi')) {
      brand = 'Xiaomi'
    } else if (titleLower.includes('sony') || titleLower.includes('playstation')) {
      brand = 'Sony'
    } else if (titleLower.includes('microsoft') || titleLower.includes('xbox')) {
      brand = 'Microsoft'
    } else if (titleLower.includes('nintendo')) {
      brand = 'Nintendo'
    } else if (titleLower.includes('hp') || titleLower.includes('dell') || titleLower.includes('lenovo') || titleLower.includes('asus')) {
      brand = titleLower.includes('hp') ? 'HP' : 
             titleLower.includes('dell') ? 'Dell' :
             titleLower.includes('lenovo') ? 'Lenovo' : 'Asus'
    }
    
    // CELULARES Y TABLETS (MLC1055)
    if (dto.category_id === 'MLC1055') {
      let ram = '4 GB'
      let memory = '128 GB'
      
      if (brand === 'Apple') {
        ram = '6 GB'
      }
      
      // Detectar memoria del título
      const memoryMatch = dto.title.match(/(\d+)\s*GB/i)
      if (memoryMatch) {
        memory = `${memoryMatch[1]} GB`
      }
      
      // Extraer modelo más específico del título
      let model = dto.title
      if (brand === 'Samsung' && titleLower.includes('galaxy')) {
        const galaxyMatch = dto.title.match(/galaxy\s+([a-z0-9\s]+)/i)
        model = galaxyMatch ? `Galaxy ${galaxyMatch[1].trim()}` : dto.title
      } else if (brand === 'Apple' && titleLower.includes('iphone')) {
        const iphoneMatch = dto.title.match(/iphone\s+([a-z0-9\s]+)/i)
        model = iphoneMatch ? `iPhone ${iphoneMatch[1].trim()}` : dto.title
      }
      
      requiredAttributes = [
        { id: 'BRAND', value_name: brand },
        { id: 'MODEL', value_name: model },
        { id: 'COLOR', value_name: 'Negro' },
        { id: 'IS_DUAL_SIM', value_name: 'No' },
        { id: 'CARRIER', value_name: 'Liberado' },
        { id: 'INTERNAL_MEMORY', value_name: memory },
        { id: 'RAM', value_name: ram },
        { id: 'GTIN', value_name: 'No aplica' } // ML requiere GTIN para celulares
      ]
    } 
    // COMPUTACIÓN - Notebooks (MLC1652) 
    else if (dto.category_id === 'MLC1652') {
      let os = 'Windows'
      let processor = 'Intel Core i5'
      
      // Detectar SO y procesador para Apple
      if (brand === 'Apple') {
        os = 'macOS'
        processor = 'Apple M1'
      }
      
      requiredAttributes = [
        { id: 'BRAND', value_name: brand },
        { id: 'MODEL', value_name: dto.title },
        { id: 'RAM', value_name: '8 GB' },
        { id: 'STORAGE_CAPACITY', value_name: '512 GB' },
        { id: 'PROCESSOR', value_name: processor },
        { id: 'OPERATING_SYSTEM', value_name: os }
      ]
    }
    // CONSOLAS DE VIDEOJUEGOS (MLC4839)
    else if (dto.category_id === 'MLC4839') {
      requiredAttributes = [
        { id: 'BRAND', value_name: brand },
        { id: 'MODEL', value_name: dto.title },
        { id: 'STORAGE_CAPACITY', value_name: '500 GB' }
      ]
    }
    // ELECTRÓNICA, AUDIO Y VIDEO - Otros (MLC1002)
    else if (dto.category_id === 'MLC1002') {
      // Detectar tamaño de pantalla del título
      let displaySize = '15.6 pulgadas'
      const sizeMatch = dto.title.match(/(\d+)\s*(pulgadas|"|'')/i)
      if (sizeMatch) {
        displaySize = `${sizeMatch[1]} pulgadas`
      }
      
      requiredAttributes = [
        { id: 'BRAND', value_name: brand },
        { id: 'MODEL', value_name: dto.title },
        { id: 'DISPLAY_SIZE', value_name: displaySize }
      ]
    }
    // CATEGORÍA GENÉRICA - Otras Categorías (MLC1953)
    else if (dto.category_id === 'MLC1953' || dto.category_id === 'MLC1459') {
      requiredAttributes = [
        { id: 'BRAND', value_name: brand }
      ]
    }
    // DEFAULT - Cualquier otra categoría
    else {
      requiredAttributes = [
        { id: 'BRAND', value_name: brand },
        { id: 'MODEL', value_name: dto.title }
      ]
    }

    return {
      title: dto.title,
      category_id: dto.category_id,
      price: dto.price,
      currency_id: dto.currency_id || 'CLP',
      available_quantity: dto.available_quantity,
      condition: dto.condition || 'new',
      listing_type_id: dto.listing_type_id || 'gold_special',
      description: dto.description,
      attributes: requiredAttributes,
      pictures: dto.pictures && dto.pictures.length > 0 
        ? dto.pictures.map(url => ({ source: url })) 
        : [{ source: 'https://via.placeholder.com/300x300/cccccc/666666?text=Producto' }]
    }
  }
} 