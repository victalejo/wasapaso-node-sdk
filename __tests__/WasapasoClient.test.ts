/**
 * Unit Tests for WasapasoClient
 */

import nock from 'nock';
import { WasapasoClient } from '../src/WasapasoClient';
import { WasapasoError } from '../src/types';

describe('WasapasoClient', () => {
  const API_KEY = 'wsk_test_key_123';
  const BASE_URL = 'https://api.wasapaso.com';

  beforeEach(() => {
    nock.cleanAll();
  });

  afterEach(() => {
    nock.cleanAll();
  });

  describe('Constructor', () => {
    it('should create a client with valid API key', () => {
      const client = new WasapasoClient({ apiKey: API_KEY });
      expect(client).toBeInstanceOf(WasapasoClient);
      expect(client.sessions).toBeDefined();
      expect(client.messages).toBeDefined();
    });

    it('should throw error when API key is missing', () => {
      expect(() => {
        new WasapasoClient({ apiKey: '' });
      }).toThrow('API key is required');
    });

    it('should use default baseURL if not provided', () => {
      const client = new WasapasoClient({ apiKey: API_KEY });
      const httpClient = client.getHttpClient();
      expect(httpClient.defaults.baseURL).toBe('https://api.wasapaso.com');
    });

    it('should use custom baseURL when provided', () => {
      const customURL = 'https://custom.api.com';
      const client = new WasapasoClient({
        apiKey: API_KEY,
        baseURL: customURL
      });
      const httpClient = client.getHttpClient();
      expect(httpClient.defaults.baseURL).toBe(customURL);
    });

    it('should set correct default headers', () => {
      const client = new WasapasoClient({ apiKey: API_KEY });
      const httpClient = client.getHttpClient();
      expect(httpClient.defaults.headers['Content-Type']).toBe('application/json');
      expect(httpClient.defaults.headers['X-API-Key']).toBe(API_KEY);
    });

    it('should apply custom timeout', () => {
      const customTimeout = 60000;
      const client = new WasapasoClient({
        apiKey: API_KEY,
        timeout: customTimeout
      });
      const httpClient = client.getHttpClient();
      expect(httpClient.defaults.timeout).toBe(customTimeout);
    });
  });

  describe('health()', () => {
    it('should return health check response', async () => {
      const mockResponse = {
        success: true,
        message: 'API is healthy',
        version: '1.0.0',
        timestamp: '2025-10-22T12:00:00Z',
      };

      nock(BASE_URL)
        .get('/api/v1/health')
        .reply(200, mockResponse);

      const client = new WasapasoClient({ apiKey: API_KEY });
      const result = await client.health();

      expect(result).toEqual(mockResponse);
      expect(result.success).toBe(true);
      expect(result.version).toBe('1.0.0');
    });

    it('should handle health check errors', async () => {
      nock(BASE_URL)
        .get('/api/v1/health')
        .reply(500, { error: 'Internal server error' });

      const client = new WasapasoClient({ apiKey: API_KEY });

      await expect(client.health()).rejects.toThrow(WasapasoError);
    });
  });

  describe('status()', () => {
    it('should return status with user info', async () => {
      const mockResponse = {
        success: true,
        message: 'API is operational',
        apiKey: {
          name: 'Test Key',
          displayKey: 'wsk_test_***',
          permissions: {
            sessions: { create: true, read: true, update: true, delete: true },
            messages: { send: true, read: true, delete: true },
            contacts: { read: true, manage: true },
            webhooks: { manage: true },
          },
          rateLimit: {
            requestsPerMinute: 60,
            requestsPerHour: 1000,
            requestsPerDay: 10000,
          },
          usage: {
            lastUsed: null,
            totalRequests: 0,
            requestsToday: 0,
          },
        },
        user: {
          id: 'user_123',
          email: 'test@example.com',
          name: 'Test User',
        },
        timestamp: '2025-10-22T12:00:00Z',
      };

      nock(BASE_URL)
        .get('/api/v1/status')
        .reply(200, mockResponse);

      const client = new WasapasoClient({ apiKey: API_KEY });
      const result = await client.status();

      expect(result).toEqual(mockResponse);
      expect(result.user.email).toBe('test@example.com');
      expect(result.apiKey.name).toBe('Test Key');
    });

    it('should handle unauthorized errors', async () => {
      nock(BASE_URL)
        .get('/api/v1/status')
        .reply(401, { error: 'Invalid API key' });

      const client = new WasapasoClient({ apiKey: 'invalid_key' });

      await expect(client.status()).rejects.toThrow(WasapasoError);
    });
  });

  describe('Error Handling', () => {
    it('should handle rate limiting (429)', async () => {
      nock(BASE_URL)
        .get('/api/v1/health')
        .reply(429, { error: 'Rate limit exceeded' });

      const client = new WasapasoClient({ apiKey: API_KEY });

      try {
        await client.health();
        fail('Should have thrown an error');
      } catch (error: any) {
        expect(error).toBeInstanceOf(WasapasoError);
        expect(error.statusCode).toBe(429);
      }
    });

    it('should retry on 5xx errors', async () => {
      nock(BASE_URL)
        .get('/api/v1/health')
        .reply(500, { error: 'Server error' })
        .get('/api/v1/health')
        .reply(200, { success: true, message: 'OK', version: '1.0.0', timestamp: '2025-10-22T12:00:00Z' });

      const client = new WasapasoClient({
        apiKey: API_KEY,
        retries: 3,
        retryDelay: 100
      });

      const result = await client.health();
      expect(result.success).toBe(true);
    });

    it('should handle network errors', async () => {
      nock(BASE_URL)
        .get('/api/v1/health')
        .replyWithError('Network error');

      const client = new WasapasoClient({ apiKey: API_KEY });

      await expect(client.health()).rejects.toThrow(WasapasoError);
    });

    it('should handle timeout errors', async () => {
      nock(BASE_URL)
        .get('/api/v1/health')
        .delay(5000)
        .reply(200, { success: true });

      const client = new WasapasoClient({
        apiKey: API_KEY,
        timeout: 100
      });

      await expect(client.health()).rejects.toThrow();
    });
  });

  describe('HTTP Client Access', () => {
    it('should expose HTTP client via getHttpClient()', () => {
      const client = new WasapasoClient({ apiKey: API_KEY });
      const httpClient = client.getHttpClient();

      expect(httpClient).toBeDefined();
      expect(httpClient.defaults.baseURL).toBe(BASE_URL);
    });
  });
});
