/**
 * Ejemplo de envío masivo de mensajes
 * Muestra cómo enviar mensajes a múltiples destinatarios
 */

import { WasapasoClient } from 'wasapaso-sdk';

async function main() {
  const client = new WasapasoClient({
    apiKey: process.env.WASAPASO_API_KEY || 'wsk_your_api_key_here'
  });

  const sessionId = 'session_123'; // Reemplazar con tu session ID

  // Lista de destinatarios
  const recipients = [
    '1234567890@c.us',
    '0987654321@c.us',
    '5555555555@c.us',
    // Agregar más números...
  ];

  try {
    console.log(`Enviando mensaje a ${recipients.length} destinatarios...\n`);

    // Enviar mensaje a todos con delay de 2 segundos entre cada uno
    const messages = await client.messages.sendBulkText(
      sessionId,
      recipients,
      '¡Hola! Este es un mensaje personalizado para ti.',
      2000 // 2 segundos entre mensajes para evitar rate limits
    );

    console.log(`\n✓ ${messages.length} mensajes enviados de ${recipients.length} intentos`);

    // Verificar entregas
    console.log('\nVerificando entregas...');
    let delivered = 0;
    for (const message of messages) {
      try {
        await client.messages.waitUntilDelivered(message._id, 10000);
        delivered++;
        console.log(`✓ Entregado a ${message.to}`);
      } catch (error) {
        console.log(`✗ No entregado a ${message.to}`);
      }
    }

    console.log(`\nResumen: ${delivered}/${messages.length} mensajes entregados`);

  } catch (error: any) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

main();
