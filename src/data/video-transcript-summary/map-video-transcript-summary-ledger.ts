import type {
  VideoTranscriptSummaryExchangeDto,
  VideoTranscriptSummaryExchangeRow,
  VideoTranscriptSummaryRequestDto,
  VideoTranscriptSummaryRequestRow,
  VideoTranscriptSummaryResponseDto,
  VideoTranscriptSummaryResponseRow,
  VideoTranscriptSummaryResponseStored,
} from '../../model/video-transcript-summary';

const toIso = (v: Date | string): string =>
  v instanceof Date ? v.toISOString() : typeof v === 'string' ? v : new Date().toISOString();

const parseResponseStored = (raw: unknown): VideoTranscriptSummaryResponseStored => {
  if (!raw || typeof raw !== 'object') {
    return { raw: '', structured: null };
  }
  const o = raw as Record<string, unknown>;
  const text = typeof o.raw === 'string' ? o.raw : '';
  const structured =
    o.structured && typeof o.structured === 'object' && Array.isArray((o.structured as { sections?: unknown }).sections)
      ? (o.structured as VideoTranscriptSummaryResponseStored['structured'])
      : null;
  return { raw: text, structured };
};

export const mapSummaryRequestRowToDto = (row: VideoTranscriptSummaryRequestRow): VideoTranscriptSummaryRequestDto => ({
  id: String(row.id),
  videoId: String(row.video_id),
  trigger: row.trigger,
  exchangeId: row.exchange_id ? String(row.exchange_id) : null,
  responseId: row.response_id ? String(row.response_id) : null,
  status: row.status,
  createdAt: toIso(row.created_at),
  updatedAt: toIso(row.updated_at),
});

export const mapSummaryExchangeRowToDto = (row: VideoTranscriptSummaryExchangeRow): VideoTranscriptSummaryExchangeDto => ({
  id: String(row.id),
  requestId: String(row.request_id),
  responseId: row.response_id ? String(row.response_id) : null,
  inputTokens: row.input_tokens,
  outputTokens: row.output_tokens,
  totalTokens: row.total_tokens,
  modelUsed: row.model_used,
  status: row.status,
  createdAt: toIso(row.created_at),
  updatedAt: toIso(row.updated_at),
});

export const mapSummaryResponseRowToDto = (row: VideoTranscriptSummaryResponseRow): VideoTranscriptSummaryResponseDto => {
  const stored = parseResponseStored(row.structured);
  return {
    id: String(row.id),
    raw: stored.raw,
    structured: stored.structured,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
};
