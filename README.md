# 🛒 Marketplace AI Research - Plataforma Universal Multi-Marketplace

Una plataforma unificada para gestionar inventario y ventas en múltiples marketplaces, con arquitectura universal y enfoque en escalabilidad.

## 🎯 Características Principales

### ✅ **MVP MercadoLibre Completo (98%)**
- 🔐 Autenticación OAuth 2.0 con MercadoLibre Chile (MLC)
- 📦 CRUD completo de productos (crear, listar, editar, pausar, eliminar)
- 🔍 Sistema de filtrado universal (búsqueda, estado, ordenamiento)
- 📊 Dashboard con métricas universales (tiempo real)
- 🖼️ Gestión básica de imágenes
- 🏗️ Clean Architecture con Dependency Injection

### 🌟 **Filosofía Universal**
- 🎯 **Universal First**: Cada funcionalidad diseñada para N marketplaces
- 🔄 **Escalabilidad**: Agregar nuevo marketplace = configuración, no desarrollo
- 💰 **ROI maximizado**: Código reutilizable entre marketplaces
- � **Ventaja competitiva**: Plataforma verdaderamente universal

### 🔮 **Próximamente**
- 🏪 Integración Falabella (Fase 2)
- � Shopify, Ripley, WooCommerce
- 🤖 AI Research System para auto-investigación de APIs
- 🎯 Inventario unificado con detección de duplicados

## 🛠️ Stack Tecnológico

### **Frontend & Backend**
- **Framework**: Next.js 14 (App Router)
- **Lenguaje**: TypeScript
- **UI**: TailwindCSS + componentes custom modernos
- **Estado**: sessionStorage (dev) → cookies (prod)

### **Arquitectura**
- **Patrón**: Clean Architecture / Hexagonal
- **DI**: tsyringe + reflect-metadata
- **Estructura**: `src/core/` (domain, usecase, adapter, shared)

### **Integraciones**
- **API**: MercadoLibre Chile (MLC)
- **Auth**: OAuth 2.0 con scopes read/write/offline_access

## 📋 Prerrequisitos

Antes de comenzar, asegúrate de tener instalado:

- Node.js 18 o superior
- npm o yarn
- Una cuenta de MercadoLibre
- Una aplicación registrada en MercadoLibre Developers

## 🚀 Configuración Inicial

### 1. Registrar Aplicación en MercadoLibre

1. Ve a [MercadoLibre Developers](https://developers.mercadolibre.com.ar/)
2. Inicia sesión con tu cuenta de MercadoLibre
3. Crea una nueva aplicación
4. Configura la URL de redirección: `http://localhost:3000/api/auth/callback`
5. Guarda tu `Client ID` y `Client Secret`

### 2. Configurar Variables de Entorno

1. Copia el archivo de ejemplo:
   ```bash
   cp env.example .env.local
   ```

2. Edita `.env.local` con tus credenciales:
   ```env
   # MercadoLibre API Configuration
   MERCADOLIBRE_CLIENT_ID=tu_client_id_aqui
   MERCADOLIBRE_CLIENT_SECRET=tu_client_secret_aqui
   MERCADOLIBRE_REDIRECT_URI=http://localhost:3000/api/auth/callback
   MERCADOLIBRE_API_BASE_URL=https://api.mercadolibre.com

   # Next.js Configuration
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=tu_secret_aleatorio_aqui
   ```

### 3. Instalar Dependencias

```bash
npm install
```

### 4. Ejecutar la Aplicación

```bash
npm run dev
```

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000)

## 📁 Estructura del Proyecto

```
marketplace-ai-research/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── auth/
│   │   │       ├── callback/
│   │   │       └── mercadolibre/
│   │   ├── auth/
│   │   │   └── error/
│   │   ├── dashboard/
│   │   ├── products/
│   │   └── globals.css
│   ├── lib/
│   │   └── mercadolibre.ts
│   └── components/
├── public/
├── package.json
├── tailwind.config.ts
├── next.config.js
└── README.md
```

