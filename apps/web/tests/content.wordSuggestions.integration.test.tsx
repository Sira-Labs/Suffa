/**
 * Suggested words (story 18.4, ADR-0034) in "Inhalte prüfen": a teacher corrects and accepts
 * each word the LLM suggested for a unit, or rejects it; an admin orders the suggestions.
 */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WordSuggestionReview } from '@/modules/content/WordSuggestionReview';
import {
  corrections,
  WordSuggestionsApi,
  type WordSuggestion,
} from '@/services/content/wordSuggestionsApi';

const UNIT = 'bayna-yadayk/1';
const LIST = '/api/v1/content/units/bayna-yadayk/1/word-suggestions';
const decidePath = (id: string) => `/api/v1/content/word-suggestions/${id}/decide`;

const suggestion = (
  id: string,
  de: string,
  more: Partial<WordSuggestion> = {}
): WordSuggestion => ({
  id,
  ar: 'إِفْطار',
  tr: 'ifṭār',
  de,
  wurzel: 'ف-ط-ر',
  plural: null,
  reason: 'Dazu lädt man sich im Ramadan ein.',
  model: 'fake-model',
  status: 'suggested',
  decidedAt: null,
  wordId: null,
  own: false,
  ...more,
});

interface Sent {
  method: string;
  path: string;
  body: Record<string, unknown> | null;
}

/** A fake API: one unit's suggestions in memory, every request recorded. */
function fakeApi(
  initial: WordSuggestion[],
  refuse: Record<string, { status: number; error: string; issues?: string[] }> = {}
) {
  const sent: Sent[] = [];
  let suggestions = initial;
  const api = new WordSuggestionsApi(async (input, init) => {
    const path = String(input);
    const method = init?.method ?? 'GET';
    const body = init?.body
      ? (JSON.parse(String(init.body)) as Record<string, unknown>)
      : null;
    sent.push({ method, path, body });
    const refusal = refuse[`${method} ${path}`];
    if (refusal) {
      const { status, ...answer } = refusal;
      return Response.json(answer, { status });
    }
    if (method === 'GET') return Response.json({ suggestions });
    if (path.endsWith('/draft')) {
      suggestions = [...suggestions, suggestion('s-new', 'Mahlzeit vor der Dämmerung')];
      return Response.json({ suggested: 1 });
    }
    const id = path.split('/').at(-2);
    suggestions = suggestions.map((s) =>
      s.id === id
        ? {
            ...s,
            ...(body!.word as Partial<WordSuggestion> | undefined),
            status: body!.decision as 'accepted' | 'rejected',
            wordId: body!.decision === 'accepted' ? 'v-iftar' : null,
          }
        : s
    );
    return Response.json({ suggestion: suggestions.find((s) => s.id === id) });
  });
  return { api, sent };
}

const show = (api: WordSuggestionsApi, canOrder = false) => {
  const onUnitChanged = vi.fn();
  const view = render(
    <WordSuggestionReview
      unitId={UNIT}
      canOrder={canOrder}
      onUnitChanged={onUnitChanged}
      api={api}
    />
  );
  return { onUnitChanged, ...view };
};
const formOf = (german: string) =>
  screen.findByRole('form', { name: `Vorschlag „${german}“` });

describe('corrections', () => {
  const suggested = { ar: 'إِفْطار', tr: 'ifṭār', de: 'Iftar', wurzel: '', plural: null };
  it('sends only what the reviewer changed, trimmed, and an emptied plural as none', () => {
    expect(corrections(suggested, { ...suggested, de: ' Iftar ', plural: '  ' })).toEqual(
      {}
    );
    expect(
      corrections(
        { ...suggested, plural: 'إِفْطارات' },
        { ...suggested, de: 'Fastenbrechen', wurzel: ' ف-ط-ر ', plural: '' }
      )
    ).toEqual({ de: 'Fastenbrechen', wurzel: 'ف-ط-ر', plural: null });
  });
});

