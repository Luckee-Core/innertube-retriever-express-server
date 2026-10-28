import type { TranscriptSummaryStructuredPayload } from './video-summary-structured';

export type VideoTranscriptSummaryRequestStatus = 'pending' | 'completed' | 'failed';

export type VideoTranscriptSummaryResponseStored = {
  raw: string;
  structured: TranscriptSummaryStructuredPayload | null;
};

export type VideoTranscriptSummaryRequestRow = {
  id: string;
  video_id: string;
  trigger: string;
  exchange_id: string | null;
  response_id: string | null;
  status: VideoTranscriptSummaryRequestStatus;
  created_at: string;
  updated_at: string;
};

export type VideoTranscriptSummaryExchangeRow = {
  id: string;
  request_id: string;
  response_id: string | null;
  input_tokens: number | null;
  output_tokens: number | null;
  total_tokens: number | null;
  model_used: string | null;
  status: VideoTranscriptSummaryRequestStatus;
  created_at: string;
  updated_at: string;
};

export type VideoTranscriptSummaryResponseRow = {
  id: string;
  structured: VideoTranscriptSummaryResponseStored;
  created_at: string;
  updated_at: string;
};

export type VideoTranscriptSummaryRequestDto = {
  id: string;
  videoId: string;
  trigger: string;
  exchangeId: string | null;
  responseId: string | null;
  status: VideoTranscriptSummaryRequestStatus;
  createdAt: string;
  updatedAt: string;
};

export type VideoTranscriptSummaryExchangeDto = {
  id: string;
  requestId: string;
  responseId: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
  totalTokens: number | null;
  modelUsed: string | null;
  status: VideoTranscriptSummaryRequestStatus;
  createdAt: string;
  updatedAt: string;
};

export type VideoTranscriptSummaryResponseDto = {
  id: string;
  raw: string;
  structured: TranscriptSummaryStructuredPayload | null;
  createdAt: string;
  updatedAt: string;
};

export type VideoTranscriptSummaryLatestDto = {
  request: VideoTranscriptSummaryRequestDto;
  exchange: VideoTranscriptSummaryExchangeDto;
  response: VideoTranscriptSummaryResponseDto;
};
