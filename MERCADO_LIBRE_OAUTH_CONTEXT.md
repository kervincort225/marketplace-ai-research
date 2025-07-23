# **CONTEXTO COMPLETO - INTEGRACIÓN OAUTH CON MERCADO LIBRE**

## **🎯 OBJETIVO:**
Implementar autenticación OAuth con Mercado Libre en una aplicación Next.js para un marketplace AI research.

## **📋 ESTADO ACTUAL:**

### **✅ LO QUE FUNCIONA:**
- Aplicación Next.js corriendo en `localhost:3000`
- Túnel público con zrok: `https://lnznuga9chnz.share.zrok.io`
- Endpoints creados:
  - `/api/auth/mercadolibre` (genera URL de autorización)
  - `/api/auth/mercadolibre-appstore` (maneja callback)
  - `/api/auth/callback` (callback estándar)

### **❌ PROBLEMA ACTUAL:**
- Mercado Libre redirige a `/appstore/access` en lugar de OAuth2 estándar
- Error 400: "La aplicación no está preparada para conectarse a Mercado Libre"
- El flujo se interrumpe después de la autorización del usuario

## **🔧 CONFIGURACIÓN ACTUAL:**

### **Variables de entorno (.env.local):**
```
MERCADOLIBRE_CLIENT_ID=6311312230458035
MERCADOLIBRE_CLIENT_SECRET=4MzbHeWsIYo9lKK1pLKdeUXEfJMhKLnC
MERCADOLIBRE_REDIRECT_URI=https://lnznuga9chnz.share.zrok.io/api/auth/mercadolibre-appstore
```

### **URL de autorización generada:**
```
https://auth.mercadolibre.cl/authorization?response_type=code&client_id=6311312230458035&redirect_uri=https%3A%2F%2Flnznuga9chnz.share.zrok.io%2Fapi%2Fauth%2Fmercadolibre-appstore&scope=read%2Cwrite%2Coffline_access%2Curn%3Aml%3Amktp%3Acomunication%3A%2Fread-write%2Curn%3Aml%3Amktp%3Apublish-sync%3A%2Fread-write%2Curn%3Aml%3Amktp%3Aads%3A%2Fread-write%2Curn%3Aml%3Amktp%3Ainvoices%3A%2Fread-write%2Curn%3Aml%3Amktp%3Aoffers%3A%2Fread-write%2Curn%3Aml%3Amktp%3Aorders-shipments%3A%2Fread-write
```

## **🚨 PROBLEMA CRÍTICO:**
**NO hemos consultado la documentación oficial de Mercado Libre para OAuth.** Estamos asumiendo OAuth2 estándar, pero Mercado Libre puede tener su propio flujo específico.

## **📁 ARCHIVOS RELEVANTES:**

### **Código actual:**
- `src/lib/mercadolibre.ts` - Configuración y funciones de Mercado Libre
- `src/app/api/auth/mercadolibre/route.ts` - Genera URL de autorización
- `src/app/api/auth/mercadolibre-appstore/route.ts` - Maneja callback de appstore
- `src/app/api/auth/callback/route.ts` - Callback estándar

### **Configuración:**
- `.env.local` - Variables de entorno
- Consola de Mercado Libre - Redirect URI configurado

## **🔍 FLUJO ACTUAL:**

1. **Usuario visita:** `https://lnznuga9chnz.share.zrok.io/api/auth/mercadolibre`
2. **Se redirige a:** `https://auth.mercadolibre.cl/authorization?...`
3. **Usuario autoriza** en la pantalla de Mercado Libre
4. **Mercado Libre intenta:** `/appstore/access` con parámetros adicionales
5. **Error 400:** "La aplicación no está preparada para conectarse a Mercado Libre"

## **🎯 INSTRUCCIONES PARA LA PRÓXIMA IA:**

### **1. CONSULTAR DOCUMENTACIÓN OFICIAL:**
- Buscar documentación oficial de Mercado Libre para OAuth
- Verificar si `/appstore/access` es el endpoint correcto
- Comprobar parámetros específicos requeridos por Mercado Libre

### **2. INVESTIGAR:**
- ¿Mercado Libre usa OAuth2 estándar o un flujo personalizado?
- ¿Qué significa el error "La aplicación no está preparada"?
- ¿Hay configuración específica necesaria en la consola de desarrollador?

### **3. VERIFICAR CONFIGURACIÓN:**
- Estado de la aplicación en la consola de Mercado Libre
- Configuración de OAuth en la consola
- Scopes habilitados para la aplicación

### **4. IMPLEMENTAR SOLUCIÓN:**
Basándose en la documentación oficial, implementar el flujo correcto para Mercado Libre.

## **⚠️ NOTA IMPORTANTE:**
**PRIORIDAD: Leer documentación oficial antes de hacer más suposiciones sobre el flujo de OAuth de Mercado Libre.**

## **🔗 ENLACES ÚTILES:**
- [Documentación oficial de Mercado Libre](https://developers.mercadolibre.com/)
- [API de Mercado Libre](https://developers.mercadolibre.com/es/reference)
- [OAuth y autenticación](https://developers.mercadolibre.com/es/authentication-and-authorization) 