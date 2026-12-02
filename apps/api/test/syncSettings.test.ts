import { describe, expect, it } from 'vitest';
import { SYNC_SCHEMAS } from '../src/sync/schemas.js';

const settings = {
  id: 'user-settings',
  updated_at: '2026-09-24T10:00:00.000Z',
  deleted: false,
  key: 'user-settings',
  tashkilLevel: 'full',
  theme: 'dark',
  arabicFontScale: 1,
  dailyGoal: 20,
  showTransliteration: true,
  dialectNotes: false,
};

describe('settings sync schema: weekly goal (story 5.5)', () => {
  it('defaults to 5 days for app versions that do not send it', () => {
    expect(SYNC_SCHEMAS.settings.parse(settings).weeklyGoal).toBe(5);
  });

  it('accepts 3, 5 or 7 days only', () => {
    expect(SYNC_SCHEMAS.settings.parse({ ...settings, weeklyGoal: 7 }).weeklyGoal).toBe(
      7
    );
    for (const weeklyGoal of [0, 4, 8, '5']) {
      expect(SYNC_SCHEMAS.settings.safeParse({ ...settings, weeklyGoal }).success).toBe(
        false
      );
    }
  });
});

describe('settings sync schema: course (ADR-0025)', () => {
  it('leaves the course out for app versions that do not send it', () => {
    expect(SYNC_SCHEMAS.settings.parse(settings).course).toBeUndefined();
  });

  it('accepts null, as pulled for a learner who never chose', () => {
    expect(SYNC_SCHEMAS.settings.parse({ ...settings, course: null }).course).toBeNull();
  });

  it('accepts known courses only', () => {
    expect(SYNC_SCHEMAS.settings.parse({ ...settings, course: 'madinah' }).course).toBe(
      'madinah'
    );
    expect(SYNC_SCHEMAS.settings.safeParse({ ...settings, course: 'x' }).success).toBe(
      false
    );
  });
});

describe('settings sync schema: ids of classes', () => {
  // Class ids are checked for their shape only, as before zod 4: its `uuid()` also asks for a
  // version and variant, which would refuse ids that are in use.
  it('takes any id of the 8-4-4-4-12 shape and nothing else', () => {
    for (const mainClassId of [
      '0b6f0c0e-5d0f-4b8a-9b3e-2f6d1c9a7e11',
      '00000000-0000-0000-0000-000000000001',
      null,
    ]) {
      expect(SYNC_SCHEMAS.settings.safeParse({ ...settings, mainClassId }).success).toBe(
        true
      );
    }
    for (const mainClassId of ['', 'class-1', '0b6f0c0e5d0f4b8a9b3e2f6d1c9a7e11', 7]) {
      expect(SYNC_SCHEMAS.settings.safeParse({ ...settings, mainClassId }).success).toBe(
        false
      );
    }
  });
});
