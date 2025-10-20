/**
 * Ejemplo básico de uso del SDK de Wasapaso
 * Muestra cómo crear una sesión, autenticar y enviar mensajes
 */

import { WasapasoClient } from 'wasapaso-sdk';

async function main() {
  // Inicializar el cliente
  const client = new WasapasoClient({
    apiKey: process.env.WASAPASO_API_KEY || 'wsk_your_api_key_here'
  });

  try {
    // 1. Verificar que la API está funcionando
    console.log('Verificando conexión a la API...');
    const health = await client.health();
    console.log('✓ API funcionando, versión:', health.version);

    // 2. Obtener información de la cuenta
    const status = await client.status();
    console.log('✓ Autenticado como:', status.user.email);
    console.log('  Permisos:', status.apiKey.permissions);

    // 3. Crear una nueva sesión
    console.log('\nCreando sesión...');
    const session = await client.sessions.create({
      name: 'Mi Primera Sesión',
      metadata: {
        environment: 'example',
        purpose: 'testing'
      }
    });
    console.log('✓ Sesión creada:', session._id);

    // 4. Iniciar la sesión
    console.log('\nIniciando sesión...');
    await client.sessions.start(session._id);
    console.log('✓ Sesión iniciada');

    // 5. Obtener código QR
    console.log('\nObteniendo código QR...');
    const qr = await client.sessions.getQR(session._id);
    if (qr.qr) {
      console.log('✓ Código QR obtenido');
      console.log('  Escanea este QR con WhatsApp:');
      console.log(qr.qr);
    }

    // 6. Esperar a que la sesión esté lista
    console.log('\nEsperando autenticación...');
    console.log('  (Escanea el código QR con tu WhatsApp)');
    const readySession = await client.sessions.waitUntilReady(session._id, 120000);
    console.log('✓ Sesión autenticada y lista:', readySession.phoneNumber);

    // 7. Enviar un mensaje de prueba
    const testNumber = '1234567890@c.us'; // Reemplazar con un número real
    console.log(`\nEnviando mensaje a ${testNumber}...`);
    const message = await client.messages.sendText({
      sessionId: session._id,
      to: testNumber,
      text: '¡Hola! Este es un mensaje de prueba desde el SDK de Wasapaso.'
    });
    console.log('✓ Mensaje enviado:', message.messageId);

    // 8. Esperar confirmación de entrega
    console.log('\nEsperando confirmación de entrega...');
    await client.messages.waitUntilDelivered(message._id);
    console.log('✓ Mensaje entregado');

    // 9. Listar sesiones
    console.log('\nListando todas las sesiones...');
    const sessions = await client.sessions.list();
    console.log(`✓ Total de sesiones: ${sessions.length}`);
    sessions.forEach(s => {
      console.log(`  - ${s.name}: ${s.status}`);
    });

  } catch (error: any) {
    console.error('\n✗ Error:', error.message);
    if (error.statusCode) {
      console.error('  Código de estado:', error.statusCode);
    }
    process.exit(1);
  }
}

// Ejecutar el ejemplo
main();
