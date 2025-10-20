/**
 * Wasapaso SDK - Messages Module
 * Send and manage WhatsApp messages
 */

import { AxiosInstance } from 'axios';
import {
  Message,
  SendMessageRequest,
  SendTextMessageRequest,
  SendMediaMessageRequest,
  MessageFilters,
  ReactToMessageRequest,
  ApiResponse,
  ListResponse,
} from '../types';

export class Messages {
  constructor(private readonly httpClient: AxiosInstance) {}

  /**
   * Send a generic message
   * This is the most flexible method that supports all message types
   *
   * @param request - Message request with all options
   * @returns The sent message
   *
   * @example
   * ```typescript
   * const message = await client.messages.send({
   *   sessionId: 'session_123',
   *   to: '1234567890@c.us',
   *   type: 'text',
   *   text: 'Hello from Wasapaso!'
   * });
   * ```
   */
  async send(request: SendMessageRequest): Promise<Message> {
    const response = await this.httpClient.post<ApiResponse<Message>>(
      '/api/v1/messages/send',
      request
    );
    return response.data.data!;
  }

  /**
   * Send a text message
   * Convenience method for sending simple text messages
   *
   * @param request - Text message request
   * @returns The sent message
   *
   * @example
   * ```typescript
   * const message = await client.messages.sendText({
   *   sessionId: 'session_123',
   *   to: '1234567890@c.us',
   *   text: 'Hello World!'
   * });
   * ```
   *
   * @example With mentions
   * ```typescript
   * const message = await client.messages.sendText({
   *   sessionId: 'session_123',
   *   to: '1234567890-group@g.us',
   *   text: 'Hello @1234567890!',
   *   mentions: ['1234567890@c.us']
   * });
   * ```
   */
  async sendText(request: SendTextMessageRequest): Promise<Message> {
    const response = await this.httpClient.post<ApiResponse<Message>>(
      '/api/v1/messages/text',
      request
    );
    return response.data.data!;
  }

  /**
   * Send a media message (image, video, audio, or document)
   *
   * @param request - Media message request
   * @returns The sent message
   *
   * @example Send an image
   * ```typescript
   * const message = await client.messages.sendMedia({
   *   sessionId: 'session_123',
   *   to: '1234567890@c.us',
   *   mediaUrl: 'https://example.com/image.jpg',
   *   mediaType: 'image',
   *   caption: 'Check out this image!'
   * });
   * ```
   *
   * @example Send a document
   * ```typescript
   * const message = await client.messages.sendMedia({
   *   sessionId: 'session_123',
   *   to: '1234567890@c.us',
   *   mediaUrl: 'https://example.com/document.pdf',
   *   mediaType: 'document',
   *   fileName: 'Invoice.pdf'
   * });
   * ```
   */
  async sendMedia(request: SendMediaMessageRequest): Promise<Message> {
    const response = await this.httpClient.post<ApiResponse<Message>>(
      '/api/v1/messages/media',
      request
    );
    return response.data.data!;
  }

  /**
   * Get message history with optional filters
   *
   * @param filters - Optional filters for querying messages
   * @returns Array of messages
   *
   * @example Get all messages from a session
   * ```typescript
   * const messages = await client.messages.list({
   *   sessionId: 'session_123',
   *   limit: 50
   * });
   * ```
   *
   * @example Get messages from a specific contact
   * ```typescript
   * const messages = await client.messages.list({
   *   sessionId: 'session_123',
   *   from: '1234567890@c.us',
   *   limit: 100
   * });
   * ```
   *
   * @example Get only media messages
   * ```typescript
   * const mediaMessages = await client.messages.list({
   *   sessionId: 'session_123',
   *   hasMedia: true
   * });
   * ```
   */
  async list(filters?: MessageFilters): Promise<Message[]> {
    const response = await this.httpClient.get<ListResponse<Message>>('/api/v1/messages', {
      params: filters,
    });
    return response.data.data;
  }

  /**
   * Get a specific message by ID
   *
   * @param messageId - The message ID
   * @returns Message details
   *
   * @example
   * ```typescript
   * const message = await client.messages.get('msg_123');
   * console.log(message.body);
   * console.log(message.ackName); // 'READ', 'DELIVERED', etc.
   * ```
   */
  async get(messageId: string): Promise<Message> {
    const response = await this.httpClient.get<ApiResponse<Message>>(
      `/api/v1/messages/${messageId}`
    );
    return response.data.data!;
  }

