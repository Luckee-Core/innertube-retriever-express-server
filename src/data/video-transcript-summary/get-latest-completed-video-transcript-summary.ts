import type { Pool } from 'pg';
import type {
  VideoTranscriptSummaryExchangeRow,
  VideoTranscriptSummaryLatestDto,
  VideoTranscriptSummaryRequestRow,
  VideoTranscriptSummaryResponseRow,
} from '../../model/video-transcript-summary';
import {
  mapSummaryExchangeRowToDto,
  mapSummaryRequestRowToDto,
  mapSummaryResponseRowToDto,
} from './map-video-transcript-summary-ledger';

/**
 * Load the latest completed summary ledger triple for a video, or null.
 */
export const getLatestCompletedVideoTranscriptSummary = async (
  pool: Pool,
  videoId: string,
): Promise<VideoTranscriptSummaryLatestDto | null> => {
  const requestResult = await pool.query<VideoTranscriptSummaryRequestRow>(
    `SELECT id, video_id, trigger, exchange_id, response_id, status, created_at, updated_at
     FROM video_transcript_summary_requests
     WHERE video_id = $1 AND status = 'completed' AND response_id IS NOT NULL
     ORDER BY created_at DESC
     LIMIT 1`,
    [videoId],
  );
  const requestRow = requestResult.rows[0];
  if (!requestRow) return null;

  const exchangeResult = await pool.query<VideoTranscriptSummaryExchangeRow>(
    `SELECT id, request_id, response_id, input_tokens, output_tokens, total_tokens, model_used, status, created_at, updated_at
     FROM video_transcript_summary_exchanges
     WHERE request_id = $1
     ORDER BY created_at DESC
     LIMIT 1`,
    [requestRow.id],
  );
  const exchangeRow = exchangeResult.rows[0];
  if (!exchangeRow) return null;

  const responseId = requestRow.response_id;
  if (!responseId) return null;

  const responseResult = await pool.query<VideoTranscriptSummaryResponseRow>(
    `SELECT id, structured, created_at, updated_at
     FROM video_transcript_summary_responses
     WHERE id = $1`,
    [responseId],
  );
  const responseRow = responseResult.rows[0];
  if (!responseRow) return null;

  return {
    request: mapSummaryRequestRowToDto(requestRow),
    exchange: mapSummaryExchangeRowToDto(exchangeRow),
    response: mapSummaryResponseRowToDto(responseRow),
  };
};
