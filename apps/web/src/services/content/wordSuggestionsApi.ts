/**
 * Words for Muslims in Europe (story 18.4, ADR-0034): an admin has the LLM suggest words a
 * unit lacks; a teacher accepts each one, as suggested or corrected, or rejects it. An
 * accepted word becomes part of the unit's draft and reaches learners when the unit is
 * published.
 */
import { apiRequest, type ApiResult, type Fetch } from '@/services/api/request';

export type SuggestionStatus = 'suggested' | 'accepted' | 'rejected';

/** The fields of a word a reviewer can correct before accepting it. */
export interface SuggestedWord {
  ar: string;
  tr: string;
  de: string;
  /** Root letters with hyphens (ك-ت-ب); empty for particles and loanwords. */
  wurzel: string;
  plural: string | null;
}

export interface WordSuggestion extends SuggestedWord {
  id: string;
  /** Why the word belongs in the unit, in the LLM's words. */
  reason: string | null;
  model: string;
  status: SuggestionStatus;
  decidedAt: string | null;
  /** The word's id in the unit, once accepted. */
  wordId: string | null;
  /** The reader ordered this suggestion themselves: someone else decides on it. */
  own: boolean;
}

export type SuggestionDecision =
  | { decision: 'accepted'; word?: Partial<SuggestedWord> }
  | { decision: 'rejected' };

/** The server takes no longer text for a field of a word. */
export const MAX_WORD_FIELD_LENGTH = 300;
/** A unit holds no more undecided suggestions; the server refuses to order beyond it. */
export const MAX_OPEN_SUGGESTIONS = 12;

export class WordSuggestionsApi {
  constructor(private readonly fetchImpl: Fetch = (...args) => fetch(...args)) {}

  list(unitId: string): Promise<ApiResult<{ suggestions: WordSuggestion[] }>> {
    return apiRequest(this.fetchImpl, suggestionsPath(unitId), {}, 'wordSuggestions');
  }

  /** Has the LLM suggest words the unit lacks (admins). */
  order(unitId: string): Promise<ApiResult<{ suggested: number }>> {
    return apiRequest(
      this.fetchImpl,
      `${suggestionsPath(unitId)}/draft`,
      { method: 'POST' },
      'wordSuggestions'
    );
  }

  decide(
    id: string,
    decision: SuggestionDecision
  ): Promise<ApiResult<{ suggestion: WordSuggestion }>> {
    return apiRequest(
      this.fetchImpl,
      `/api/v1/content/word-suggestions/${encodeURIComponent(id)}/decide`,
      { method: 'POST', body: JSON.stringify(decision) },
      'wordSuggestions'
    );
  }
}

/** "bayna-yadayk/3" → /api/v1/content/units/bayna-yadayk/3/word-suggestions */
function suggestionsPath(unitId: string): string {
  const [course = '', unit = ''] = unitId.split('/');
  return `/api/v1/content/units/${encodeURIComponent(course)}/${encodeURIComponent(unit)}/word-suggestions`;
}

/**
 * What the reviewer changed against the suggestion, as the server wants it: only the changed
 * fields, trimmed; an emptied plural means "no plural".
 */
export function corrections(
  suggested: SuggestedWord,
  edited: Record<keyof SuggestedWord, string>
): Partial<SuggestedWord> {
  const changed: Partial<SuggestedWord> = {};
  for (const field of ['ar', 'tr', 'de', 'wurzel'] as const) {
    const value = edited[field].trim();
    if (value !== suggested[field]) changed[field] = value;
  }
  const plural = edited.plural.trim() || null;
  if (plural !== suggested.plural) changed.plural = plural;
  return changed;
}
