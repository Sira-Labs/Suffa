/**
 * Story 18.4 (ADR-0034): a teacher decides in "Inhalte prüfen" on words the LLM suggested for
 * a unit. The suggestions are put into the database here, as a run of the model would leave
 * them: the flow under test is the review, and the model costs money.
 */
import { expect, test } from '@playwright/test';
import { newEmail, setRole, signedInOnSettings, sql } from './helpers';

const UNIT = 'bayna-yadayk/1';

test('a teacher corrects and accepts a suggested word, and rejects another @mobile', async ({
  page,
}) => {
  const email = newEmail('wortliste');
  await signedInOnSettings(page, email);
  await setRole(email, 'teacher');
  await sql(`delete from content_word_suggestions where unit_id = $1`, [UNIT]);
  // The phone run follows the desktop run on the same database: start without its word.
  await sql(
    `update content_units
        set draft = jsonb_set(draft, '{vokabeln}', (
              select coalesce(jsonb_agg(word), '[]'::jsonb)
                from jsonb_array_elements(draft->'vokabeln') word
               where word->>'id' <> 'v-iftar'))
      where id = $1`,
    [UNIT]
  );
  await sql(`delete from content_ids where id = 'v-iftar'`);
  await sql(
    `insert into content_word_suggestions (unit_id, ar, tr, de, wurzel, reason, ar_key, model)
     values ($1, 'إِفْطار', 'ifṭār', 'Fastenbrechen', 'ف-ط-ر',
             'Dazu lädt man sich im Ramadan ein.', 'اِفطار', 'e2e'),
            ($1, 'سَحُور', 'saḥūr', 'Mahlzeit vor der Dämmerung', 'س-ح-ر',
             'Gehört zum Fastentag.', 'سَحور', 'e2e')`,
    [UNIT]
  );

  await page.goto(`/inhalte?unit=${UNIT}`);
  const section = page.getByRole('region', { name: 'Wortvorschläge für diese Einheit' });
  await expect(
    section.getByText('Offen: 2 · angenommen: 0 · abgelehnt: 0')
  ).toBeVisible();
  // Ordering suggestions is for admins.
  await expect(section.getByRole('button', { name: /vorschlagen lassen/ })).toHaveCount(
    0
  );

  const iftar = section.getByRole('form', { name: 'Vorschlag „Fastenbrechen“' });
  await expect(
    iftar.getByText('Begründung der KI: Dazu lädt man sich im Ramadan ein.')
  ).toBeVisible();
  await iftar.getByLabel('Deutsch').fill('Fastenbrechen (Iftar)');
  await iftar.getByRole('button', { name: '„Fastenbrechen“ annehmen' }).click();
  await expect(
    section.getByText('Angenommen. Das Wort steht jetzt im Entwurf der Einheit.')
  ).toBeVisible();
  // The unit above is loaded again and shows the word, with the teacher's German.
  await expect(page.getByRole('cell', { name: 'Fastenbrechen (Iftar)' })).toBeVisible();

  await section
    .getByRole('button', { name: '„Mahlzeit vor der Dämmerung“ ablehnen' })
    .click();
  await expect(section.getByText('Abgelehnt.')).toBeVisible();
  await expect(
    section.getByText('Offen: 0 · angenommen: 1 · abgelehnt: 1')
  ).toBeVisible();
  await expect(section.getByRole('form')).toHaveCount(0);

  const stored = await sql<{ de: string; status: string; word_id: string | null }>(
    `select de, status, word_id from content_word_suggestions
      where unit_id = $1 order by status`,
    [UNIT]
  );
  expect(stored).toEqual([
    { de: 'Fastenbrechen (Iftar)', status: 'accepted', word_id: 'v-iftar' },
    { de: 'Mahlzeit vor der Dämmerung', status: 'rejected', word_id: null },
  ]);
  const [unit] = await sql<{ state: string; has: boolean }>(
    `select state, draft->'vokabeln' @> '[{"id":"v-iftar","de":"Fastenbrechen (Iftar)"}]' as has
       from content_units where id = $1`,
    [UNIT]
  );
  expect(unit).toEqual({ state: 'draft', has: true });
});