  /**
   * Mark a message as read
   * Sends a read receipt for the message
   *
   * @param messageId - The message ID
   * @returns Success response
   *
   * @example
   * ```typescript
   * await client.messages.markAsRead('msg_123');
   * ```
   */
  async markAsRead(messageId: string): Promise<ApiResponse> {
    const response = await this.httpClient.post<ApiResponse>(
      `/api/v1/messages/${messageId}/read`
    );
    return response.data;
  }

  /**
   * React to a message with an emoji
   *
   * @param messageId - The message ID to react to
   * @param emoji - The emoji to react with
   * @returns Success response
   *
   * @example
   * ```typescript
   * await client.messages.react('msg_123', '👍');
   * ```
   *
   * @example Remove a reaction
   * ```typescript
   * await client.messages.react('msg_123', '');
   * ```
   */
  async react(messageId: string, emoji: string): Promise<ApiResponse> {
    const response = await this.httpClient.post<ApiResponse>(
      `/api/v1/messages/${messageId}/react`,
      { emoji } as ReactToMessageRequest
    );
    return response.data;
  }

  /**
   * Delete a message
   * Note: This may not work for all messages depending on WhatsApp's restrictions
   *
   * @param messageId - The message ID
   * @returns Success response
   *
   * @example
   * ```typescript
   * await client.messages.delete('msg_123');
   * ```
   */
  async delete(messageId: string): Promise<ApiResponse> {
    const response = await this.httpClient.delete<ApiResponse>(
      `/api/v1/messages/${messageId}`
    );
    return response.data;
  }

  /**
   * Send a text message to multiple recipients
   * Convenience method for bulk messaging
   *
   * @param sessionId - The session ID
   * @param recipients - Array of phone numbers (in format '1234567890@c.us')
   * @param text - Message text
   * @param delayBetweenMessages - Delay in milliseconds between each message (default: 1000)
   * @returns Array of sent messages
   *
   * @example
   * ```typescript
   * const messages = await client.messages.sendBulkText(
   *   'session_123',
   *   ['1234567890@c.us', '0987654321@c.us'],
   *   'Hello everyone!',
   *   2000 // 2 second delay between messages
   * );
   * ```
   */
  async sendBulkText(
    sessionId: string,
    recipients: string[],
    text: string,
    delayBetweenMessages: number = 1000
  ): Promise<Message[]> {
    const messages: Message[] = [];

    for (const recipient of recipients) {
      try {
        const message = await this.sendText({
          sessionId,
          to: recipient,
          text,
        });
        messages.push(message);

        // Wait before sending next message to avoid rate limits
        if (delayBetweenMessages > 0) {
          await new Promise(resolve => setTimeout(resolve, delayBetweenMessages));
        }
      } catch (error) {
        // Log error but continue with other recipients
        console.error(`Failed to send message to ${recipient}:`, error);
      }
    }

    return messages;
  }

  /**
   * Wait for a message to be delivered
   * Polls the message status until it reaches 'DELIVERED' or 'READ' state
   *
   * @param messageId - The message ID
   * @param timeout - Maximum time to wait in milliseconds (default: 30000)
   * @param interval - Polling interval in milliseconds (default: 1000)
   * @returns The message when delivered
   *
   * @example
   * ```typescript
   * const message = await client.messages.sendText({
   *   sessionId: 'session_123',
   *   to: '1234567890@c.us',
   *   text: 'Important message'
   * });
   *
   * await client.messages.waitUntilDelivered(message._id);
   * console.log('Message delivered!');
   * ```
   */
  async waitUntilDelivered(
    messageId: string,
    timeout: number = 30000,
    interval: number = 1000
  ): Promise<Message> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      const message = await this.get(messageId);

      // ack >= 2 means delivered or read
      if (message.ack >= 2) {
        return message;
      }

      if (message.ack === -1) {
        throw new Error(`Message delivery failed: ${messageId}`);
      }

      // Wait before polling again
      await new Promise(resolve => setTimeout(resolve, interval));
    }

    throw new Error(`Timeout waiting for message to be delivered: ${messageId}`);
  }
}
