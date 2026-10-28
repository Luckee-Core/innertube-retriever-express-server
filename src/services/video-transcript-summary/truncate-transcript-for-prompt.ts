const TRUNCATION_NOTICE =
  '\n\n[Transcript truncated for length; only the beginning of the transcript is included below.]';

/**
 * Truncates transcript text when it exceeds the configured character budget.
 */
export const truncateTranscriptForPrompt = (text: string, maxChars: number): string => {
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) return trimmed;
  const budget = Math.max(0, maxChars - TRUNCATION_NOTICE.length);
  return `${trimmed.slice(0, budget)}${TRUNCATION_NOTICE}`;
};
