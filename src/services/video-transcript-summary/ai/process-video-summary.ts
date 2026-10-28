import type Anthropic from '@anthropic-ai/sdk';
import { generateChatCompletion } from '../../anthropic';
import {
  buildSummarySystemPrompt,
  buildSummarySystemPromptFromInstruction,
} from './build-summary-system-prompt';
import { parseSummaryStructuredResponse } from './parse-summary-structured-response';
import type { TranscriptSummaryStructuredPayload } from './parse-summary-structured-response';

const FIXED_USER_MESSAGE = 'Generate the structured video summary now.';

export type ProcessVideoSummaryInput = {
  title: string;
  author: string;
  videoUrl?: string;
  transcriptText: string;
  model: string;
  temperature: number;
  maxTokens: number;
  systemInstruction?: string;
};

export type ProcessVideoSummaryResult =
  | {
      success: true;
      assistantMessage: string;
      structured: TranscriptSummaryStructuredPayload | null;
      usage: { input_tokens: number; output_tokens: number };
    }
  | { success: false; error: string };

/**
 * Run a one-shot transcript summary using Anthropic messages API.
 */
export const processVideoSummary = async (
  anthropic: Anthropic,
  input: ProcessVideoSummaryInput,
): Promise<ProcessVideoSummaryResult> => {
  try {
    if (!input.transcriptText?.trim()) {
      return { success: false, error: 'Transcript has no content' };
    }

    const ctx = {
      title: input.title,
      author: input.author,
      videoUrl: input.videoUrl,
      transcriptText: input.transcriptText.trim(),
    };
    const systemPrompt = input.systemInstruction?.trim()
      ? buildSummarySystemPromptFromInstruction(input.systemInstruction, ctx)
      : buildSummarySystemPrompt(ctx);

    const { response, stopReason, usage } = await generateChatCompletion(anthropic, {
      systemPrompt,
      messages: [{ role: 'user', content: FIXED_USER_MESSAGE }],
      model: input.model,
      temperature: input.temperature,
      maxTokens: input.maxTokens,
    });

    if (!response.trim()) {
      return { success: false, error: 'Empty model response' };
    }

    const assistantMessage = response.trim();
    const structured = parseSummaryStructuredResponse(assistantMessage);

    if (!structured) {
      if (stopReason === 'max_tokens') {
        return {
          success: false,
          error:
            'Summary output hit the token limit and JSON was truncated. Increase TRANSCRIPT_SUMMARY_MAX_TOKENS on the server or regenerate.',
        };
      }
      return {
        success: false,
        error: 'Model returned invalid or incomplete JSON. Try Regenerate summary.',
      };
    }

    return { success: true, assistantMessage, structured, usage };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};