## 🔧 Uso del Sistema

### 1. Conectar con MercadoLibre

1. Abre la aplicación en tu navegador
2. Haz clic en "Conectar MercadoLibre"
3. Autoriza la aplicación en MercadoLibre
4. Serás redirigido al dashboard

### 2. Dashboard

El dashboard muestra:
- ✅ Información de tu cuenta de MercadoLibre
- ✅ Resumen de productos (próximamente funcional)
- ✅ Acciones rápidas para crear productos
- ✅ Guía de primeros pasos

### 3. Gestión de Productos

**Próximamente disponible:**
- Crear nuevos productos
- Editar productos existentes
- Gestionar inventario
- Actualizar precios

## 🔐 Seguridad

- Las credenciales se almacenan en variables de entorno
- Los tokens se guardan en cookies httpOnly
- Se implementa validación de estado CSRF
- Los tokens se renuevan automáticamente

## 🧪 Testing

Para probar la integración:

1. Asegúrate de tener credenciales válidas de MercadoLibre
2. Ejecuta la aplicación en modo desarrollo
3. Completa el flujo de autenticación
4. Verifica que la información del usuario se muestre correctamente

## 📚 API de MercadoLibre

### Endpoints Implementados

- `POST /oauth/token` - Obtener tokens de acceso
- `GET /users/me` - Información del usuario
- `GET /sites/{site_id}/categories` - Categorías disponibles
- `POST /items` - Crear productos (próximamente)
- `PUT /items/{item_id}` - Actualizar productos (próximamente)

### Documentación Oficial

- [MercadoLibre Developers](https://developers.mercadolibre.com.ar/)
- [API Documentation](https://developers.mercadolibre.com.ar/es_ar/api-docs-es)
- [OAuth 2.0 Guide](https://developers.mercadolibre.com.ar/es_ar/autenticacion-y-autorizacion)

## 🚧 Próximas Funcionalidades

### Fase 1: Productos (En desarrollo)
- [ ] Formulario para crear productos
- [ ] Subida de imágenes
- [ ] Selección de categorías
- [ ] Validación de datos

### Fase 2: Gestión
- [ ] Lista de productos publicados
- [ ] Edición de productos
- [ ] Gestión de stock
- [ ] Actualización de precios

### Fase 3: Automatización
- [ ] Sincronización automática
- [ ] Notificaciones de ventas
- [ ] Reportes de rendimiento
- [ ] Integración con otros marketplaces

## 🐛 Solución de Problemas

### Error: "Client ID no válido"
- Verifica que el `MERCADOLIBRE_CLIENT_ID` esté configurado correctamente
- Asegúrate de que la aplicación esté activa en MercadoLibre Developers

### Error: "Redirect URI no coincide"
- Verifica que la URL de redirección en tu aplicación de MercadoLibre sea exactamente: `http://localhost:3000/api/auth/callback`

### Error: "No se puede obtener el token"
- Verifica que el `MERCADOLIBRE_CLIENT_SECRET` esté configurado correctamente
- Verifica que los permisos de la aplicación incluyan `read`, `write`, y `offline_access`

## 🤝 Contribución

Este es un proyecto MVP. Si quieres contribuir:

1. Haz fork del repositorio
2. Crea una rama para tu feature
3. Implementa los cambios
4. Envía un pull request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 📞 Soporte

Si tienes problemas o preguntas:

1. Revisa la documentación de MercadoLibre
2. Verifica la configuración de variables de entorno
3. Consulta los logs de la aplicación
4. Abre un issue en el repositorio

---

## 🎉 Estado del Proyecto

**Versión**: 0.1.0 (MVP)  
**Estado**: En desarrollo activo  
**Próxima versión**: Implementación de formulario para crear productos

¡Gracias por usar Marketplace MVP! 🚀 