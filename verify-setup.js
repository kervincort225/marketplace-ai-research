// Script de verificación para el MVP de Marketplace
const fs = require('fs');
const path = require('path');

console.log('🔍 Verificando configuración del MVP...\n');

// Verificar si existe .env.local
const envPath = path.join(__dirname, '.env.local');
if (fs.existsSync(envPath)) {
  console.log('✅ Archivo .env.local encontrado');
  
  // Leer contenido (sin mostrar secretos)
  const envContent = fs.readFileSync(envPath, 'utf8');
  const hasClientId = envContent.includes('MERCADOLIBRE_CLIENT_ID=') && !envContent.includes('your_client_id_here');
  const hasClientSecret = envContent.includes('MERCADOLIBRE_CLIENT_SECRET=') && !envContent.includes('your_client_secret_here');
  
  console.log(hasClientId ? '✅ CLIENT_ID configurado' : '❌ CLIENT_ID no configurado');
  console.log(hasClientSecret ? '✅ CLIENT_SECRET configurado' : '❌ CLIENT_SECRET no configurado');
  
  if (!hasClientId || !hasClientSecret) {
    console.log('\n🚨 Configura tus credenciales en .env.local antes de continuar');
  }
} else {
  console.log('❌ Archivo .env.local no encontrado');
  console.log('💡 Crea el archivo .env.local con tus credenciales');
}

// Verificar dependencias
console.log('\n📦 Verificando dependencias...');
try {
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
  const requiredDeps = ['next', 'react', 'axios', 'tailwindcss'];
  
  requiredDeps.forEach(dep => {
    if (packageJson.dependencies[dep] || packageJson.devDependencies[dep]) {
      console.log(`✅ ${dep} instalado`);
    } else {
      console.log(`❌ ${dep} no encontrado`);
    }
  });
} catch (error) {
  console.log('❌ Error leyendo package.json');
}

console.log('\n🚀 Si todo está ✅, ve a http://localhost:3000 y prueba la autenticación');
console.log('📚 Consulta el README.md para más información'); 