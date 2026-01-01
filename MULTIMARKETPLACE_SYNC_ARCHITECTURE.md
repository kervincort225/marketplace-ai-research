# 🔄 Multi-Marketplace Sync Architecture

## 🎯 **OBJETIVO: PUBLICACIÓN SINCRONIZADA**

Cuando un usuario crea un producto, debe poder publicarlo en **múltiples marketplaces simultáneamente** con un solo click.

## 📐 **ARQUITECTURA PROPUESTA**

### **Fase 1: Publicación Multi-Marketplace (Implementar ahora)**

```typescript
// Usuario crea producto y selecciona marketplaces objetivo
{
  title: "iPhone 15 Pro Max",
  price: 999,
  stock: 5,
  targetMarketplaces: ['mercadolibre', 'shopify'] // ✅ Novedad
}

// Sistema publica en ambos automáticamente
MercadoLibre → MLC1234567 (creado)
Shopify      → 9876543210 (creado)
```

### **Fase 2: Inventario Unificado (Futuro)**

```typescript
// Producto maestro único
MasterProduct {
  id: 'master-001',
  sku: 'IPHONE-15-PRO-MAX',
  globalStock: 5,
  mappings: [
    { marketplace: 'mercadolibre', externalId: 'MLC1234567', stock: 5 },
    { marketplace: 'shopify', externalId: '9876543210', stock: 5 }
  ]
}

// Venta en ML → Actualiza stock en todos
MercadoLibre: -1 → globalStock: 4
Shopify: auto-sync → 4
```

---

## 🏗️ **IMPLEMENTACIÓN FASE 1**

### **1. Actualizar CreateProductRequest**

```typescript
// src/core/usecase/CreateProduct.ts
export interface CreateProductRequest {
  product: CreateProductDTO
  accessToken: string
  marketplaces: string[]  // ✅ Cambio: array en lugar de string único
  shopifyConfig?: {       // ✅ Nuevo: credenciales Shopify
    storeDomain: string
    accessToken: string
  }
}
```

### **2. Crear Marketplace Manager**

```typescript
// src/core/usecase/SyncProductToMarketplaces.ts
@injectable()
export class SyncProductToMarketplaces {
  constructor(
    @inject('MLMarketplaceAdapter') private mlAdapter: IMarketplaceAdapter,
    @inject('ShopifyMarketplaceAdapter') private shopifyAdapter: IMarketplaceAdapter
  ) {}

  async execute(request: SyncRequest): Promise<SyncResponse> {
    const results = []
    
    // Publicar en cada marketplace seleccionado
    for (const marketplace of request.marketplaces) {
      try {
        const adapter = this.getAdapter(marketplace)
        const productId = await adapter.createProduct(
          request.product,
          request.credentials[marketplace]
        )
        
        results.push({
          marketplace,
          success: true,
          externalId: productId
        })
      } catch (error) {
        results.push({
          marketplace,
          success: false,
          error: error.message
        })
      }
    }
    
    return { results }
  }
  
  private getAdapter(marketplace: string): IMarketplaceAdapter {
    switch (marketplace) {
      case 'mercadolibre': return this.mlAdapter
      case 'shopify': return this.shopifyAdapter
      default: throw new Error(`Unknown marketplace: ${marketplace}`)
    }
  }
}
```

### **3. Actualizar UI: ProductForm**

```tsx
// src/components/features/products/ProductForm.tsx
export function ProductForm({ onSuccess }: ProductFormProps) {
  const [selectedMarketplaces, setSelectedMarketplaces] = useState<string[]>(['mercadolibre'])
  
  return (
    <form onSubmit={handleSubmit}>
      {/* Campos existentes... */}
      
      {/* 🌟 NUEVO: Selector de marketplaces */}
      <div className="marketplace-selector">
        <h3>Publicar en:</h3>
        <label>
          <input 
            type="checkbox" 
            checked={selectedMarketplaces.includes('mercadolibre')}
            onChange={() => toggleMarketplace('mercadolibre')}
          />
          📱 MercadoLibre
        </label>
        
        <label>
          <input 
            type="checkbox" 
            checked={selectedMarketplaces.includes('shopify')}
            onChange={() => toggleMarketplace('shopify')}
            disabled={!shopifyConnected}
          />
          🛍️ Shopify {!shopifyConnected && '(Conectar primero)'}
        </label>
      </div>
      
      <button type="submit">
        Publicar en {selectedMarketplaces.length} marketplace(s)
      </button>
    </form>
  )
}
```

