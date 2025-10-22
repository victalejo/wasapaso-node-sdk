/**
 * Unit Tests for Messages Module
 */

import nock from 'nock';
import { WasapasoClient } from '../src/WasapasoClient';
import { Message } from '../src/types';

describe('Messages Module', () => {
  const API_KEY = 'wsk_test_key_123';
  const BASE_URL = 'https://api.wasapaso.com';
  let client: WasapasoClient;

  beforeEach(() => {
    nock.cleanAll();
    client = new WasapasoClient({ apiKey: API_KEY });
  });

  afterEach(() => {
    nock.cleanAll();
  });

  const mockMessage: Message = {
    _id: 'msg_123',
    sessionId: 'session_123',
    messageId: 'wamid_123',
    timestamp: Date.now(),
    from: '1234567890@c.us',
    fromMe: true,
    to: '0987654321@c.us',
    body: 'Test message',
    hasMedia: false,
    ack: 1,
    ackName: 'DEVICE',
    messageType: 'text',
    isForwarded: false,
    isStatus: false,
    isScheduled: false,
    isBroadcast: false,
    createdAt: '2025-10-22T12:00:00Z',
    updatedAt: '2025-10-22T12:00:00Z',
  };

  describe('send()', () => {
    it('should send a generic message', async () => {
      nock(BASE_URL)
        .post('/api/v1/messages/send', {
          sessionId: 'session_123',
          to: '1234567890@c.us',
          type: 'text',
          text: 'Hello!'
        })
        .reply(200, {
          success: true,
          data: mockMessage
        });

      const message = await client.messages.send({
        sessionId: 'session_123',
        to: '1234567890@c.us',
        type: 'text',
        text: 'Hello!'
      });

      expect(message).toEqual(mockMessage);
      expect(message._id).toBe('msg_123');
    });
  });

  describe('sendText()', () => {
    it('should send a text message', async () => {
      nock(BASE_URL)
        .post('/api/v1/messages/text', {
          sessionId: 'session_123',
          to: '1234567890@c.us',
          text: 'Hello World!'
        })
        .reply(200, {
          success: true,
          data: mockMessage
        });

      const message = await client.messages.sendText({
        sessionId: 'session_123',
        to: '1234567890@c.us',
        text: 'Hello World!'
      });

      expect(message.body).toBe('Test message');
    });

    it('should send text with mentions', async () => {
      nock(BASE_URL)
        .post('/api/v1/messages/text', {
          sessionId: 'session_123',
          to: '1234567890-group@g.us',
          text: 'Hello @user!',
          mentions: ['9876543210@c.us']
        })
        .reply(200, {
          success: true,
          data: { ...mockMessage, mentions: ['9876543210@c.us'] }
        });

      const message = await client.messages.sendText({
        sessionId: 'session_123',
        to: '1234567890-group@g.us',
        text: 'Hello @user!',
        mentions: ['9876543210@c.us']
      });

      expect(message.mentions).toEqual(['9876543210@c.us']);
    });

    it('should send text as reply', async () => {
      nock(BASE_URL)
        .post('/api/v1/messages/text', {
          sessionId: 'session_123',
          to: '1234567890@c.us',
          text: 'Reply text',
          replyTo: 'msg_original'
        })
        .reply(200, {
          success: true,
          data: {
            ...mockMessage,
            isReply: true,
            replyTo: {
              messageId: 'msg_original',
              body: 'Original message'
            }
          }
        });

      const message = await client.messages.sendText({
        sessionId: 'session_123',
        to: '1234567890@c.us',
        text: 'Reply text',
        replyTo: 'msg_original'
      });

      expect(message.isReply).toBe(true);
      expect(message.replyTo?.messageId).toBe('msg_original');
    });
  });

  describe('sendMedia()', () => {
    it('should send an image', async () => {
      const mediaMessage = {
        ...mockMessage,
        hasMedia: true,
        mediaUrl: 'https://example.com/image.jpg',
        mediaType: 'image',
        messageType: 'image' as const
      };

      nock(BASE_URL)
        .post('/api/v1/messages/media', {
          sessionId: 'session_123',
          to: '1234567890@c.us',
          mediaUrl: 'https://example.com/image.jpg',
          mediaType: 'image'
        })
        .reply(200, {
          success: true,
          data: mediaMessage
        });

      const message = await client.messages.sendMedia({
        sessionId: 'session_123',
        to: '1234567890@c.us',
        mediaUrl: 'https://example.com/image.jpg',
        mediaType: 'image'
      });

      expect(message.hasMedia).toBe(true);
      expect(message.mediaType).toBe('image');
    });

    it('should send media with caption', async () => {
      nock(BASE_URL)
        .post('/api/v1/messages/media', {
          sessionId: 'session_123',
          to: '1234567890@c.us',
          mediaUrl: 'https://example.com/photo.jpg',
          mediaType: 'image',
          caption: 'Check this out!'
        })
        .reply(200, {
          success: true,
          data: {
            ...mockMessage,
            body: 'Check this out!',
            hasMedia: true
          }
        });

      const message = await client.messages.sendMedia({
        sessionId: 'session_123',
        to: '1234567890@c.us',
        mediaUrl: 'https://example.com/photo.jpg',
        mediaType: 'image',
        caption: 'Check this out!'
      });

      expect(message.body).toBe('Check this out!');
    });

    it('should send document with filename', async () => {
      nock(BASE_URL)
        .post('/api/v1/messages/media', {
          sessionId: 'session_123',
          to: '1234567890@c.us',
          mediaUrl: 'https://example.com/doc.pdf',
          mediaType: 'document',
          fileName: 'Invoice.pdf'
        })
        .reply(200, {
          success: true,
          data: {
            ...mockMessage,
            hasMedia: true,
            mediaType: 'document',
            fileName: 'Invoice.pdf'
          }
        });

      const message = await client.messages.sendMedia({
        sessionId: 'session_123',
        to: '1234567890@c.us',
        mediaUrl: 'https://example.com/doc.pdf',
        mediaType: 'document',
        fileName: 'Invoice.pdf'
      });

      expect(message.fileName).toBe('Invoice.pdf');
    });
  });

  describe('list()', () => {
    it('should list all messages', async () => {
      const mockMessages = [
        mockMessage,
        { ...mockMessage, _id: 'msg_456', body: 'Second message' }
      ];

      nock(BASE_URL)
        .get('/api/v1/messages')
        .reply(200, {
          success: true,
          data: mockMessages
        });

      const messages = await client.messages.list();

      expect(messages).toHaveLength(2);
      expect(messages[0]._id).toBe('msg_123');
    });

    it('should filter messages by sessionId', async () => {
      nock(BASE_URL)
        .get('/api/v1/messages')
        .query({ sessionId: 'session_123' })
        .reply(200, {
          success: true,
          data: [mockMessage]
        });

      const messages = await client.messages.list({ sessionId: 'session_123' });

      expect(messages).toHaveLength(1);
    });

    it('should filter messages by sender', async () => {
      nock(BASE_URL)
        .get('/api/v1/messages')
        .query({ from: '1234567890@c.us' })
        .reply(200, {
          success: true,
          data: [mockMessage]
        });

      const messages = await client.messages.list({ from: '1234567890@c.us' });

      expect(messages[0].from).toBe('1234567890@c.us');
    });

    it('should filter media messages', async () => {
      nock(BASE_URL)
        .get('/api/v1/messages')
        .query({ hasMedia: 'true' })
        .reply(200, {
          success: true,
          data: [{ ...mockMessage, hasMedia: true }]
        });

      const messages = await client.messages.list({ hasMedia: true });

      expect(messages[0].hasMedia).toBe(true);
    });

    it('should apply limit and offset', async () => {
      nock(BASE_URL)
        .get('/api/v1/messages')
        .query({ limit: '10', offset: '20' })
        .reply(200, {
          success: true,
          data: [mockMessage]
        });

      const messages = await client.messages.list({ limit: 10, offset: 20 });

      expect(messages).toBeDefined();
    });
  });

  describe('get()', () => {
    it('should get a specific message', async () => {
      nock(BASE_URL)
        .get('/api/v1/messages/msg_123')
        .reply(200, {
          success: true,
          data: mockMessage
        });

      const message = await client.messages.get('msg_123');

      expect(message._id).toBe('msg_123');
    });

    it('should handle message not found', async () => {
      nock(BASE_URL)
        .get('/api/v1/messages/invalid_id')
        .reply(404, {
          success: false,
          error: 'Message not found'
        });

      await expect(client.messages.get('invalid_id')).rejects.toThrow();
    });
  });

  describe('markAsRead()', () => {
    it('should mark message as read', async () => {
      nock(BASE_URL)
        .post('/api/v1/messages/msg_123/read')
        .reply(200, {
          success: true,
          message: 'Message marked as read'
        });

      const result = await client.messages.markAsRead('msg_123');

      expect(result.success).toBe(true);
    });
  });

  describe('react()', () => {
    it('should react to a message with emoji', async () => {
      nock(BASE_URL)
        .post('/api/v1/messages/msg_123/react', {
          emoji: '👍'
        })
        .reply(200, {
          success: true,
          message: 'Reaction sent'
        });

      const result = await client.messages.react('msg_123', '👍');

      expect(result.success).toBe(true);
    });

    it('should remove reaction with empty emoji', async () => {
      nock(BASE_URL)
        .post('/api/v1/messages/msg_123/react', {
          emoji: ''
        })
        .reply(200, {
          success: true,
          message: 'Reaction removed'
        });

      const result = await client.messages.react('msg_123', '');

      expect(result.success).toBe(true);
    });
  });

  describe('delete()', () => {
    it('should delete a message', async () => {
      nock(BASE_URL)
        .delete('/api/v1/messages/msg_123')
        .reply(200, {
          success: true,
          message: 'Message deleted'
        });

      const result = await client.messages.delete('msg_123');

      expect(result.success).toBe(true);
    });
  });

  describe('sendBulkText()', () => {
    it('should send messages to multiple recipients', async () => {
      const recipients = ['1111111111@c.us', '2222222222@c.us'];

      nock(BASE_URL)
        .post('/api/v1/messages/text')
        .times(2)
        .reply(200, {
          success: true,
          data: mockMessage
        });

      const messages = await client.messages.sendBulkText(
        'session_123',
        recipients,
        'Bulk message',
        100
      );

      expect(messages).toHaveLength(2);
    }, 15000);

    it('should continue on individual failures', async () => {
      const recipients = ['1111111111@c.us', '2222222222@c.us', '3333333333@c.us'];

      nock(BASE_URL)
        .post('/api/v1/messages/text')
        .reply(200, {
          success: true,
          data: mockMessage
        })
        .post('/api/v1/messages/text')
        .reply(500, {
          success: false,
          error: 'Failed'
        })
        .post('/api/v1/messages/text')
        .reply(200, {
          success: true,
          data: mockMessage
        });

      // Mock console.error to suppress error output in tests
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const messages = await client.messages.sendBulkText(
        'session_123',
        recipients,
        'Bulk message',
        100
      );

      expect(messages).toHaveLength(2); // Only 2 successful
      expect(consoleErrorSpy).toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    }, 15000);
  });

  describe('waitUntilDelivered()', () => {
    it('should wait until message is delivered (ack >= 2)', async () => {
      nock(BASE_URL)
        .get('/api/v1/messages/msg_123')
        .reply(200, {
          success: true,
          data: { ...mockMessage, ack: 1 }
        })
        .get('/api/v1/messages/msg_123')
        .reply(200, {
          success: true,
          data: { ...mockMessage, ack: 2, ackName: 'DEVICE' }
        });

      const message = await client.messages.waitUntilDelivered('msg_123', 10000, 500);

      expect(message.ack).toBeGreaterThanOrEqual(2);
    });

    it('should throw error on delivery failure (ack = -1)', async () => {
      nock(BASE_URL)
        .get('/api/v1/messages/msg_123')
        .reply(200, {
          success: true,
          data: { ...mockMessage, ack: -1 }
        });

      await expect(
        client.messages.waitUntilDelivered('msg_123', 10000, 500)
      ).rejects.toThrow('Message delivery failed');
    });

    it('should timeout if message never delivers', async () => {
      nock(BASE_URL)
        .get('/api/v1/messages/msg_123')
        .times(10)
        .reply(200, {
          success: true,
          data: { ...mockMessage, ack: 0 }
        });

      await expect(
        client.messages.waitUntilDelivered('msg_123', 2000, 500)
      ).rejects.toThrow('Timeout waiting for message to be delivered');
    }, 15000);
  });
});
