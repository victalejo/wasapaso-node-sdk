/**
 * Ejemplo de servidor webhook
 * Muestra cómo manejar eventos entrantes de WhatsApp
 */

import express from 'express';
import { WasapasoClient } from 'wasapaso-sdk';

const app = express();
app.use(express.json());

const client = new WasapasoClient({
  apiKey: process.env.WASAPASO_API_KEY || 'wsk_your_api_key_here'
});

// Webhook endpoint para recibir eventos
app.post('/webhook', async (req, res) => {
  const { event, session, payload } = req.body;

  console.log(`\nEvento recibido: ${event}`);
  console.log('Sesión:', session);
  console.log('Payload:', JSON.stringify(payload, null, 2));

  try {
    // Manejar diferentes tipos de eventos
    switch (event) {
      case 'message':
        // Nuevo mensaje recibido
        if (!payload.fromMe) {
          await handleIncomingMessage(session, payload);
        }
        break;

      case 'message.ack':
        // Confirmación de lectura
        console.log(`Estado del mensaje ${payload.id}: ${payload.ack}`);
        break;

      case 'message.reaction':
        // Reacción a mensaje
        console.log(`Reacción recibida: ${payload.reaction.text}`);
        break;

      case 'session.status':
        // Cambio de estado de sesión
        console.log(`Estado de sesión: ${payload.status}`);
        break;

      default:
        console.log(`Evento no manejado: ${event}`);
    }

    res.json({ received: true });

  } catch (error: any) {
    console.error('Error procesando webhook:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Función para manejar mensajes entrantes
async function handleIncomingMessage(sessionId: string, message: any) {
  const { from, body, id } = message;

  console.log(`Mensaje de ${from}: ${body}`);

  // Respuesta automática basada en el contenido
  let responseText = '';

  if (body.toLowerCase().includes('hola')) {
    responseText = '¡Hola! ¿En qué puedo ayudarte?';
  } else if (body.toLowerCase().includes('precio')) {
    responseText = 'Nuestros precios comienzan desde $10. ¿Deseas más información?';
  } else if (body.toLowerCase().includes('horario')) {
    responseText = 'Estamos disponibles de Lunes a Viernes, 9AM - 6PM.';
  } else {
    responseText = 'Gracias por tu mensaje. Un agente te responderá pronto.';
  }

  // Enviar respuesta
  try {
    await client.messages.sendText({
      sessionId,
      to: from,
      text: responseText,
      replyTo: id
    });
    console.log(`✓ Respuesta enviada a ${from}`);

    // Marcar como leído
    await client.messages.markAsRead(id);
  } catch (error: any) {
    console.error(`✗ Error enviando respuesta: ${error.message}`);
  }
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor webhook escuchando en puerto ${PORT}`);
  console.log(`URL del webhook: http://localhost:${PORT}/webhook`);
  console.log('\nConfigura este webhook en tu sesión de Wasapaso.');
});
