/**
 * Suggested words (story 18.4, ADR-0034), inside "Inhalte prüfen": words from the life of
 * Muslims in Europe that the LLM suggests for a unit. A teacher corrects and accepts each
 * one, or rejects it; an admin orders the suggestions. An accepted word is written into the
 * unit's draft, so the page above is told to load the unit again.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  corrections,
  MAX_OPEN_SUGGESTIONS,
  MAX_WORD_FIELD_LENGTH,
  WordSuggestionsApi,
  type SuggestedWord,
  type SuggestionDecision,
  type WordSuggestion,
} from '@/services/content/wordSuggestionsApi';

type Message = { text: string; issues?: string[]; good?: boolean };

export function WordSuggestionReview({
  unitId,
  canOrder,
  onUnitChanged,
  api,
}: {
  unitId: string;
  /** Admins order suggestions; teachers only decide on them. */
  canOrder: boolean;
  /** An accepted word changed the unit's draft and revision. */
  onUnitChanged: () => Promise<void> | void;
  api?: WordSuggestionsApi;
}) {
  const { t } = useTranslation('content');
  const client = useMemo(() => api ?? new WordSuggestionsApi(), [api]);
  const [suggestions, setSuggestions] = useState<WordSuggestion[] | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [busy, setBusy] = useState(false);

  // The newest request for the list: an answer for another unit is dropped.
  const newest = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const load = useCallback(
    async (again = false) => {
      const request = ++newest.current;
      const result = await client.list(unitId);
      if (request !== newest.current) return;
      if (!result.ok) {
        // Loading again after a change: the list shown stays, with what the reviewer
        // typed into it, and the message about the change stays too.
        if (again) return;
        setSuggestions(null);
        return setMessage({ text: result.message });
      }
      setSuggestions(result.value.suggestions);
    },
    [client, unitId]
  );

  useEffect(() => {
    setSuggestions(null);
    setMessage(null);
    void load();
    return () => {
      newest.current += 1;
    };
  }, [load]);

  // The unit shown now: it can change under a request that is still on its way.
  const shownNow = useRef(unitId);
  shownNow.current = unitId;
  /** Runs a change and shows the list as it is afterwards; busy until that list is there. */
  const change = async (run: () => Promise<Message & { unitChanged?: boolean }>) => {
    const asked = unitId;
    setBusy(true);
    try {
      const { unitChanged, ...outcome } = await run();
      if (asked !== shownNow.current) {
        // Another unit is shown by now: only the lists above still need to hear of it.
        if (unitChanged) await onUnitChanged();
        return;
      }
      setMessage(outcome);
      // Also after a refusal: the row may be decided by someone else meanwhile.
      await Promise.all([load(true), unitChanged ? onUnitChanged() : undefined]);
    } finally {
      setBusy(false);
      // The button pressed was disabled or went away with its form: without this, a
      // keyboard user would start again at the top of the page after every word.
      if (!document.activeElement || document.activeElement === document.body) {
        heading.current?.focus();
      }
    }
  };

  const order = () =>
    change(async () => {
      const result = await client.order(unitId);
      return result.ok
        ? {
            text: t('suggestions.ordered', { count: result.value.suggested }),
            good: true,
          }
        : { text: result.message };
    });

  const decide = (suggestion: WordSuggestion, decision: SuggestionDecision) =>
    change(async () => {
      const result = await client.decide(suggestion.id, decision);
      if (!result.ok) {
        return {
          text: result.message,
          issues: result.issues,
          // The unit was saved by someone else: show it as it is now.
          unitChanged: result.code === 'unit_changed',
        };
      }
      return {
        text: t(`suggestions.done.${decision.decision}`),
        good: true,
        unitChanged: decision.decision === 'accepted',
      };
    });

  const open = suggestions?.filter((s) => s.status === 'suggested') ?? [];
  const decided = suggestions?.filter((s) => s.status !== 'suggested') ?? [];
  return (
    <section className="card stack" aria-label={t('suggestions.title')}>
      <h2 ref={heading} tabIndex={-1} style={{ margin: 0 }}>
        {t('suggestions.title')}
      </h2>
      <p className="muted" style={{ margin: 0 }}>
        {t('suggestions.intro')}
      </p>
      {/* Always there, so that a screen reader hears the text when it changes. */}
      <div
        className={message?.good ? 'feedback-good' : 'feedback-bad'}
        role="status"
        hidden={!message}
      >
        {message?.text}
        {message?.issues && message.issues.length > 0 && (
          <ul style={{ margin: 0 }}>
            {message.issues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        )}
      </div>
      {suggestions && (
        <p style={{ margin: 0 }}>
          {t('suggestions.counts', {
            open: open.length,
            accepted: decided.filter((s) => s.status === 'accepted').length,
            rejected: decided.filter((s) => s.status === 'rejected').length,
          })}
        </p>
      )}
      {canOrder &&
        suggestions &&
        (open.length < MAX_OPEN_SUGGESTIONS ? (
          <button
            type="button"
            className="btn"
            style={{ alignSelf: 'flex-start' }}
            disabled={busy}
            onClick={() => void order()}
          >
            {t('suggestions.order')}
          </button>
        ) : (
          <p className="muted" style={{ margin: 0 }}>
            {t('suggestions.decideFirst')}
          </p>
        ))}
      {open.length > 0 && (
        <ul className="feed-list">
          {open.map((suggestion) => (
            <li key={suggestion.id}>
              <SuggestionForm suggestion={suggestion} busy={busy} onDecide={decide} />
            </li>
          ))}
        </ul>
      )}
      {decided.length > 0 && (
        <details>
          <summary>{t('suggestions.decided', { count: decided.length })}</summary>
          <ul>
            {decided.map((s) => (
              <li key={s.id}>
                <span className="arabic-inline" lang="ar">
                  {s.ar}
                </span>{' '}
                – {s.de} · {t(`suggestions.status.${s.status}`)}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

const FIELDS = ['ar', 'tr', 'de', 'wurzel', 'plural'] as const;

function SuggestionForm({
  suggestion,
  busy,
  onDecide,
}: {
  suggestion: WordSuggestion;
  busy: boolean;
  onDecide: (suggestion: WordSuggestion, decision: SuggestionDecision) => Promise<void>;
}) {
  const { t } = useTranslation('content');
  const [edited, setEdited] = useState<Record<keyof SuggestedWord, string>>({
    ar: suggestion.ar,
    tr: suggestion.tr,
    de: suggestion.de,
    wurzel: suggestion.wurzel,
    plural: suggestion.plural ?? '',
  });
  const locked = busy || suggestion.own;
  const complete = Boolean(edited.ar.trim() && edited.tr.trim() && edited.de.trim());
  const accept = () => {
    const word = corrections(suggestion, edited);
    return onDecide(suggestion, {
      decision: 'accepted',
      ...(Object.keys(word).length > 0 ? { word } : {}),
    });
  };
  return (
    <form
      className="card stack"
      aria-label={t('suggestions.wordOf', { word: suggestion.de })}
      onSubmit={(e) => {
        e.preventDefault();
        if (!locked && complete) void accept();
      }}
    >
      <div className="row" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
        {FIELDS.map((field) => (
          <label
            key={field}
            className="stack"
            // German glosses are the longest; every field fills its share of the row.
            style={{ gap: 4, flex: field === 'de' ? '2 1 18rem' : '1 1 11rem' }}
          >
            <span className="muted">{t(`suggestions.fields.${field}`)}</span>
            <input
              className={
                field === 'ar' || field === 'plural' ? 'input arabic-inline' : 'input'
              }
              lang={field === 'de' ? 'de' : field === 'tr' ? undefined : 'ar'}
              dir={field === 'de' || field === 'tr' ? undefined : 'rtl'}
              style={{ width: '100%', boxSizing: 'border-box' }}
              value={edited[field]}
              maxLength={MAX_WORD_FIELD_LENGTH}
              // The answer brings a new list: text typed while it is on its way would be lost.
              disabled={locked}
              onChange={(e) => setEdited({ ...edited, [field]: e.target.value })}
            />
          </label>
        ))}
      </div>
      {suggestion.reason && (
        <p className="muted" style={{ margin: 0 }}>
          {t('suggestions.reason', { reason: suggestion.reason })}
        </p>
      )}
      {suggestion.own && (
        <p className="muted" style={{ margin: 0 }}>
          {t('suggestions.own')}
        </p>
      )}
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={locked || !complete}
          aria-label={t('suggestions.acceptOf', { word: suggestion.de })}
        >
          {t('suggestions.accept')}
        </button>
        <button
          type="button"
          className="btn"
          disabled={locked}
          aria-label={t('suggestions.rejectOf', { word: suggestion.de })}
          onClick={() => void onDecide(suggestion, { decision: 'rejected' })}
        >
          {t('suggestions.reject')}
        </button>
      </div>
    </form>
  );
}
