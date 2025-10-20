/**
 * Wasapaso SDK for Node.js/TypeScript
 * Official SDK for the Wasapaso WhatsApp API
 *
 * @packageDocumentation
 */

// Main client
export { WasapasoClient } from './WasapasoClient';

// Modules
export { Sessions } from './modules/Sessions';
export { Messages } from './modules/Messages';

// Types and interfaces
export * from './types';

// Default export
export { WasapasoClient as default } from './WasapasoClient';
