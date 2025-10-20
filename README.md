# Wasapaso SDK for Node.js

[![NPM Version](https://img.shields.io/npm/v/wasapaso-sdk?style=flat-square)](https://www.npmjs.com/package/wasapaso-sdk)
[![NPM Downloads](https://img.shields.io/npm/dm/wasapaso-sdk?style=flat-square)](https://www.npmjs.com/package/wasapaso-sdk)
[![License](https://img.shields.io/npm/l/wasapaso-sdk?style=flat-square)](https://github.com/victalejo/wasapaso-node-sdk/blob/main/LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![GitHub Stars](https://img.shields.io/github/stars/victalejo/wasapaso-node-sdk?style=flat-square)](https://github.com/victalejo/wasapaso-node-sdk)

SDK oficial de Node.js/TypeScript con soporte completo de tipos para la API de Wasapaso.

## Instalación

```bash
npm install wasapaso-sdk
```

## Inicio Rápido

```typescript
import { WasapasoClient } from 'wasapaso-sdk';

// Inicializar el cliente
const client = new WasapasoClient({
  apiKey: 'wsk_your_api_key_here'
});

// Crear una sesión
const session = await client.sessions.create({
  name: 'Mi WhatsApp Business'
});

// Iniciar la sesión
await client.sessions.start(session._id);

// Obtener el código QR
const qr = await client.sessions.getQR(session._id);
console.log('Escanea este código QR:', qr.qr);

// Esperar a que la sesión esté lista
await client.sessions.waitUntilReady(session._id);

// Enviar un mensaje
const message = await client.messages.sendText({
  sessionId: session._id,
  to: '1234567890@c.us',
  text: '¡Hola desde Wasapaso!'
});

console.log('Mensaje enviado:', message.messageId);
```

## Configuración

### Opciones del Cliente

```typescript
const client = new WasapasoClient({
  apiKey: 'wsk_your_api_key_here',    // Requerido
  baseURL: 'https://api.wasapaso.com', // Opcional (default)
  timeout: 30000,                      // Opcional (30s default)
  retries: 3,                          // Opcional (3 default)
  retryDelay: 1000                     // Opcional (1s default)
});
```

## Gestión de Sesiones

### Crear una Sesión

```typescript
const session = await client.sessions.create({
  name: 'Atención al Cliente',
  webhookUrl: 'https://mi-app.com/webhook',
  webhookEvents: ['message', 'message.ack', 'session.status'],
  metadata: {
    department: 'sales',
    region: 'LATAM'
  }
});
```

### Listar Sesiones

```typescript
const sessions = await client.sessions.list();

sessions.forEach(session => {
  console.log(`${session.name}: ${session.status}`);
});
```

### Obtener Detalles de una Sesión

```typescript
const session = await client.sessions.get('session_123');
console.log('Estado:', session.status);
console.log('Número:', session.phoneNumber);
```

### Iniciar una Sesión

```typescript
// Iniciar la sesión
await client.sessions.start('session_123');

// Obtener código QR para escanear
const qr = await client.sessions.getQR('session_123');
console.log('QR:', qr.qr);

// O usar código de emparejamiento
const pairing = await client.sessions.requestPairingCode('session_123', '+1234567890');
console.log('Código:', pairing.code);

// Esperar a que esté lista
const readySession = await client.sessions.waitUntilReady('session_123');
console.log('¡Sesión lista!');
```

### Detener una Sesión

```typescript
await client.sessions.stop('session_123');
```

### Actualizar una Sesión

```typescript
const updated = await client.sessions.update('session_123', {
  name: 'Nuevo Nombre',
  webhookUrl: 'https://nuevo-webhook.com/events'
});
```

### Eliminar una Sesión

```typescript
await client.sessions.delete('session_123');
```

## Envío de Mensajes

### Enviar Mensaje de Texto

```typescript
const message = await client.messages.sendText({
  sessionId: 'session_123',
  to: '1234567890@c.us',
  text: '¡Hola! ¿Cómo estás?'
});
```

### Enviar Mensaje con Menciones

```typescript
// Para grupos
const message = await client.messages.sendText({
  sessionId: 'session_123',
  to: '1234567890-group@g.us',
  text: 'Hola @1234567890!',
  mentions: ['1234567890@c.us']
});
```

### Responder a un Mensaje

```typescript
const message = await client.messages.sendText({
  sessionId: 'session_123',
  to: '1234567890@c.us',
  text: 'Esta es mi respuesta',
  replyTo: 'message_id_to_reply_to'
});
```

### Enviar Imagen

```typescript
const message = await client.messages.sendMedia({
  sessionId: 'session_123',
  to: '1234567890@c.us',
  mediaUrl: 'https://ejemplo.com/imagen.jpg',
  mediaType: 'image',
  caption: '¡Mira esta imagen!'
});
```

### Enviar Video

```typescript
const message = await client.messages.sendMedia({
  sessionId: 'session_123',
  to: '1234567890@c.us',
  mediaUrl: 'https://ejemplo.com/video.mp4',
  mediaType: 'video',
  caption: 'Video tutorial'
});
```

### Enviar Audio

```typescript
const message = await client.messages.sendMedia({
  sessionId: 'session_123',
  to: '1234567890@c.us',
  mediaUrl: 'https://ejemplo.com/audio.mp3',
  mediaType: 'audio'
});
```

### Enviar Documento

```typescript
const message = await client.messages.sendMedia({
  sessionId: 'session_123',
  to: '1234567890@c.us',
  mediaUrl: 'https://ejemplo.com/documento.pdf',
  mediaType: 'document',
  fileName: 'Factura_2024.pdf'
});
```

## Gestión de Mensajes

### Listar Mensajes

```typescript
// Todos los mensajes de una sesión
const messages = await client.messages.list({
  sessionId: 'session_123',
  limit: 100
});

// Mensajes de un contacto específico
const contactMessages = await client.messages.list({
  sessionId: 'session_123',
  from: '1234567890@c.us'
});

// Solo mensajes con media
const mediaMessages = await client.messages.list({
  sessionId: 'session_123',
  hasMedia: true
});

// Mensajes en un rango de fechas
const recentMessages = await client.messages.list({
  sessionId: 'session_123',
  startDate: '2024-01-01T00:00:00Z',
  endDate: '2024-01-31T23:59:59Z'
});
```

### Obtener un Mensaje

```typescript
const message = await client.messages.get('msg_123');
console.log('Texto:', message.body);
console.log('Estado:', message.ackName); // 'DELIVERED', 'READ', etc.
```

### Marcar como Leído

```typescript
await client.messages.markAsRead('msg_123');
```

### Reaccionar a un Mensaje

```typescript
// Agregar reacción
await client.messages.react('msg_123', '👍');

// Remover reacción
await client.messages.react('msg_123', '');
```

### Eliminar un Mensaje

```typescript
await client.messages.delete('msg_123');
```

### Envío Masivo

```typescript
const recipients = [
  '1234567890@c.us',
  '0987654321@c.us',
  '5555555555@c.us'
];

const messages = await client.messages.sendBulkText(
  'session_123',
  recipients,
  '¡Oferta especial para ti!',
  2000 // 2 segundos entre mensajes
);

console.log(`Enviados ${messages.length} mensajes`);
```

### Esperar Confirmación de Entrega

```typescript
const message = await client.messages.sendText({
  sessionId: 'session_123',
  to: '1234567890@c.us',
  text: 'Mensaje importante'
});

// Esperar hasta que sea entregado
await client.messages.waitUntilDelivered(message._id);
console.log('¡Mensaje entregado!');
```

## Manejo de Errores

```typescript
import { WasapasoError } from 'wasapaso-sdk';

try {
  const message = await client.messages.sendText({
    sessionId: 'session_123',
    to: '1234567890@c.us',
    text: 'Hola'
  });
} catch (error) {
  if (error instanceof WasapasoError) {
    console.error('Error de Wasapaso:', error.message);
    console.error('Código de estado:', error.statusCode);
    console.error('Respuesta:', error.response);

    // Manejar errores específicos
    if (error.statusCode === 429) {
      console.error('Rate limit excedido');
    } else if (error.statusCode === 401) {
      console.error('API Key inválida');
    } else if (error.statusCode === 404) {
      console.error('Sesión no encontrada');
    }
  } else {
    console.error('Error desconocido:', error);
  }
}
```

## Health Check y Estado

### Verificar Estado de la API

```typescript
// Health check básico
const health = await client.health();
console.log('API versión:', health.version);

// Estado con información del usuario
const status = await client.status();
console.log('Usuario:', status.user.email);
console.log('Permisos:', status.apiKey.permissions);
console.log('Rate limits:', status.apiKey.rateLimit);
console.log('Uso:', status.apiKey.usage);
```

## Tipos TypeScript

El SDK incluye tipos completos para todas las operaciones:

```typescript
import {
  Session,
  SessionStatus,
  Message,
  MessageType,
  CreateSessionOptions,
  SendTextMessageRequest,
  SendMediaMessageRequest,
  MessageFilters,
  ApiKeyPermissions,
  WasapasoError
} from 'wasapaso-sdk';
```

## Webhooks

Configura webhooks al crear o actualizar sesiones:

```typescript
const session = await client.sessions.create({
  name: 'Mi Sesión',
  webhookUrl: 'https://mi-app.com/webhook',
  webhookEvents: [
    'message',           // Mensajes recibidos
    'message.any',       // Cualquier evento de mensaje
    'message.ack',       // Confirmaciones de lectura
    'message.reaction',  // Reacciones
    'session.status'     // Cambios de estado de sesión
  ]
});
```

Tu webhook recibirá peticiones POST con eventos como:

```json
{
  "event": "message",
  "session": "session_123",
  "payload": {
    "from": "1234567890@c.us",
    "body": "Hola",
    "timestamp": 1234567890
  }
}
```

## Ejemplos Avanzados

### Bot de Respuestas Automáticas

```typescript
// Configurar webhook que maneje mensajes entrantes
const session = await client.sessions.create({
  name: 'Bot de Soporte',
  webhookUrl: 'https://mi-app.com/webhook'
});

// En tu servidor webhook:
app.post('/webhook', async (req, res) => {
  const { event, session, payload } = req.body;

  if (event === 'message' && !payload.fromMe) {
    // Responder automáticamente
    await client.messages.sendText({
      sessionId: session,
      to: payload.from,
      text: '¡Gracias por tu mensaje! Te responderemos pronto.',
      replyTo: payload.id
    });
  }

  res.json({ received: true });
});
```

### Monitorear Estado de Sesión

```typescript
async function monitorSession(sessionId: string) {
  while (true) {
    const session = await client.sessions.get(sessionId);
    console.log(`Estado: ${session.status}`);

    if (session.status === 'FAILED') {
      console.error('Sesión falló, reiniciando...');
      await client.sessions.start(sessionId);
    }

    await new Promise(resolve => setTimeout(resolve, 5000)); // Check cada 5s
  }
}
```

### Envío con Reintentos Personalizados

```typescript
async function sendWithRetry(
  client: WasapasoClient,
  request: SendTextMessageRequest,
  maxRetries = 3
) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await client.messages.sendText(request);
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
}
```

## Soporte y Documentación

- [Documentación de la API](https://docs.wasapaso.com)
- [Ejemplos](https://github.com/wasapaso/sdk/tree/main/examples)
- [Soporte](mailto:support@wasapaso.com)

## Licencia

MIT
