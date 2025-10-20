/**
 * Ejemplo de monitoreo de mensajes
 * Muestra cómo consultar y filtrar mensajes
 */

import { WasapasoClient } from 'wasapaso-sdk';

async function main() {
  const client = new WasapasoClient({
    apiKey: process.env.WASAPASO_API_KEY || 'wsk_your_api_key_here'
  });

  const sessionId = 'session_123'; // Reemplazar con tu session ID

  try {
    // 1. Obtener todos los mensajes recientes
    console.log('Obteniendo mensajes recientes...');
    const recentMessages = await client.messages.list({
      sessionId,
      limit: 50
    });
    console.log(`✓ ${recentMessages.length} mensajes obtenidos`);

    // 2. Filtrar por contacto específico
    console.log('\nMensajes de un contacto específico...');
    const contactMessages = await client.messages.list({
      sessionId,
      from: '1234567890@c.us',
      limit: 20
    });
    console.log(`✓ ${contactMessages.length} mensajes del contacto`);

    // 3. Solo mensajes con media
    console.log('\nMensajes con archivos multimedia...');
    const mediaMessages = await client.messages.list({
      sessionId,
      hasMedia: true,
      limit: 10
    });
    console.log(`✓ ${mediaMessages.length} mensajes con media`);
    mediaMessages.forEach(msg => {
      console.log(`  - ${msg.mediaType}: ${msg.fileName || 'sin nombre'}`);
    });

    // 4. Mensajes enviados por nosotros
    console.log('\nMensajes enviados...');
    const sentMessages = await client.messages.list({
      sessionId,
      fromMe: true,
      limit: 20
    });
    console.log(`✓ ${sentMessages.length} mensajes enviados`);

    // 5. Estadísticas de mensajes
    console.log('\nEstadísticas:');
    const stats = {
      total: recentMessages.length,
      received: recentMessages.filter(m => !m.fromMe).length,
      sent: recentMessages.filter(m => m.fromMe).length,
      withMedia: recentMessages.filter(m => m.hasMedia).length,
      read: recentMessages.filter(m => m.ack >= 3).length,
      delivered: recentMessages.filter(m => m.ack >= 2).length,
      pending: recentMessages.filter(m => m.ack < 2).length
    };

    console.log('  Total:', stats.total);
    console.log('  Recibidos:', stats.received);
    console.log('  Enviados:', stats.sent);
    console.log('  Con media:', stats.withMedia);
    console.log('  Leídos:', stats.read);
    console.log('  Entregados:', stats.delivered);
    console.log('  Pendientes:', stats.pending);

    // 6. Mensajes por tipo
    console.log('\nMensajes por tipo:');
    const messagesByType = recentMessages.reduce((acc, msg) => {
      acc[msg.messageType] = (acc[msg.messageType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    Object.entries(messagesByType).forEach(([type, count]) => {
      console.log(`  ${type}: ${count}`);
    });

    // 7. Últimos 5 mensajes recibidos
    console.log('\nÚltimos 5 mensajes recibidos:');
    const lastReceived = recentMessages
      .filter(m => !m.fromMe)
      .slice(0, 5);

    lastReceived.forEach(msg => {
      const time = new Date(msg.timestamp * 1000).toLocaleString();
      console.log(`  [${time}] ${msg.from}: ${msg.body.substring(0, 50)}...`);
    });

  } catch (error: any) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

main();
