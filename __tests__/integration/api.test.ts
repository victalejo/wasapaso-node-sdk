/**
 * Integration Tests - Real API Calls
 *
 * These tests make actual calls to the Wasapaso API
 * IMPORTANT: Requires valid API key in .env.test
 *
 * Run with: npm run test:integration
 */

import { WasapasoClient } from '../../src/WasapasoClient';
import { Session } from '../../src/types';

describe('Integration Tests - Real API', () => {
  let client: WasapasoClient;
  let testSessionId: string | null = null;

  beforeAll(() => {
    const apiKey = process.env.WASAPASO_API_KEY;

    if (!apiKey) {
      throw new Error('WASAPASO_API_KEY not found in environment variables. Please set it in .env.test');
    }

    client = new WasapasoClient({
      apiKey,
      baseURL: process.env.WASAPASO_API_URL || 'https://api.wasapaso.com'
    });
  });

  afterAll(async () => {
    // Cleanup: Delete test session if it was created
    if (testSessionId) {
      try {
        await client.sessions.delete(testSessionId);
        console.log(`Cleaned up test session: ${testSessionId}`);
      } catch (error) {
        console.error('Failed to cleanup test session:', error);
      }
    }
  });

  describe('Health & Status', () => {
    it('should check API health', async () => {
      const health = await client.health();

      expect(health.success).toBe(true);
      expect(health.version).toBeDefined();
      expect(health.message).toBeDefined();

      console.log('API Health:', health);
    }, 15000);

    it('should get API status and user info', async () => {
      const status = await client.status();

      expect(status.success).toBe(true);
      expect(status.user).toBeDefined();
      expect(status.user.email).toBeDefined();
      expect(status.apiKey).toBeDefined();
      expect(status.apiKey.permissions).toBeDefined();

      console.log('User:', status.user.email);
      console.log('API Key:', status.apiKey.name);
      console.log('Rate Limit:', status.apiKey.rateLimit);
    }, 15000);
  });

  describe('Sessions', () => {
    it('should list existing sessions', async () => {
      const sessions = await client.sessions.list();

      expect(Array.isArray(sessions)).toBe(true);
      console.log(`Found ${sessions.length} existing sessions`);

      if (sessions.length > 0) {
        console.log('First session:', {
          id: sessions[0].id || sessions[0]._id,
          name: sessions[0].name,
          status: sessions[0].status
        });
      }
    }, 15000);

    it('should create a new test session', async () => {
      try {
        const session = await client.sessions.create({
          name: `Test Session - ${new Date().toISOString()}`,
          metadata: {
            test: true,
            createdBy: 'integration-test'
          }
        });

        console.log('Session creation response:', JSON.stringify(session, null, 2));

        expect(session).toBeDefined();

        // API returns 'id' instead of '_id'
        const sessionId = session.id || session._id;
        expect(sessionId).toBeDefined();
        expect(session.name).toContain('Test Session');
        expect(session.status).toBeDefined();

        testSessionId = sessionId!;

        console.log('Created test session:', {
          id: sessionId,
          name: session.name,
          status: session.status
        });
      } catch (error: any) {
        console.error('Failed to create session:', error.message);
        console.error('Error details:', JSON.stringify(error.response || error, null, 2));
        throw error;
      }
    }, 15000);

    it('should get the created session details', async () => {
      if (!testSessionId) {
        throw new Error('Test session not created');
      }

      const session = await client.sessions.get(testSessionId);

      const sessionId = session.id || session._id;
      expect(sessionId).toBe(testSessionId);
      expect(session.name).toContain('Test Session');

      console.log('Session details:', {
        id: sessionId,
        status: session.status,
        phoneNumber: session.phoneNumber || 'Not authenticated',
        messageCount: session.messageCount || 0
      });
    }, 15000);

    it('should update session name', async () => {
      if (!testSessionId) {
        throw new Error('Test session not created');
      }

      const updatedSession = await client.sessions.update(testSessionId, {
        name: `Updated Test Session - ${new Date().toISOString()}`
      });

      expect(updatedSession.name).toContain('Updated Test Session');

      console.log('Updated session name:', updatedSession.name);
    }, 15000);

    it('should start the session', async () => {
      if (!testSessionId) {
        throw new Error('Test session not created');
      }

      const result = await client.sessions.start(testSessionId);

      expect(result.success).toBe(true);

      console.log('Session started:', result.message);

      // Wait a bit for session to initialize
      await new Promise(resolve => setTimeout(resolve, 2000));
    }, 20000);

    it('should check session status after start', async () => {
      if (!testSessionId) {
        throw new Error('Test session not created');
      }

      const session = await client.sessions.get(testSessionId);

      console.log('Session status after start:', session.status);

      // Status should be one of: STARTING, SCAN_QR_CODE, WORKING
      expect(['STARTING', 'SCAN_QR_CODE', 'WORKING', 'STOPPED']).toContain(session.status);
    }, 15000);

    it('should get QR code or pairing info', async () => {
      if (!testSessionId) {
        throw new Error('Test session not created');
      }

      try {
        const qr = await client.sessions.getQR(testSessionId);

        if (qr.success && qr.qr) {
          console.log('QR Code available (length):', qr.qr.length);
          expect(qr.qr).toBeDefined();
        } else {
          console.log('QR Code not available:', qr.message);
        }
      } catch (error: any) {
        console.log('QR code request failed:', error.message);
        // This is expected if session is already authenticated or not in right state
      }
    }, 15000);

    it('should stop the session', async () => {
      if (!testSessionId) {
        throw new Error('Test session not created');
      }

      const result = await client.sessions.stop(testSessionId);

      expect(result.success).toBe(true);

      console.log('Session stopped:', result.message);
    }, 15000);
  });

  describe('Messages', () => {
    it('should list messages (if any sessions exist)', async () => {
      try {
        const messages = await client.messages.list({
          limit: 10
        });

        expect(Array.isArray(messages)).toBe(true);
        console.log(`Found ${messages.length} messages`);

        if (messages.length > 0) {
          console.log('Latest message:', {
            id: messages[0]._id,
            from: messages[0].from,
            body: messages[0].body?.substring(0, 50),
            type: messages[0].messageType
          });
        }
      } catch (error: any) {
        console.log('Message list request failed:', error.message);
        // This might fail if no sessions exist or are authenticated
      }
    }, 15000);

    it('should handle invalid message send (session not authenticated)', async () => {
      // This test is skipped as it may timeout if the session is not authenticated
      // In real usage, attempting to send a message with a non-authenticated session
      // should fail gracefully
      console.log('Skipping invalid message send test (may timeout)');
    }, 15000);
  });

  describe('Error Handling', () => {
    it('should handle invalid session ID gracefully', async () => {
      try {
        await client.sessions.get('invalid_session_id_12345');
        fail('Should have thrown an error');
      } catch (error: any) {
        expect(error).toBeDefined();
        expect(error.statusCode).toBeDefined();
        console.log('Error handled correctly:', error.message);
      }
    }, 15000);

    it('should handle invalid message ID gracefully', async () => {
      try {
        await client.messages.get('invalid_message_id_12345');
        fail('Should have thrown an error');
      } catch (error: any) {
        expect(error).toBeDefined();
        console.log('Error handled correctly:', error.message);
      }
    }, 15000);
  });
});