### **4. Crear ShopifyMarketplaceAdapter**

```typescript
// src/core/adapter/out/marketplace/shopify/ShopifyMarketplaceAdapter.ts
@injectable()
export class ShopifyMarketplaceAdapter implements IMarketplaceAdapter {
  
  async createProduct(product: Product, accessToken: string): Promise<string> {
    // Mapear Product universal → Shopify format
    const shopifyProduct = this.mapToShopifyFormat(product)
    
    const response = await fetch(
      `https://${storeDomain}/admin/api/2024-10/products.json`,
      {
        method: 'POST',
        headers: {
          'X-Shopify-Access-Token': accessToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ product: shopifyProduct })
      }
    )
    
    const data = await response.json()
    return data.product.id.toString()
  }
  
  private mapToShopifyFormat(product: Product) {
    return {
      title: product.title,
      body_html: product.description,
      vendor: product.brand || 'Unknown',
      product_type: product.category,
      status: product.status === 'active' ? 'active' : 'draft',
      variants: [{
        price: product.price.toString(),
        sku: product.sku,
        inventory_quantity: product.available_quantity,
        inventory_management: 'shopify'
      }],
      images: product.pictures?.map(url => ({ src: url })) || []
    }
  }
}
```

---

## 🎯 **FLUJO COMPLETO**

```
1. Usuario crea producto en UI
   ├── Llena formulario (título, precio, stock, imágenes)
   └── Selecciona marketplaces: ✅ ML + ✅ Shopify

2. Click "Publicar"
   └── POST /api/products/sync
       ├── marketplaces: ['mercadolibre', 'shopify']
       └── product: { title, price, stock }

3. Backend: SyncProductToMarketplaces.execute()
   ├── Publicar en MercadoLibre → MLC1234567
   └── Publicar en Shopify → 9876543210

4. Respuesta al usuario:
   ✅ Publicado en MercadoLibre (MLC1234567)
   ✅ Publicado en Shopify (9876543210)
```

---

## 📊 **BASE DE DATOS (Fase 2 - Opcional)**

```sql
-- Tabla de productos maestros
CREATE TABLE master_products (
  id UUID PRIMARY KEY,
  user_id INTEGER NOT NULL,
  sku VARCHAR(100) UNIQUE,
  title VARCHAR(255),
  global_stock INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Mapeo a marketplaces externos
CREATE TABLE product_mappings (
  id UUID PRIMARY KEY,
  master_product_id UUID REFERENCES master_products(id),
  marketplace VARCHAR(50),     -- 'mercadolibre', 'shopify'
  external_id VARCHAR(100),    -- ID del marketplace
  marketplace_stock INTEGER,   -- Stock específico del marketplace
  sync_enabled BOOLEAN DEFAULT true,
  last_synced_at TIMESTAMP,
  UNIQUE(master_product_id, marketplace)
);

-- Log de sincronizaciones
CREATE TABLE stock_movements (
  id UUID PRIMARY KEY,
  master_product_id UUID,
  marketplace VARCHAR(50),
  movement_type VARCHAR(20),   -- 'sale', 'restock', 'sync'
  quantity_change INTEGER,
  reason TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🚦 **IMPLEMENTACIÓN POR PASOS**

### **✅ Paso 1: Shopify Adapter básico (Esta semana)**
- Crear `ShopifyMarketplaceAdapter`
- Implementar `createProduct()` y `getUserProducts()`
- Probar con Development Store de Shopify

### **🔄 Paso 2: Sync Multi-Marketplace (Próxima semana)**
- Crear `SyncProductToMarketplaces` use case
- Actualizar UI con selector de marketplaces
- Testing publicación simultánea

### **📊 Paso 3: Inventario Unificado (Fase 2)**
- Implementar BD para productos maestros
- Webhooks para sincronizar stock en tiempo real
- Panel de gestión de sincronización

---

## 💡 **VENTAJAS DE ESTE ENFOQUE**

✅ **Escalable**: Agregar nuevo marketplace = nuevo adapter  
✅ **Mantenible**: Cada marketplace encapsulado  
✅ **Testeable**: Mocks fáciles por interfaz  
✅ **Universal**: Misma UI para todos los marketplaces  
✅ **Flexible**: Usuario elige dónde publicar
