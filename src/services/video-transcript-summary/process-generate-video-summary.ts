import type Anthropic from '@anthropic-ai/sdk';
import type { Pool } from 'pg';
import { getVideoById } from '../../data/videos';
import {
  getLatestCompletedVideoTranscriptSummary,
  insertVideoTranscriptSummaryExchange,
  insertVideoTranscriptSummaryRequest,
  insertVideoTranscriptSummaryResponse,
  updateVideoTranscriptSummaryExchange,
  updateVideoTranscriptSummaryRequest,
} from '../../data/video-transcript-summary';
import type { VideoTranscriptSummaryLatestDto } from '../../model/video-transcript-summary';
import { processVideoSummary, resolveSummarySystemInstruction } from './ai';
import { getSummaryConfig } from './get-summary-config';
import { truncateTranscriptForPrompt } from './truncate-transcript-for-prompt';

export type GenerateVideoSummaryResult =
  | { success: true; data: VideoTranscriptSummaryLatestDto }
  | { success: false; error: string; statusCode: 400 | 404 | 500 };

/**
 * Persist ledger rows, run one-shot transcript summary, store assistant output and token usage.
 */
export const processGenerateVideoSummary = async (
  pool: Pool,
  anthropic: Anthropic,
  videoId: string,
): Promise<GenerateVideoSummaryResult> => {
  const video = await getVideoById(pool, videoId);
  if (!video) {
    return { success: false, error: 'Video not found', statusCode: 404 };
  }

  const rawTranscript = video.raw_transcript?.trim() ?? '';
  if (!rawTranscript) {
    return { success: false, error: 'Transcript has no content', statusCode: 400 };
  }

  const config = getSummaryConfig();
  let requestId: string | undefined;
  let exchangeId: string | undefined;

  try {
    const { id: reqId } = await insertVideoTranscriptSummaryRequest(pool, {
      videoId,
      trigger: 'generate_summary',
    });
    requestId = reqId;

    const { id: exId } = await insertVideoTranscriptSummaryExchange(pool, requestId);
    exchangeId = exId;

    await updateVideoTranscriptSummaryRequest(pool, {
      id: requestId,
      exchangeId,
      status: 'pending',
    });

    const transcriptText = truncateTranscriptForPrompt(rawTranscript, config.maxTranscriptChars);
    const systemInstruction = await resolveSummarySystemInstruction(pool);

    console.log('🤖 Generating transcript summary');
    const result = await processVideoSummary(anthropic, {
      title: video.title ?? '',
      author: video.author ?? '',
      videoUrl: video.video_url,
      transcriptText,
      model: config.model,
      temperature: config.temperature,
      maxTokens: config.maxTokens,
      systemInstruction,
    });

    if (!result.success) {
      await updateVideoTranscriptSummaryExchange(pool, {
        id: exchangeId,
        status: 'failed',
        modelUsed: config.model,
      });
      await updateVideoTranscriptSummaryRequest(pool, {
        id: requestId,
        status: 'failed',
      });
      return { success: false, error: result.error, statusCode: 400 };
    }

    const { id: responseRowId } = await insertVideoTranscriptSummaryResponse(pool, {
      raw: result.assistantMessage,
      structured: result.structured,
    });

    const inputTokens = result.usage.input_tokens;
    const outputTokens = result.usage.output_tokens;
    const totalTokens = inputTokens + outputTokens;

    await updateVideoTranscriptSummaryExchange(pool, {
      id: exchangeId,
      responseId: responseRowId,
      inputTokens,
      outputTokens,
      totalTokens,
      modelUsed: config.model,
      status: 'completed',
    });

    await updateVideoTranscriptSummaryRequest(pool, {
      id: requestId,
      responseId: responseRowId,
      status: 'completed',
    });

    console.log('💾 Summary ledger completed');
    const latest = await getLatestCompletedVideoTranscriptSummary(pool, videoId);
    if (!latest) {
      return {
        success: false,
        error: 'Failed to assemble summary response from ledger',
        statusCode: 500,
      };
    }

    return { success: true, data: latest };
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    try {
      if (exchangeId) {
        await updateVideoTranscriptSummaryExchange(pool, { id: exchangeId, status: 'failed' });
      }
      if (requestId) {
        await updateVideoTranscriptSummaryRequest(pool, { id: requestId, status: 'failed' });
      }
    } catch {
      // ignore cleanup errors
    }
    return { success: false, error: msg, statusCode: 500 };
  }
};
