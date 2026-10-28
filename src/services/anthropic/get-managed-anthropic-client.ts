import Anthropic from '@anthropic-ai/sdk';

let managedClient: Anthropic | null = null;

const normalizeAnthropicApiKey = (raw: string | undefined): string | undefined => {
  if (raw === undefined || raw === null) return undefined;
  let key = String(raw).trim();
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1).trim();
  }
  return key.length > 0 ? key : undefined;
};

/**
 * Returns the singleton Anthropic client, or null when ANTHROPIC_API_KEY is unset.
 */
export const getManagedAnthropicClient = (): Anthropic | null => {
  if (managedClient) return managedClient;

  const apiKey = normalizeAnthropicApiKey(process.env.ANTHROPIC_API_KEY);
  if (!apiKey) {
    console.warn('⚠️ Managed Anthropic not configured (ANTHROPIC_API_KEY missing)');
    return null;
  }

  managedClient = new Anthropic({ apiKey });
  return managedClient;
};

/**
 * Initializes the managed Anthropic client at server startup.
 */
export const initializeManagedAnthropicClient = (): void => {
  getManagedAnthropicClient();
};
