/**
 * "Inhalte prüfen" (story 16.1): teachers read the course units, check the ones under review
 * or send them back to the editors with a note. Admins see the same page; they edit in the
 * admin area. `?unit=bayna-yadayk/3` opens a unit directly.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { useRole } from '@/modules/account/useRole';
import {
  ContentApi,
  errorText,
  type UnitDetail,
  type UnitSummary,
} from '@/services/content/contentApi';
import { MeaningReview } from './MeaningReview';
import { UnitReviewView, UnitStatus } from './UnitReviewView';
import { WordSuggestionReview } from './WordSuggestionReview';

export function ContentReview({ api }: { api?: ContentApi }) {
  const { t } = useTranslation('content');
  const role = useRole();
  if (role !== 'teacher' && role !== 'admin') {
    return (
      <div className="stack">
        <h1>{t('review.title')}</h1>
        <p className="muted">{t('review.teachersOnly')}</p>
      </div>
    );
  }
  return <Review api={api} />;
}

function Review({ api }: { api?: ContentApi }) {
  const { t } = useTranslation('content');
  const client = useMemo(() => api ?? new ContentApi(), [api]);
  const [params, setParams] = useSearchParams();
  const selected = params.get('unit');
  const [units, setUnits] = useState<UnitSummary[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // The list is loaded on arrival and again after every change: only the newest answer
  // counts, or a slow first one would bring back the states from before the change.
  const newestList = useRef(0);
  const loadList = useCallback(async () => {
    const request = ++newestList.current;
    const result = await client.list();
    if (request !== newestList.current) return;
    if (!result.ok) return setMessage(result.message);
    setUnits(result.value.units);
  }, [client]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const inReview = units?.filter((u) => u.state === 'review') ?? [];
  const select = (id: string | null) =>
    setParams(id ? { unit: id } : {}, { replace: false });

  return (
    <div className="stack">
      <h1>{t('review.title')}</h1>
      <p className="muted" style={{ margin: 0 }}>
        {t('review.intro')}
      </p>
      {message && <span className="feedback-bad">{message}</span>}
      {selected ? (
        <UnitPanel
          api={client}
          id={selected}
          onBack={() => select(null)}
          onChanged={loadList}
        />
      ) : (
        units && (
          <>
            <UnitList
              label={t('review.waiting')}
              units={inReview}
              empty={t('review.waitingEmpty')}
              onSelect={select}
            />
            <UnitList
              label={t('review.all')}
              units={units.filter((u) => u.state !== 'review')}
              empty={t('review.allEmpty')}
              onSelect={select}
            />
          </>
        )
      )}
    </div>
  );
}

function UnitList({
  label,
  units,
  empty,
  onSelect,
}: {
  label: string;
  units: UnitSummary[];
  empty: string;
  onSelect: (id: string) => void;
}) {
  const { t } = useTranslation('content');
  return (
    <section className="stack" aria-label={label}>
      <h2 className="eyebrow">{label}</h2>
      {units.length === 0 && <p className="muted">{empty}</p>}
      <ul className="feed-list">
        {units.map((unit) => (
          <li key={unit.id}>
            <button
              type="button"
              className="card stack cms-unit-button"
              onClick={() => onSelect(unit.id)}
            >
              <strong>{t('unitTitle', { unit: unit.unit, title: unit.title })}</strong>
              <UnitStatus unit={unit} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function UnitPanel({
  api,
  id,
  onBack,
  onChanged,
}: {
  api: ContentApi;
  id: string;
  onBack: () => void;
  onChanged: () => Promise<void>;
}) {
  const { t } = useTranslation('content');
  const role = useRole();
  const [unit, setUnit] = useState<UnitDetail | null>(null);
  const [message, setMessage] = useState<{ text: string; good?: boolean } | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  // Two reloads can overlap (a step above, an accepted word below): only the newest
  // answer counts, or an older one would bring back the unit before the change.
  const newestLoad = useRef(0);
  // The unit this panel shows. A reload asked for by a request that began under another
  // unit (a word accepted just before the reader moved on) must not put that unit here.
  const shownId = useRef(id);
  shownId.current = id;
  const load = useCallback(async () => {
    if (id !== shownId.current) return;
    const request = ++newestLoad.current;
    const result = await api.get(id);
    if (request !== newestLoad.current) return;
    if (!result.ok) return setMessage({ text: result.message });
    setUnit(result.value);
  }, [api, id]);

  useEffect(() => {
    void load();
  }, [load]);

  const act = async (
    run: () => ReturnType<ContentApi['step']>,
    done: string
  ): Promise<void> => {
    setBusy(true);
    const result = await run().finally(() => setBusy(false));
    if (!result.ok) return setMessage({ text: errorText(result) });
    setMessage({ text: done, good: true });
    setNote('');
    await Promise.all([load(), onChanged()]);
  };

  return (
    <div className="stack">
      <button
        type="button"
        className="btn"
        style={{ alignSelf: 'flex-start' }}
        onClick={onBack}
      >
        {t('review.back')}
      </button>
      {message && (
        <span className={message.good ? 'feedback-good' : 'feedback-bad'} role="status">
          {message.text}
        </span>
      )}
      {unit && (
        <>
          <h2 style={{ margin: 0 }}>
            {t('unitTitle', { unit: unit.unit, title: unit.title })}
          </h2>
          <UnitStatus unit={unit} />
          {unit.reviewNote && (
            <p className="feedback-warn" style={{ margin: 0 }}>
              {t('review.note', { note: unit.reviewNote })}
            </p>
          )}
          {unit.state === 'review' && (
            <section className="card stack" aria-label={t('review.section')}>
              <h2 style={{ margin: 0 }}>{t('review.section')}</h2>
              <div className="row" style={{ flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={busy || unit.checked}
                  onClick={() =>
                    void act(
                      () => api.step(unit.id, 'check', unit.revision),
                      t('review.markedChecked')
                    )
                  }
                >
                  {unit.checked ? t('status.checked') : t('review.markChecked')}
                </button>
              </div>
              <label className="stack" style={{ gap: '0.25rem' }}>
                <span className="muted">{t('review.returnHint')}</span>
                <textarea
                  className="input cms-textarea"
                  rows={3}
                  value={note}
                  maxLength={2000}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              <button
                type="button"
                className="btn"
                style={{ alignSelf: 'flex-start' }}
                disabled={busy || !note.trim()}
                onClick={() =>
                  void act(
                    () => api.returnToDraft(unit.id, unit.revision, note.trim()),
                    t('review.returned')
                  )
                }
              >
                {t('review.return')}
              </button>
            </section>
          )}
          <UnitReviewView content={unit.draft} changes={unit.changes} />
          <WordSuggestionReview
            unitId={unit.id}
            canOrder={role === 'admin'}
            // An accepted word is in the draft: the unit and its place in the lists moved.
            onUnitChanged={() => Promise.all([load(), onChanged()]).then(() => undefined)}
          />
          <MeaningReview unitId={unit.id} canDraft={role === 'admin'} />
        </>
      )}
    </div>
  );
}