describe('WordSuggestionReview', () => {
  it('shows the open suggestions with their reason; a teacher cannot order', async () => {
    const { api, sent } = fakeApi([
      suggestion('s-1', 'Fastenbrechen'),
      suggestion('s-2', 'Moschee', { status: 'accepted', wordId: 'v-masjid' }),
      suggestion('s-3', 'Gebet', { status: 'rejected' }),
    ]);
    show(api);
    const form = await formOf('Fastenbrechen');
    expect(sent).toEqual([{ method: 'GET', path: LIST, body: null }]);
    expect(within(form).getByLabelText('Arabisch')).toHaveValue('إِفْطار');
    expect(within(form).getByLabelText('Umschrift')).toHaveValue('ifṭār');
    expect(within(form).getByLabelText('Plural (leer, wenn keiner)')).toHaveValue('');
    expect(
      within(form).getByText('Begründung der KI: Dazu lädt man sich im Ramadan ein.')
    ).toBeTruthy();
    expect(screen.getByText('Offen: 1 · angenommen: 1 · abgelehnt: 1')).toBeTruthy();
    expect(screen.getByText('2 entschiedene Vorschläge')).toBeTruthy();
    expect(screen.queryByRole('form', { name: 'Vorschlag „Moschee“' })).toBeNull();
    expect(screen.queryByRole('button', { name: /vorschlagen lassen/ })).toBeNull();
  });

  it('accepts a word as suggested and has the unit loaded again', async () => {
    const { api, sent } = fakeApi([suggestion('s-1', 'Fastenbrechen')]);
    const { onUnitChanged } = show(api);
    await formOf('Fastenbrechen');
    await userEvent.click(
      screen.getByRole('button', { name: '„Fastenbrechen“ annehmen' })
    );
    expect(
      await screen.findByText('Angenommen. Das Wort steht jetzt im Entwurf der Einheit.')
    ).toBeTruthy();
    expect(sent[1]).toEqual({
      method: 'POST',
      path: decidePath('s-1'),
      body: { decision: 'accepted' },
    });
    expect(onUnitChanged).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('form')).toBeNull();
    expect(screen.getByText('Offen: 0 · angenommen: 1 · abgelehnt: 0')).toBeTruthy();
  });

  it('sends the teacher’s corrections, and only those', async () => {
    const { api, sent } = fakeApi([suggestion('s-1', 'Fastenbrechen')]);
    show(api);
    const form = await formOf('Fastenbrechen');
    const german = within(form).getByLabelText('Deutsch');
    await userEvent.clear(german);
    await userEvent.type(german, 'Fastenbrechen, Iftar');
    await userEvent.type(
      within(form).getByLabelText('Plural (leer, wenn keiner)'),
      'إِفْطارات{Enter}'
    );
    await screen.findByText(/Angenommen/);
    expect(sent[1]!.body).toEqual({
      decision: 'accepted',
      word: { de: 'Fastenbrechen, Iftar', plural: 'إِفْطارات' },
    });
  });

  it('rejects a word without touching the unit', async () => {
    const { api, sent } = fakeApi([suggestion('s-1', 'Fastenbrechen')]);
    const { onUnitChanged } = show(api);
    await formOf('Fastenbrechen');
    await userEvent.click(
      screen.getByRole('button', { name: '„Fastenbrechen“ ablehnen' })
    );
    expect(await screen.findByText('Abgelehnt.')).toBeTruthy();
    expect(sent[1]!.body).toEqual({ decision: 'rejected' });
    expect(onUnitChanged).not.toHaveBeenCalled();
  });

  it('does not let a word without Arabic, transliteration or German be accepted', async () => {
    const { api, sent } = fakeApi([suggestion('s-1', 'Fastenbrechen')]);
    show(api);
    const form = await formOf('Fastenbrechen');
    await userEvent.clear(within(form).getByLabelText('Umschrift'));
    expect(
      screen.getByRole('button', { name: '„Fastenbrechen“ annehmen' })
    ).toBeDisabled();
    await userEvent.type(within(form).getByLabelText('Deutsch'), '{Enter}');
    expect(sent).toHaveLength(1);
  });

  it('leaves a suggestion the reader ordered to someone else', async () => {
    const { api } = fakeApi([suggestion('s-1', 'Fastenbrechen', { own: true })]);
    show(api, true);
    const form = await formOf('Fastenbrechen');
    expect(within(form).getByLabelText('Deutsch')).toBeDisabled();
    expect(
      within(form).getByText('Von dir bestellt – darüber entscheidet jemand anderes.')
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: '„Fastenbrechen“ annehmen' })
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: '„Fastenbrechen“ ablehnen' })
    ).toBeDisabled();
  });

  it('says what is wrong with a word and shows the unit as it is after a conflict', async () => {
    const invalid = fakeApi([suggestion('s-1', 'Fastenbrechen')], {
      [`POST ${decidePath('s-1')}`]: {
        status: 400,
        error: 'invalid_word',
        issues: ['ar: must be an Arabic word'],
      },
    });
    const first = show(invalid.api);
    await formOf('Fastenbrechen');
    await userEvent.click(
      screen.getByRole('button', { name: '„Fastenbrechen“ annehmen' })
    );
    expect(
      await screen.findByText('So kann das Wort nicht übernommen werden:')
    ).toBeTruthy();
    expect(screen.getByText('ar: must be an Arabic word')).toBeTruthy();
    expect(first.onUnitChanged).not.toHaveBeenCalled();
    // The suggestion is still there to be corrected.
    expect(await formOf('Fastenbrechen')).toBeTruthy();
    first.unmount();

    const conflict = fakeApi([suggestion('s-1', 'Fastenbrechen')], {
      [`POST ${decidePath('s-1')}`]: { status: 409, error: 'unit_changed' },
    });
    const second = show(conflict.api);
    await formOf('Fastenbrechen');
    await userEvent.click(
      screen.getByRole('button', { name: '„Fastenbrechen“ annehmen' })
    );
    expect(await screen.findByText(/Die Einheit wurde inzwischen geändert/)).toBeTruthy();
    expect(second.onUnitChanged).toHaveBeenCalledTimes(1);
  });

  it('keeps the list and what was typed when the connection is gone', async () => {
    let offline = false;
    const { api } = fakeApi([suggestion('s-1', 'Fastenbrechen')]);
    const flaky = new WordSuggestionsApi(async (input, init) => {
      if (offline) throw new TypeError('network');
      return (api as unknown as { fetchImpl: typeof fetch }).fetchImpl(input, init);
    });
    show(flaky);
    const form = await formOf('Fastenbrechen');
    const german = within(form).getByLabelText('Deutsch');
    await userEvent.clear(german);
    await userEvent.type(german, 'Iftar');
    offline = true;
    await userEvent.click(
      screen.getByRole('button', { name: '„Fastenbrechen“ annehmen' })
    );
    expect(await screen.findByText(/Keine Verbindung/)).toBeTruthy();
    // Neither the decision nor the reload got through: the correction is still there.
    expect(within(await formOf('Fastenbrechen')).getByLabelText('Deutsch')).toHaveValue(
      'Iftar'
    );
    expect(
      screen.getByRole('button', { name: '„Fastenbrechen“ annehmen' })
    ).toBeEnabled();
  });

  it('puts the keyboard on the section when the decided word’s form is gone', async () => {
    const { api } = fakeApi([suggestion('s-1', 'Fastenbrechen')]);
    show(api);
    await formOf('Fastenbrechen');
    await userEvent.click(
      screen.getByRole('button', { name: '„Fastenbrechen“ ablehnen' })
    );
    await screen.findByText('Abgelehnt.');
    expect(
      screen.getByRole('heading', { name: 'Wortvorschläge für diese Einheit' })
    ).toHaveFocus();
  });

  it('lets an admin order suggestions, until twelve wait for a decision', async () => {
    const { api, sent } = fakeApi([]);
    const first = show(api, true);
    await userEvent.click(
      await screen.findByRole('button', { name: 'Wörter vorschlagen lassen (KI)' })
    );
    expect(await screen.findByText('1 Wort vorgeschlagen.')).toBeTruthy();
    expect(sent[1]).toEqual({ method: 'POST', path: `${LIST}/draft`, body: null });
    expect(await formOf('Mahlzeit vor der Dämmerung')).toBeTruthy();
    expect(first.onUnitChanged).not.toHaveBeenCalled();
    first.unmount();

    const full = fakeApi(
      Array.from({ length: 12 }, (_, i) => suggestion(`s-${i}`, `Wort ${i}`))
    );
    show(full.api, true);
    expect(
      await screen.findByText(
        'Neue Vorschläge gibt es, sobald über die offenen entschieden ist.'
      )
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: /vorschlagen lassen/ })).toBeNull();
  });

  it('says why the model gave nothing', async () => {
    const { api } = fakeApi([], {
      [`POST ${LIST}/draft`]: { status: 409, error: 'nothing_new' },
    });
    show(api, true);
    await userEvent.click(
      await screen.findByRole('button', { name: 'Wörter vorschlagen lassen (KI)' })
    );
    expect(
      await screen.findByText('Die KI hat nur Wörter genannt, die es im Kurs schon gibt.')
    ).toBeTruthy();
  });

  it('drops the answer for a unit that is no longer shown', async () => {
    let release = (_: Response) => undefined as void;
    const slow = new Promise<Response>((resolve) => (release = resolve));
    const api = new WordSuggestionsApi(async (input) =>
      String(input).includes('/1/')
        ? slow
        : Response.json({ suggestions: [suggestion('s-9', 'Gebetsruf')] })
    );
    const onUnitChanged = vi.fn();
    const view = render(
      <WordSuggestionReview
        unitId={UNIT}
        canOrder={false}
        onUnitChanged={onUnitChanged}
        api={api}
      />
    );
    view.rerender(
      <WordSuggestionReview
        unitId="bayna-yadayk/2"
        canOrder={false}
        onUnitChanged={onUnitChanged}
        api={api}
      />
    );
    await formOf('Gebetsruf');
    release(Response.json({ suggestions: [suggestion('s-1', 'Fastenbrechen')] }));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(screen.queryByRole('form', { name: 'Vorschlag „Fastenbrechen“' })).toBeNull();
    expect(await formOf('Gebetsruf')).toBeTruthy();
  });
});
