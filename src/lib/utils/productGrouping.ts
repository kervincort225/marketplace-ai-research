import type { Product } from '@/core/domain/types'

export interface GroupedProduct {
  masterKey: string
  title: string
  price: number
  currency_id: string
  totalStock: number
  marketplaces: Array<{
    name: 'mercadolibre' | 'shopify'
    id: string
    stock: number
    price: number
    status?: string
    permalink?: string
  }>
  thumbnail?: string
}

/**
 * Agrupa productos de diferentes marketplaces por SKU o título
 * Para MVP: agrupación simple sin necesidad de base de datos
 */
export function groupProductsByKey(products: Product[]): GroupedProduct[] {
  const grouped = new Map<string, GroupedProduct>()

  products.forEach((product) => {
    // Normalización agresiva para agrupar mejor por título
    // Usamos principalmente el título ya que los SKUs pueden variar o faltar entre marketplaces
    const key = product.title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Eliminar acentos
      .trim()
      .replace(/[^a-z0-9]/g, '-') // Reemplazar todo lo no-alfanumérico por guión
      .replace(/-+/g, '-') // Colapsar guiones múltiples
      .replace(/^-|-$/g, '') // Quitar guiones al inicio o final

    if (!grouped.has(key)) {
      // Primera vez que vemos este producto
      grouped.set(key, {
        masterKey: key,
        title: product.title,
        price: product.price,
        currency_id: product.currency_id,
        totalStock: 0,
        marketplaces: [],
        thumbnail: product.pictures?.[0]?.source
      })
    }

    const group = grouped.get(key)!

    // Agregar este marketplace al grupo
    group.marketplaces.push({
      name: product.marketplace || 'mercadolibre',
      id: product.id || '',
      stock: product.available_quantity,
      price: product.price,
      status: product.status,
      permalink: product.permalink
    })

    // Actualizar stock total
    group.totalStock += product.available_quantity

    // Actualizar precio (usar el más bajo)
    if (product.price < group.price) {
      group.price = product.price
    }

    // Actualizar thumbnail: Priorizar Shopify porque sus imágenes son más estables y directas
    const currentPic = product.pictures?.[0]?.source
    if (currentPic && currentPic.startsWith('http')) {
      const isShopify = (product.marketplace === 'shopify')
      const hasThumb = !!group.thumbnail && group.thumbnail.startsWith('http')
      const isPlaceholder = hasThumb && (group.thumbnail?.includes('placeholder') || group.thumbnail?.includes('no-image'))

      // Casos para actualizar:
      // 1. No hay imagen
      // 2. La imagen actual es un placeholder
      // 3. El producto actual es de Shopify (prioritario) y la imagen guardada NO es de Shopify
      if (!hasThumb || isPlaceholder || (isShopify && !group.marketplaces.some(m => m.name === 'shopify'))) {
        group.thumbnail = currentPic
      }
    }
  })

  return Array.from(grouped.values())
}

/**
 * Obtiene los marketplaces que faltan para un producto
 */
export function getMissingMarketplaces(
  group: GroupedProduct
): Array<'mercadolibre' | 'shopify'> {
  const availableMarketplaces: Array<'mercadolibre' | 'shopify'> = [
    'mercadolibre',
    'shopify'
  ]

  const existingMarketplaces = group.marketplaces.map(m => m.name)

  return availableMarketplaces.filter(
    m => !existingMarketplaces.includes(m)
  )
}

/**
 * Obtiene el nombre amigable del marketplace
 */
export function getMarketplaceName(marketplace: string): string {
  const names: Record<string, string> = {
    mercadolibre: 'MercadoLibre',
    shopify: 'Shopify',
    falabella: 'Falabella'
  }
  return names[marketplace] || marketplace
}

/**
 * Obtiene el emoji del marketplace
 */
export function getMarketplaceEmoji(marketplace: string): string {
  const emojis: Record<string, string> = {
    mercadolibre: '🟡',
    shopify: '🟢',
    falabella: '🔵'
  }
  return emojis[marketplace] || '⚪'
}
