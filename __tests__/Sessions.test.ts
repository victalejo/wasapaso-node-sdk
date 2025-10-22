/**
 * Unit Tests for Sessions Module
 */

import nock from 'nock';
import { WasapasoClient } from '../src/WasapasoClient';
import { Session } from '../src/types';

describe('Sessions Module', () => {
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

  const mockSession: Session = {
    _id: 'session_123',
    userId: 'user_123',
    name: 'Test Session',
    wahaSessionName: 'waha_test_session',
    status: 'WORKING',
    phoneNumber: '+1234567890',
    isPaid: true,
    messageCount: 0,
    keywordNotificationsEnabled: false,
    createdAt: '2025-10-22T12:00:00Z',
    updatedAt: '2025-10-22T12:00:00Z',
  };

  describe('create()', () => {
    it('should create a new session', async () => {
      nock(BASE_URL)
        .post('/api/v1/sessions', {
          name: 'New Session',
          webhookUrl: 'https://example.com/webhook'
        })
        .reply(200, {
          success: true,
          data: mockSession
        });

      const session = await client.sessions.create({
        name: 'New Session',
        webhookUrl: 'https://example.com/webhook'
      });

      expect(session).toEqual(mockSession);
      expect(session._id).toBe('session_123');
      expect(session.name).toBe('Test Session');
    });

    it('should create session with webhook events', async () => {
      nock(BASE_URL)
        .post('/api/v1/sessions', {
          name: 'Session with Events',
          webhookEvents: ['message', 'message.ack']
        })
        .reply(200, {
          success: true,
          data: { ...mockSession, webhookEvents: ['message', 'message.ack'] }
        });

      const session = await client.sessions.create({
        name: 'Session with Events',
        webhookEvents: ['message', 'message.ack']
      });

      expect(session.webhookEvents).toEqual(['message', 'message.ack']);
    });
  });

  describe('list()', () => {
    it('should list all sessions', async () => {
      const mockSessions = [mockSession, { ...mockSession, _id: 'session_456', name: 'Session 2' }];

      nock(BASE_URL)
        .get('/api/v1/sessions')
        .reply(200, {
          success: true,
          data: mockSessions
        });

      const sessions = await client.sessions.list();

      expect(sessions).toHaveLength(2);
      expect(sessions[0]._id).toBe('session_123');
      expect(sessions[1]._id).toBe('session_456');
    });

    it('should return empty array when no sessions', async () => {
      nock(BASE_URL)
        .get('/api/v1/sessions')
        .reply(200, {
          success: true,
          data: []
        });

      const sessions = await client.sessions.list();

      expect(sessions).toHaveLength(0);
    });
  });

  describe('get()', () => {
    it('should get a specific session', async () => {
      nock(BASE_URL)
        .get('/api/v1/sessions/session_123')
        .reply(200, {
          success: true,
          data: mockSession
        });

      const session = await client.sessions.get('session_123');

      expect(session).toEqual(mockSession);
      expect(session._id).toBe('session_123');
    });

    it('should handle session not found', async () => {
      nock(BASE_URL)
        .get('/api/v1/sessions/invalid_id')
        .reply(404, {
          success: false,
          error: 'Session not found'
        });

      await expect(client.sessions.get('invalid_id')).rejects.toThrow();
    });
  });

  describe('getQR()', () => {
    it('should get QR code for session', async () => {
      const mockQR = {
        success: true,
        qr: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...'
      };

      nock(BASE_URL)
        .get('/api/v1/sessions/session_123/qr')
        .reply(200, mockQR);

      const qr = await client.sessions.getQR('session_123');

      expect(qr.success).toBe(true);
      expect(qr.qr).toBeDefined();
    });

    it('should handle QR not available', async () => {
      nock(BASE_URL)
        .get('/api/v1/sessions/session_123/qr')
        .reply(200, {
          success: false,
          message: 'QR code not available. Session may already be authenticated.'
        });

      const qr = await client.sessions.getQR('session_123');

      expect(qr.success).toBe(false);
      expect(qr.qr).toBeUndefined();
    });
  });

  describe('requestPairingCode()', () => {
    it('should request pairing code', async () => {
      const mockResponse = {
        success: true,
        code: '1234-5678'
      };

      nock(BASE_URL)
        .post('/api/v1/sessions/session_123/pair', {
          phoneNumber: '+1234567890'
        })
        .reply(200, mockResponse);

      const result = await client.sessions.requestPairingCode('session_123', '+1234567890');

      expect(result.success).toBe(true);
      expect(result.code).toBe('1234-5678');
    });
  });

  describe('start()', () => {
    it('should start a session', async () => {
      nock(BASE_URL)
        .post('/api/v1/sessions/session_123/start')
        .reply(200, {
          success: true,
          message: 'Session started'
        });

      const result = await client.sessions.start('session_123');

      expect(result.success).toBe(true);
    });
  });

  describe('stop()', () => {
    it('should stop a session', async () => {
      nock(BASE_URL)
        .post('/api/v1/sessions/session_123/stop')
        .reply(200, {
          success: true,
          message: 'Session stopped'
        });

      const result = await client.sessions.stop('session_123');

      expect(result.success).toBe(true);
    });
  });

  describe('update()', () => {
    it('should update session name', async () => {
      const updatedSession = { ...mockSession, name: 'Updated Name' };

      nock(BASE_URL)
        .patch('/api/v1/sessions/session_123', {
          name: 'Updated Name'
        })
        .reply(200, {
          success: true,
          data: updatedSession
        });

      const session = await client.sessions.update('session_123', {
        name: 'Updated Name'
      });

      expect(session.name).toBe('Updated Name');
    });

    it('should update webhook settings', async () => {
      const updatedSession = {
        ...mockSession,
        customWebhook: 'https://new-webhook.com',
        webhookEvents: ['message']
      };

      nock(BASE_URL)
        .patch('/api/v1/sessions/session_123', {
          customWebhook: 'https://new-webhook.com',
          webhookEvents: ['message']
        })
        .reply(200, {
          success: true,
          data: updatedSession
        });

      const session = await client.sessions.update('session_123', {
        customWebhook: 'https://new-webhook.com',
        webhookEvents: ['message']
      });

      expect(session.customWebhook).toBe('https://new-webhook.com');
      expect(session.webhookEvents).toEqual(['message']);
    });
  });

  describe('delete()', () => {
    it('should delete a session', async () => {
      nock(BASE_URL)
        .delete('/api/v1/sessions/session_123')
        .reply(200, {
          success: true,
          message: 'Session deleted'
        });

      const result = await client.sessions.delete('session_123');

      expect(result.success).toBe(true);
    });
  });

  describe('waitUntilReady()', () => {
    it('should wait until session is WORKING', async () => {
      nock(BASE_URL)
        .get('/api/v1/sessions/session_123')
        .reply(200, {
          success: true,
          data: { ...mockSession, status: 'STARTING' }
        })
        .get('/api/v1/sessions/session_123')
        .reply(200, {
          success: true,
          data: { ...mockSession, status: 'WORKING' }
        });

      const session = await client.sessions.waitUntilReady('session_123', 10000, 500);

      expect(session.status).toBe('WORKING');
    });

    it('should throw error on FAILED status', async () => {
      nock(BASE_URL)
        .get('/api/v1/sessions/session_123')
        .reply(200, {
          success: true,
          data: { ...mockSession, status: 'FAILED' }
        });

      await expect(
        client.sessions.waitUntilReady('session_123', 10000, 500)
      ).rejects.toThrow('Session failed to start');
    });

    it('should timeout if session never becomes ready', async () => {
      nock(BASE_URL)
        .get('/api/v1/sessions/session_123')
        .times(10)
        .reply(200, {
          success: true,
          data: { ...mockSession, status: 'STARTING' }
        });

      await expect(
        client.sessions.waitUntilReady('session_123', 2000, 500)
      ).rejects.toThrow('Timeout waiting for session to be ready');
    }, 15000);
  });
});
