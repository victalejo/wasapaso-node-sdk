/**
 * Wasapaso SDK - Main Client
 * Official Node.js/TypeScript client for the Wasapaso API
 */

import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';
import { WasapasoConfig, WasapasoError, HealthCheckResponse, StatusResponse } from './types';
import { Sessions } from './modules/Sessions';
import { Messages } from './modules/Messages';

export class WasapasoClient {
  private readonly apiKey: string;
  private readonly baseURL: string;
  private readonly timeout: number;
  private readonly retries: number;
  private readonly retryDelay: number;
  private readonly httpClient: AxiosInstance;

  public readonly sessions: Sessions;
  public readonly messages: Messages;

  /**
   * Creates a new Wasapaso API client
   *
   * @param config - Configuration options
   * @param config.apiKey - Your Wasapaso API key (required)
   * @param config.baseURL - Base URL of the API (default: https://api.wasapaso.com)
   * @param config.timeout - Request timeout in milliseconds (default: 30000)
   * @param config.retries - Number of retry attempts for failed requests (default: 3)
   * @param config.retryDelay - Delay between retries in milliseconds (default: 1000)
   *
   * @example
   * ```typescript
   * const client = new WasapasoClient({
   *   apiKey: 'wsk_your_api_key_here'
   * });
   * ```
   */
  constructor(config: WasapasoConfig) {
    if (!config.apiKey) {
      throw new WasapasoError('API key is required');
    }

    this.apiKey = config.apiKey;
    this.baseURL = config.baseURL || 'https://api.wasapaso.com';
    this.timeout = config.timeout || 30000;
    this.retries = config.retries ?? 3;
    this.retryDelay = config.retryDelay || 1000;

    // Create axios instance with default configuration
    this.httpClient = axios.create({
      baseURL: this.baseURL,
      timeout: this.timeout,
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': this.apiKey,
      },
    });

    // Add request interceptor for logging (optional, can be removed in production)
    this.httpClient.interceptors.request.use(
      (config) => {
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor for error handling
    this.httpClient.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & { _retry?: number };

        // Handle rate limiting (429)
        if (error.response?.status === 429) {
          throw new WasapasoError(
            'Rate limit exceeded. Please try again later.',
            429,
            error.response.data
          );
        }

        // Handle server errors with retry logic
        if (
          error.response?.status &&
          error.response.status >= 500 &&
          originalRequest &&
          (!originalRequest._retry || originalRequest._retry < this.retries)
        ) {
          originalRequest._retry = (originalRequest._retry || 0) + 1;

          // Wait before retrying
          await new Promise(resolve => setTimeout(resolve, this.retryDelay));

          return this.httpClient(originalRequest);
        }

        // Transform axios error into WasapasoError
        throw this.handleError(error);
      }
    );

    // Initialize modules
    this.sessions = new Sessions(this.httpClient);
    this.messages = new Messages(this.httpClient);
  }

  /**
   * Handles API errors and converts them to WasapasoError
   */
  private handleError(error: AxiosError): WasapasoError {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      const data = error.response.data as any;
      const message = data?.message || data?.error || error.message;
      return new WasapasoError(
        message,
        error.response.status,
        error.response.data
      );
    } else if (error.request) {
      // The request was made but no response was received
      return new WasapasoError(
        'No response received from server. Please check your network connection.',
        undefined,
        error.request
      );
    } else {
      // Something happened in setting up the request that triggered an Error
      return new WasapasoError(error.message);
    }
  }

  /**
   * Health check endpoint
   * Tests if the API is accessible and running
   *
   * @returns Health check information
   *
   * @example
   * ```typescript
   * const health = await client.health();
   * console.log(health.version); // "1.0.0"
   * ```
   */
  async health(): Promise<HealthCheckResponse> {
    const response = await this.httpClient.get<HealthCheckResponse>('/api/v1/health');
    return response.data;
  }

  /**
   * Get API status and authenticated user information
   * Tests if your API key is valid and returns your account information
   *
   * @returns Status information including API key details and user info
   *
   * @example
   * ```typescript
   * const status = await client.status();
   * console.log(status.user.email);
   * console.log(status.apiKey.permissions);
   * ```
   */
  async status(): Promise<StatusResponse> {
    const response = await this.httpClient.get<StatusResponse>('/api/v1/status');
    return response.data;
  }

  /**
   * Gets the internal HTTP client instance
   * This is exposed for advanced use cases where you need direct access to the axios instance
   *
   * @internal
   */
  getHttpClient(): AxiosInstance {
    return this.httpClient;
  }
}
