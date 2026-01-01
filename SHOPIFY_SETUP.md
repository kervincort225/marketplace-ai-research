# 🛍️ Shopify Integration Setup Guide

## 📋 Paso 1: Crear Cuenta Shopify Partner (Gratis)

1. **Registrarse**: https://partners.shopify.com/signup
2. **Completar perfil** de desarrollador
3. **Acceder al Dashboard**: https://partners.shopify.com/

## 🏪 Paso 2: Crear Development Store

1. En Partner Dashboard → **Stores** → **Add store**
2. Seleccionar **Development store**
3. Configurar:
   - Store name: `marketplace-mvp-dev`
   - Store URL: `marketplace-mvp-dev.myshopify.com`
   - Password: (tu elección)
   - Purpose: **Build a custom app**

## 🔧 Paso 3: Crear Custom App

1. En tu Development Store → **Settings** → **Apps and sales channels**
2. Click **Develop apps** → **Create an app**
3. Nombre: `Marketplace AI Research`
4. Configurar **API Scopes**:
   ```
   read_products, write_products
   read_inventory, write_inventory
   read_orders, write_orders
   read_customers
   ```

## 🔑 Paso 4: Obtener Credenciales

Después de crear el app, obtendrás:

```env
SHOPIFY_STORE_DOMAIN=marketplace-mvp-dev.myshopify.com
SHOPIFY_API_KEY=your_api_key_here
SHOPIFY_API_SECRET=your_api_secret_here
SHOPIFY_ACCESS_TOKEN=shpat_xxxxxxxxxxxxx (después de instalar el app)
SHOPIFY_API_VERSION=2024-10
```

## 📊 Endpoints Principales

### REST Admin API

Base URL: `https://{store}.myshopify.com/admin/api/{version}/`

**Productos:**
- `GET /products.json` - Listar productos
- `POST /products.json` - Crear producto
- `PUT /products/{id}.json` - Actualizar producto
- `DELETE /products/{id}.json` - Eliminar producto
- `GET /products/{id}.json` - Obtener producto

**Inventory:**
- `GET /inventory_levels.json` - Niveles de inventario
- `POST /inventory_levels/set.json` - Actualizar stock

**Orders:**
- `GET /orders.json` - Listar órdenes
- `GET /orders/{id}.json` - Detalles de orden

## 🔄 Estructura de Producto Shopify

```json
{
  "product": {
    "id": 1234567890,
    "title": "iPhone 15 Pro Max",
    "body_html": "Descripción del producto...",
    "vendor": "Apple",
    "product_type": "Smartphones",
    "status": "active",
    "variants": [
      {
        "id": 9876543210,
        "title": "Default Title",
        "price": "999.99",
        "sku": "IPHONE-15-PRO-MAX",
        "inventory_quantity": 10,
        "inventory_management": "shopify"
      }
    ],
    "images": [
      {
        "id": 1234567890,
        "src": "https://cdn.shopify.com/...",
        "position": 1
      }
    ]
  }
}
```

## 🎯 Próximos Pasos de Implementación

1. ✅ Crear cuenta Partner
2. ✅ Crear Development Store
3. ✅ Crear Custom App y obtener credenciales
4. 🔄 Implementar `ShopifyMarketplaceAdapter`
5. 🔄 Mapear productos Shopify → UniversalProduct
6. 🔄 Probar CRUD de productos
7. 🔄 Validar filtros universales

## 📚 Recursos Útiles

- **Admin API Docs**: https://shopify.dev/docs/api/admin-rest
- **GraphQL Docs**: https://shopify.dev/docs/api/admin-graphql
- **Getting Started**: https://shopify.dev/docs/apps/getting-started
- **API Rate Limits**: https://shopify.dev/docs/api/usage/rate-limits
