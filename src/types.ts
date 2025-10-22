/**
 * Wasapaso SDK - Type Definitions
 * Official TypeScript types for the Wasapaso API
 */

// ===========================
// SESSION TYPES
// ===========================

export type SessionStatus = 'STOPPED' | 'STARTING' | 'SCAN_QR_CODE' | 'WORKING' | 'FAILED';

export interface Session {
  _id?: string;
  id?: string;
  userId?: string;
  name: string;
  wahaSessionName?: string;
  sessionName?: string;
  status: SessionStatus;
  phoneNumber?: string;
  isPaid?: boolean;
  expiresAt?: string;
  messageCount?: number;
  keywordNotificationsEnabled?: boolean;
  metadata?: Record<string, any>;
  customWebhook?: string | null;
  webhookUrl?: string | null;
  webhookEvents?: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface CreateSessionOptions {
  name: string;
  webhookUrl?: string;
  webhookEvents?: string[];
  metadata?: Record<string, any>;
}

export interface UpdateSessionOptions {
  name?: string;
  metadata?: Record<string, any>;
  customWebhook?: string | null;
  webhookEvents?: string[];
}

export interface QRCodeResponse {
  success: boolean;
  qr?: string;
  message?: string;
}

export interface PairingCodeRequest {
  phoneNumber: string;
}

export interface PairingCodeResponse {
  success: boolean;
  code?: string;
  message?: string;
}

// ===========================
// MESSAGE TYPES
// ===========================

export type MessageType =
  | 'text'
  | 'image'
  | 'video'
  | 'audio'
  | 'document'
  | 'location'
  | 'contact'
  | 'reaction'
  | 'button'
  | 'template';

export type AckStatus = 'ERROR' | 'PENDING' | 'SERVER' | 'DEVICE' | 'READ' | 'PLAYED';

export interface Message {
  _id: string;
  sessionId: string;
  messageId: string;
  timestamp: number;
  from: string;
  fromMe: boolean;
  to: string;
  body: string;
  hasMedia: boolean;
  mediaUrl?: string;
  mediaType?: string;
  fileName?: string;
  isReply?: boolean;
  replyTo?: {
    messageId: string;
    participant?: string;
    body: string;
  };
  reaction?: {
    text: string;
    messageId: string;
    timestamp?: number;
    participant?: string;
  };
  ack: number;
  ackName?: AckStatus;
  messageType: MessageType;
  metadata?: Record<string, any>;
  isForwarded: boolean;
  forwardingScore?: number;
  isStatus: boolean;
  isScheduled: boolean;
  scheduledTime?: string;
  isBroadcast: boolean;
  mentions?: string[];
  buttons?: MessageButton[];
  template?: MessageTemplate;
  location?: MessageLocation;
  vCards?: VCard[];
  poll?: MessagePoll;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface MessageButton {
  id: string;
  text: string;
  type: 'reply' | 'call' | 'url';
  payload?: string;
}

export interface MessageTemplate {
  name: string;
  language: {
    code: string;
    policy: string;
  };
  components: Array<{
    type: string;
    parameters: any[];
  }>;
}

export interface MessageLocation {
  latitude: number;
  longitude: number;
  name?: string;
  address?: string;
}

export interface VCard {
  fullName: string;
  organization?: string;
  phoneNumber: string;
  waId?: string;
}

export interface MessagePoll {
  name: string;
  options: string[];
  multipleAnswers: boolean;
  votes?: Array<{
    option: string;
    voters: string[];
  }>;
}

export interface SendMessageRequest {
  sessionId: string;
  to: string;
  type: MessageType;
  text?: string;
  mediaUrl?: string;
  fileName?: string;
  caption?: string;
  location?: MessageLocation;
  vCards?: VCard[];
  buttons?: MessageButton[];
  template?: MessageTemplate;
  replyTo?: string;
  mentions?: string[];
}

export interface SendTextMessageRequest {
  sessionId: string;
  to: string;
  text: string;
  replyTo?: string;
  mentions?: string[];
}

export interface SendMediaMessageRequest {
  sessionId: string;
  to: string;
  mediaUrl: string;
  mediaType?: 'image' | 'video' | 'audio' | 'document';
  fileName?: string;
  caption?: string;
  replyTo?: string;
}

export interface MessageFilters {
  sessionId?: string;
  from?: string;
  to?: string;
  fromMe?: boolean;
  messageType?: MessageType;
  hasMedia?: boolean;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

export interface ReactToMessageRequest {
  emoji: string;
}

// ===========================
// API KEY TYPES
// ===========================

export interface ApiKeyPermissions {
  sessions: {
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
  };
  messages: {
    send: boolean;
    read: boolean;
    delete: boolean;
  };
  contacts: {
    read: boolean;
    manage: boolean;
  };
  webhooks: {
    manage: boolean;
  };
}

export interface ApiKeyInfo {
  name: string;
  displayKey: string;
  permissions: ApiKeyPermissions;
  rateLimit: {
    requestsPerMinute: number;
    requestsPerHour: number;
    requestsPerDay: number;
  };
  usage: {
    lastUsed: string | null;
    totalRequests: number;
    requestsToday: number;
  };
}

// ===========================
// API RESPONSE TYPES
// ===========================

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface ListResponse<T> {
  success: boolean;
  data: T[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface HealthCheckResponse {
  success: boolean;
  message: string;
  version: string;
  timestamp: string;
}

export interface StatusResponse {
  success: boolean;
  message: string;
  apiKey: ApiKeyInfo;
  user: {
    id: string;
    email: string;
    name: string;
    company?: string;
  };
  timestamp: string;
}

// ===========================
// SDK CONFIG TYPES
// ===========================

export interface WasapasoConfig {
  apiKey: string;
  baseURL?: string;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
}

// ===========================
// ERROR TYPES
// ===========================

export class WasapasoError extends Error {
  public statusCode?: number;
  public response?: any;

  constructor(message: string, statusCode?: number, response?: any) {
    super(message);
    this.name = 'WasapasoError';
    this.statusCode = statusCode;
    this.response = response;
    Error.captureStackTrace(this, this.constructor);
  }
}
