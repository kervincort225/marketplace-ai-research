#!/usr/bin/env node
const http = require('http');

function testShopify() {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 8080,
      path: '/api/shopify/test',
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    };

    console.log('🧪 Testing Shopify connection...\n');

    const req = http.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        console.log('✅ Status Code:', res.statusCode);
        console.log('\n📋 Response:');
        try {
          const json = JSON.parse(data);
          console.log(JSON.stringify(json, null, 2));
          resolve(json);
        } catch (e) {
          console.log(data);
          resolve(data);
        }
      });
    });

    req.on('error', (error) => {
      console.error('❌ Error:', error.message);
      reject(error);
    });

    req.setTimeout(5000, () => {
      console.error('❌ Request timeout');
      req.destroy();
      reject(new Error('Timeout'));
    });

    req.end();
  });
}

// Esperar 3 segundos y ejecutar
setTimeout(async () => {
  try {
    await testShopify();
    process.exit(0);
  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  }
}, 3000);

console.log('⏳ Waiting for server to be ready...');
