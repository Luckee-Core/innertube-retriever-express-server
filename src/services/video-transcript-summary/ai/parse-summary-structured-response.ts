import type { TranscriptSummaryStructuredPayload } from '../../../model/video-summary-structured';

export type { TranscriptSummaryStructuredPayload } from '../../../model/video-summary-structured';

let idCounter = 0;
const genId = (prefix: string): string => {
  idCounter += 1;
  return `${prefix}-${idCounter}-${Date.now().toString(36)}`;
};

const BODY_TYPES = new Set(['paragraph', 'list', 'plan', 'subheader']);

const stripJsonFence = (raw: string): string => {
  const trimmed = raw.trim();
  const fence = /^```(?:json)?\s*\n?([\s\S]*?)\n?```\s*$/i.exec(trimmed);
  if (fence?.[1]) return fence[1].trim();
  return trimmed;
};

const asString = (v: unknown): string | null =>
  typeof v === 'string' ? v : v != null ? String(v) : null;

const normalizeBodyItem = (
  raw: unknown,
): import('../../../model/video-summary-structured').TranscriptSummaryStructuredBodyItem | null => {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const type = asString(o.type)?.trim();
  if (!type || !BODY_TYPES.has(type)) return null;

  const id = asString(o.id)?.trim() || genId('item');

  if (type === 'subheader' || type === 'paragraph') {
    const content = asString(o.content)?.trim();
    if (!content) return null;
    return { id, type: type as 'subheader' | 'paragraph', content };
  }

  const itemsRaw = o.items;
  if (!Array.isArray(itemsRaw) || itemsRaw.length === 0) return null;
  const items = itemsRaw.map((x) => asString(x)?.trim()).filter((s): s is string => Boolean(s));
  if (items.length === 0) return null;
  return { id, type: type as 'list' | 'plan', items };
};

const normalizeSection = (
  raw: unknown,
): import('../../../model/video-summary-structured').TranscriptSummaryStructuredSection | null => {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const header = asString(o.header)?.trim();
  if (!header) return null;

  const id = asString(o.id)?.trim() || genId('section');
  const summaryRaw = o.summary;
  const summary =
    summaryRaw === undefined || summaryRaw === null
      ? undefined
      : asString(summaryRaw)?.trim() || undefined;

  const bodyRaw = o.body;
  if (!Array.isArray(bodyRaw) || bodyRaw.length === 0) return null;

  const body = [];
  for (const item of bodyRaw) {
    const normalized = normalizeBodyItem(item);
    if (normalized) body.push(normalized);
  }
  if (body.length === 0) return null;

  return { id, header, ...(summary ? { summary } : {}), body };
};

/**
 * Parse model output into structured UI payload; returns null when JSON is invalid.
 */
export const parseSummaryStructuredResponse = (raw: string): TranscriptSummaryStructuredPayload | null => {
  idCounter = 0;
  const text = stripJsonFence(raw);
  if (!text) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== 'object') return null;
  const sectionsRaw = (parsed as Record<string, unknown>).sections;
  if (!Array.isArray(sectionsRaw) || sectionsRaw.length === 0) return null;

  const sections = [];
  for (const s of sectionsRaw) {
    const sec = normalizeSection(s);
    if (sec) sections.push(sec);
  }

  if (sections.length === 0) return null;
  return { sections };
};
