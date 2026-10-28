export type TranscriptSummaryConfig = {
  model: string;
  temperature: number;
  maxTokens: number;
  maxTranscriptChars: number;
};

const parseIntEnv = (key: string, fallback: number): number => {
  const raw = process.env[key];
  if (!raw?.trim()) return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : fallback;
};

const parseFloatEnv = (key: string, fallback: number): number => {
  const raw = process.env[key];
  if (!raw?.trim()) return fallback;
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? n : fallback;
};

/**
 * Reads transcript summary model settings from environment variables.
 */
export const getSummaryConfig = (): TranscriptSummaryConfig => ({
  model: process.env.TRANSCRIPT_SUMMARY_MODEL?.trim() || 'claude-sonnet-4-6',
  temperature: parseFloatEnv('TRANSCRIPT_SUMMARY_TEMPERATURE', 0.2),
  maxTokens: parseIntEnv('TRANSCRIPT_SUMMARY_MAX_TOKENS', 16384),
  maxTranscriptChars: parseIntEnv('TRANSCRIPT_SUMMARY_MAX_TRANSCRIPT_CHARS', 120000),
});
