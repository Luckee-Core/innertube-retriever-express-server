import type { Response } from 'express';
import type Anthropic from '@anthropic-ai/sdk';
import { getManagedAnthropicClient } from '../../services/anthropic';
import { sendServerError } from './responses';

/**
 * Returns the managed Anthropic client or sends 500 when unavailable.
 */
export const requireAnthropicClient = (res: Response): Anthropic | null => {
  const client = getManagedAnthropicClient();
  if (!client) {
    console.error('❌ Anthropic client unavailable');
    sendServerError(res, 'Anthropic client not configured');
    return null;
  }
  return client;
};
