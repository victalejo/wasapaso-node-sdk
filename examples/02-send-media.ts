/**
 * Ejemplo de envío de archivos multimedia
 * Muestra cómo enviar imágenes, videos, audios y documentos
 */

import { WasapasoClient } from 'wasapaso-sdk';

async function main() {
  const client = new WasapasoClient({
    apiKey: process.env.WASAPASO_API_KEY || 'wsk_your_api_key_here'
  });

  const sessionId = 'session_123'; // Reemplazar con tu session ID
  const recipient = '1234567890@c.us'; // Reemplazar con número real

  try {
    // 1. Enviar imagen
    console.log('Enviando imagen...');
    const imageMessage = await client.messages.sendMedia({
      sessionId,
      to: recipient,
      mediaUrl: 'https://picsum.photos/800/600',
      mediaType: 'image',
      caption: '¡Mira esta imagen de ejemplo!'
    });
    console.log('✓ Imagen enviada:', imageMessage.messageId);

    // 2. Enviar video
    console.log('\nEnviando video...');
    const videoMessage = await client.messages.sendMedia({
      sessionId,
      to: recipient,
      mediaUrl: 'https://example.com/video.mp4',
      mediaType: 'video',
      caption: 'Video tutorial'
    });
    console.log('✓ Video enviado:', videoMessage.messageId);

    // 3. Enviar audio
    console.log('\nEnviando audio...');
    const audioMessage = await client.messages.sendMedia({
      sessionId,
      to: recipient,
      mediaUrl: 'https://example.com/audio.mp3',
      mediaType: 'audio'
    });
    console.log('✓ Audio enviado:', audioMessage.messageId);

    // 4. Enviar documento PDF
    console.log('\nEnviando documento...');
    const docMessage = await client.messages.sendMedia({
      sessionId,
      to: recipient,
      mediaUrl: 'https://example.com/invoice.pdf',
      mediaType: 'document',
      fileName: 'Factura_Enero_2024.pdf'
    });
    console.log('✓ Documento enviado:', docMessage.messageId);

    console.log('\n✓ Todos los archivos enviados exitosamente');

  } catch (error: any) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

main();
