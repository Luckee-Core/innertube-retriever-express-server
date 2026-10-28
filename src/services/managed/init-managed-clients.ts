import { initializeManagedAnthropicClient } from '../anthropic';
import { initializeManagedPgPool } from '../postgres';

/**
 * Initializes managed service clients once at server startup.
 */
export const initManagedClients = (): void => {
  console.log('🚀 [initManagedClients] Initializing managed clients');
  initializeManagedPgPool();
  initializeManagedAnthropicClient();
};
