export type TranscriptSummaryStructuredBodyItem = {
  id: string;
  type: 'paragraph' | 'list' | 'plan' | 'subheader';
  content?: string;
  items?: string[];
};

export type TranscriptSummaryStructuredSection = {
  id: string;
  header: string;
  summary?: string;
  body: TranscriptSummaryStructuredBodyItem[];
};

export type TranscriptSummaryStructuredPayload = {
  sections: TranscriptSummaryStructuredSection[];
};
