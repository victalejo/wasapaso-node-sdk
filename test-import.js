/**
 * Test simple de importación del SDK compilado
 */

const { WasapasoClient, WasapasoError } = require('./dist/index.js');

console.log('✓ Importación exitosa del SDK\n');

// Verificar que las clases existen
console.log('Verificando clases exportadas:');
console.log('  WasapasoClient:', typeof WasapasoClient === 'function' ? '✓' : '✗');
console.log('  WasapasoError:', typeof WasapasoError === 'function' ? '✓' : '✗');

// Crear una instancia de prueba
try {
  const client = new WasapasoClient({
    apiKey: 'test_key_123'
  });
  console.log('\n✓ Cliente creado correctamente');
  console.log('  Módulos disponibles:');
  console.log('    sessions:', typeof client.sessions === 'object' ? '✓' : '✗');
  console.log('    messages:', typeof client.messages === 'object' ? '✓' : '✗');
  console.log('    health:', typeof client.health === 'function' ? '✓' : '✗');
  console.log('    status:', typeof client.status === 'function' ? '✓' : '✗');
} catch (error) {
  console.error('\n✗ Error al crear cliente:', error.message);
  process.exit(1);
}

console.log('\n✅ ¡SDK funcionando correctamente!');
