/**
 * Wasapaso SDK - Sessions Module
 * Manage WhatsApp sessions
 */

import { AxiosInstance } from 'axios';
import {
  Session,
  CreateSessionOptions,
  UpdateSessionOptions,
  QRCodeResponse,
  PairingCodeRequest,
  PairingCodeResponse,
  ApiResponse,
  ListResponse,
} from '../types';

export class Sessions {
  constructor(private readonly httpClient: AxiosInstance) {}

  /**
   * Create a new WhatsApp session
   *
   * @param options - Session creation options
   * @returns The created session
   *
   * @example
   * ```typescript
   * const session = await client.sessions.create({
   *   name: 'My Business WhatsApp',
   *   webhookUrl: 'https://my-app.com/webhook',
   *   webhookEvents: ['message', 'message.ack']
   * });
   * console.log(session._id);
   * ```
   */
  async create(options: CreateSessionOptions): Promise<Session> {
    const response = await this.httpClient.post<ApiResponse<Session>>(
      '/api/v1/sessions',
      options
    );
    return response.data.data!;
  }

  /**
   * List all sessions for the authenticated user
   *
   * @returns Array of sessions
   *
   * @example
   * ```typescript
   * const sessions = await client.sessions.list();
   * sessions.forEach(session => {
   *   console.log(`${session.name}: ${session.status}`);
   * });
   * ```
   */
  async list(): Promise<Session[]> {
    const response = await this.httpClient.get<ListResponse<Session>>('/api/v1/sessions');
    return response.data.data;
  }

  /**
   * Get details of a specific session
   *
   * @param sessionId - The session ID
   * @returns Session details
   *
   * @example
   * ```typescript
   * const session = await client.sessions.get('session_123');
   * console.log(session.status); // 'WORKING', 'STOPPED', etc.
   * ```
   */
  async get(sessionId: string): Promise<Session> {
    const response = await this.httpClient.get<ApiResponse<Session>>(
      `/api/v1/sessions/${sessionId}`
    );
    return response.data.data!;
  }

  /**
   * Get QR code for session authentication
   * Used when authenticating via QR code scanning
   *
   * @param sessionId - The session ID
   * @returns QR code data (base64 or URL)
   *
   * @example
   * ```typescript
   * const qrData = await client.sessions.getQR('session_123');
   * if (qrData.qr) {
   *   console.log('Scan this QR code:', qrData.qr);
   * }
   * ```
   */
  async getQR(sessionId: string): Promise<QRCodeResponse> {
    const response = await this.httpClient.get<QRCodeResponse>(
      `/api/v1/sessions/${sessionId}/qr`
    );
    return response.data;
  }

  /**
   * Request a pairing code for phone number authentication
   * Alternative to QR code authentication
   *
   * @param sessionId - The session ID
   * @param phoneNumber - Phone number in international format (e.g., '+1234567890')
   * @returns Pairing code response
   *
   * @example
   * ```typescript
   * const pairing = await client.sessions.requestPairingCode('session_123', '+1234567890');
   * console.log('Enter this code in WhatsApp:', pairing.code);
   * ```
   */
  async requestPairingCode(
    sessionId: string,
    phoneNumber: string
  ): Promise<PairingCodeResponse> {
    const response = await this.httpClient.post<PairingCodeResponse>(
      `/api/v1/sessions/${sessionId}/pair`,
      { phoneNumber } as PairingCodeRequest
    );
    return response.data;
  }

  /**
   * Start a WhatsApp session
   * The session will begin connecting to WhatsApp
   *
   * @param sessionId - The session ID
   * @returns Success response
   *
   * @example
   * ```typescript
   * await client.sessions.start('session_123');
   * // Wait for session status to become 'SCAN_QR_CODE' or 'WORKING'
   * ```
   */
  async start(sessionId: string): Promise<ApiResponse> {
    const response = await this.httpClient.post<ApiResponse>(
      `/api/v1/sessions/${sessionId}/start`
    );
    return response.data;
  }

  /**
   * Stop a WhatsApp session
   * Disconnects from WhatsApp and stops the session
   *
   * @param sessionId - The session ID
   * @returns Success response
   *
   * @example
   * ```typescript
   * await client.sessions.stop('session_123');
   * ```
   */
  async stop(sessionId: string): Promise<ApiResponse> {
    const response = await this.httpClient.post<ApiResponse>(
      `/api/v1/sessions/${sessionId}/stop`
    );
    return response.data;
  }

  /**
   * Update session settings
   *
   * @param sessionId - The session ID
   * @param options - Update options
   * @returns Updated session
   *
   * @example
   * ```typescript
   * const updated = await client.sessions.update('session_123', {
   *   name: 'New Session Name',
   *   webhookUrl: 'https://new-webhook.com/events'
   * });
   * ```
   */
  async update(sessionId: string, options: UpdateSessionOptions): Promise<Session> {
    const response = await this.httpClient.patch<ApiResponse<Session>>(
      `/api/v1/sessions/${sessionId}`,
      options
    );
    return response.data.data!;
  }

  /**
   * Delete a WhatsApp session
   * This will permanently remove the session and all its data
   *
   * @param sessionId - The session ID
   * @returns Success response
   *
   * @example
   * ```typescript
   * await client.sessions.delete('session_123');
   * ```
   */
  async delete(sessionId: string): Promise<ApiResponse> {
    const response = await this.httpClient.delete<ApiResponse>(
      `/api/v1/sessions/${sessionId}`
    );
    return response.data;
  }

  /**
   * Get session status and wait for it to be ready
   * Polls the session status until it reaches 'WORKING' state
   *
   * @param sessionId - The session ID
   * @param timeout - Maximum time to wait in milliseconds (default: 120000)
   * @param interval - Polling interval in milliseconds (default: 2000)
   * @returns The session when ready
   *
   * @example
   * ```typescript
   * await client.sessions.start('session_123');
   * const session = await client.sessions.waitUntilReady('session_123');
   * console.log('Session is ready!');
   * ```
   */
  async waitUntilReady(
    sessionId: string,
    timeout: number = 120000,
    interval: number = 2000
  ): Promise<Session> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      const session = await this.get(sessionId);

      if (session.status === 'WORKING') {
        return session;
      }

      if (session.status === 'FAILED') {
        throw new Error(`Session failed to start: ${sessionId}`);
      }

      // Wait before polling again
      await new Promise(resolve => setTimeout(resolve, interval));
    }

    throw new Error(`Timeout waiting for session to be ready: ${sessionId}`);
  }
}
