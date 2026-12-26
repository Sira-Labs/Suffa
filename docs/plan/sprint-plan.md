# Suffa — Sprint Plan (S1–S16)

v2 (2026-09-24): re-sequenced for the teacher pilot (engagement + recordings before AI).
v3 (2026-09-26): S1–S14 built; S2b added; S15–S16 detailed and pulled into the week of Sep 28.
Two-week sprints; estimates in story points (1 pt ≈ half a day); target ≈ 20 pts/sprint.

**Definition of Done (every story):** code + tests (unit/integration as relevant) · lint,
typecheck, test green in CI · docs/ADR updated · deployed to staging · acceptance criteria
demoed · no secrets in code · structured logs on new paths.

---

## Progress (as of 2026-09-26)

Sprints 1–14 were planned for Oct 5, 2026 – Apr 18, 2027. Everything in them that can be built
without devices, store accounts or the teacher's class was shipped by Sep 26, 2026: **63 of 68
stories**. The five open ones belong to the PO (pilot kick-off, YouTube outreach, TestFlight,
store assets, store release). Gates G0 and G1 are met; G2–G5 wait for the pilot, real devices
and the stores. Sprint 2b (own production server, ADR-0024) waits for the server.

The calendar dates of the sprints are kept: they are now buffer for the pilot on Jan 4, 2027.
What is built next goes by the "Next" section below, not by those dates.

```mermaid
gantt
  dateFormat YYYY-MM-DD
  axisFormat %d %b
  todayMarker on
  section P0 Foundation
  S1 New home, same app (6/6)        :done, s1, 2026-09-21, 1d
  S2 Operable (6/6)                  :done, s2, after s1, 2d
  G0 met                             :milestone, done, g0, 2026-09-23, 0d
  S2b Production of its own (0/3)    :crit, s2b, 2026-09-28, 5d
  section P1 Identity
  S3 Who are you? (5/5)              :done, s3, 2026-09-24, 1d
  S4 Classes & admin (4/5, PO 1)     :done, s4, 2026-09-24, 1d
  section P2 Engagement
  S5 Every day counts (5/5)          :done, s5, 2026-09-24, 1d
  S6 Class spirit (4/4)              :done, s6, 2026-09-24, 1d
  section P3 Teacher recordings
  S7 Bring the sessions in (5/5)     :done, s7, 2026-09-24, 1d
  S8 Make them interactive (5/5)     :done, s8, 2026-09-25, 1d
  section P4 AI teacher
  S9 Gateway (5/5)                   :done, s9, 2026-09-25, 1d
  S10 al-Muʿallim speaks (4/4)       :done, s10, 2026-09-25, 1d
  S11 Grading & evals (4/4)          :done, s11, 2026-09-25, 1d
  section P5 Interactive YouTube
  S12 Video lessons (4/5, PO 1)      :done, s12, 2026-09-25, 1d
  section P6 Mobile apps
  S13 In their pocket (3/5, PO 2)    :done, s13, 2026-09-25, 1d
  S14 Celebrate (3/4, PO 1)          :done, s14, 2026-09-25, 1d
  section P7 Next level
  S15 Hear yourself (0/6)            :active, s15, 2026-09-28, 3d
  S16 Open up (0/6)                  :s16, 2026-09-30, 3d
  Pilot starts                       :milestone, crit, pilot, 2027-01-04, 0d
```

```mermaid
pie showData
  title Stories in Sprints 1–16
  "Done" : 63
  "Open for the PO" : 5
  "S2b, waits for the server" : 3
  "S15–S16, next" : 12
```

| Story                    | Status | Notes                                                                                                                                               |
| ------------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.1 workspaces           | ✅     | `apps/web`, `apps/api`; `packages/*` follow when code is first shared                                                                               |
| 1.2 CI                   | ✅     | plus: releases are gated on CI and on image smoke tests                                                                                             |
| 1.3 api skeleton         | ✅     |                                                                                                                                                     |
| 1.4 schema + migrations  | ✅     | plain SQL migrations with an own runner (advisory lock); Drizzle not adopted yet                                                                    |
| 1.5 Dockerfiles          | ✅     | ffmpeg is added to the api image with the recordings pipeline (S7)                                                                                  |
| 1.6 first deploy         | ✅     | full stack live on CapRover                                                                                                                         |
| 2.1 release workflow     | ✅     | 2026-09-25 (ADR-0024): `main` deploys to staging (environment `staging`) by digest; production is 2.7                                               |
| 2.2 apps + queue         | ✅     | pg-boss queues + dead-letter queue; worker runs a daily maintenance job; `/healthz` reports live queue depth                                        |
| 2.3 backups              | ✅     | `suffa-backup` app: nightly verified pg_dump → RustFS (versioning + object lock, write-only key); restore drill done; production backups are 2.8    |
| 2.4 error tracking       | ✅     | GlitchTip (template, no Redis): api, worker and web report with release tag; browser via `/api/errors` tunnel; uptime monitors                      |
| 2.5 sync endpoints       | ✅     | `/api/v1/sync/:table/push\|pull`; closed (401) until Better Auth (S3), dev tokens outside prod only                                                 |
| 2.6 browser router       | ✅     | `createBrowserRouter`; Caddy and the service worker fall back to index.html; old `/#/…` links are rewritten on load; deep links work offline        |
| 3.1 Better Auth          | ✅     | magic link only, Google Workspace SMTP relay (port 587); rate limits in Postgres; httpOnly session cookie; open-redirect guard                      |
| 3.2 authz                | ✅     | `authz/` policies + `authorize()` middleware; route × role matrix test fails on any route without a policy; first admin route `GET /admin/users`    |
| 3.3 ApiSyncProvider      | ✅     | same-origin cookie sync; `VITE_SYNC_BACKEND=off` for an offline build                                                                               |
| 3.4 account UI           | ✅     | devices (browser, last activity), sign out one or all others, time zone; an ended session fails on its next request                                 |
| 3.5 security review      | ✅     | `docs/security/2026-09-review-auth-sync.md`: shared rate-limit bucket (proxy IP) and token-leaking Better Auth endpoints fixed; rest ticketed       |
| 4.1 Supabase migration   | ✅     | nothing to migrate (only the PO's data, already synced to the API by the devices); Supabase removed from app, CSP and repo                          |
| 4.2 admin area           | ✅     | users (search, role, disable), audit log; admin actions need a TOTP second factor confirmed within 12 h                                             |
| 4.3 classes              | ✅     | create, invite link + QR (14 days, token hashed), join from a signed-out phone, teacher approval; scoped `class:manage`                             |
| 4.4 GDPR                 | ✅     | JSON export of all data; account deletion cascades (checked over every table with `user_id`), sole-teacher classes archived                         |
| 4.5 pilot kick-off       | 📋     | interview guide and records in `docs/pilot/kickoff-interview.md`; the conversation itself is the PO's                                               |
| 5.1 engagement package   | ✅     | `packages/engagement`: XP, units/stages, days in the learner's zone, quests, streak + shields, weekly goal, badges, levels; 100 % branch coverage   |
| 5.2 Today card           | ✅     | "Tagesaufgaben": 3 quests per day (same on every device), bonus, streak, shields, weekly goal; toasts for quests and badges; offline                |
| 5.3 badges + level       | ✅     | "Abzeichen" gallery (10 badges × tiers + stages), XP level on "Heute", mastery ring (mature words) on every unit tile                               |
| 5.4 server recompute     | ✅     | debounced worker job after each push; plausibility checks; `xp_ledger`, `quest_progress`, `achievement_unlocks`, `engagement_state`; app reconciles |
| 5.5 weekly goal          | ✅     | 3/5/7 active days (synced setting); weekly streak; a missed day never breaks a met week                                                             |
| 6.1 class dashboard      | ✅     | per class page: activity, learning days, quests, XP (7 days), streak, mature words, class mastery per unit, leech words; aggregates only            |
| 6.2 class spirit         | ✅     | weekly challenge (reviews/quests/XP/learning days, one shared target), teacher badges, shout-outs; reached challenge → "Rūḥ al-Faṣl" badge          |
| 6.3 web push             | ✅     | `Notifier` + Web Push (VAPID env); reminder time, quiet hours; ≤ 1 reminder/day, skipped when a quest is done; expired devices dropped              |
| 6.4 weekly recap         | ✅     | Sunday from 18:00 local: XP, quests, learning days, words matured, best day, badges; card on "Heute" + one push                                     |
| 7.1 object storage       | ✅     | `ObjectStorage` on S3 (RustFS); presigned GET/PUT/part URLs as same-origin `/media/…` via Caddy; range requests tested (moto in CI)                 |
| 7.2 Google Drive         | ✅     | OAuth `drive.file`, state bound to the teacher, refresh token sealed; Picker in the browser; import job copies into storage, then transcode         |
| 7.3 multipart upload     | ✅     | 32 MB parts via presigned URLs, retries with back-off, resume by picking the same file again (server lists stored parts)                            |
| 7.4 transcode            | ✅     | ffmpeg in the api image: mono AAC for everyone, 720p fast-start MP4 for video; one job at a time, nice'd, progress on the item                      |
| 7.5 player + progress    | ✅     | class recordings list, publish with consent, player counts played time into `media_progress` (source `recording`) → XP and sync                     |
| 8.1 transcription        | ✅     | OpenAI-compatible STT (self-hosted faster-whisper possible), 10-min pieces; per-class AI switch checked again in the worker; cue editor             |
| 8.2 checkpoints          | ✅     | mcq, dictation (compared without tashkīl), vocab_flash; pause within ±0.5 s when played across, never on seeking; right answer = practice XP        |
| 8.3 publish + consent    | ✅     | (Sprint 7) teacher confirms consent; members only see published recordings                                                                          |
| 8.4 offline audio        | ✅     | audio + transcript + checkpoints in Cache Storage; the player falls back to the saved copy without network                                          |
| 8.5 assignments          | ✅     | unit test or recording with due date; done derived from synced exams/listening; teacher sees x/y done; learners see open ones on "Heute"            |
| 9.1–9.2 `packages/llm`   | ✅     | Anthropic, OpenRouter and Hugging Face adapters with one shared contract suite on recorded fixtures                                                 |
| 9.3–9.5 gateway          | ✅     | routing table with 60-s cache, quotas, budget downgrade at 80 %, pause at 100 %, metering; admin tab "KI"                                           |
| 10.1–10.4 al-Muʿallim    | ✅     | SSE tutor with grounded prompt, four authz-checked tools, validators with one repair retry, 👍/👎, "ask about this minute"                          |
| 11.1–11.4 grading, evals | ✅     | grade mode (mistakes → due cards), teacher review → eval export, budget-capped eval harness in CI, AI chapter suggestions                           |
| 12.1–12.3, 12.5 video    | ✅     | YouTube catalog + import, lesson player with checkpoints, tap-to-gloss transcript when permitted, video quest                                       |
| 12.4 outreach            | 📋     | PO: contact Muhammad al-Andalusi and record the answer                                                                                              |
| 13.1–13.3 apps           | ✅     | bearer tokens, app links, FCM beside web push, native bridge, device reminders, lock-screen controls; `mobile/` Capacitor config                    |
| 13.4–13.5 test builds    | 📋     | PO: Apple/Firebase accounts, signing, `cap add` on a Mac, TestFlight/Play testing, store assets                                                     |
| 14.1 store release       | 📋     | PO, after 13.4–13.5                                                                                                                                 |
| 14.2–14.4 celebrate      | ✅     | opt-in weekly league (off for minors), unit certificates at 90 % mastery, live class quiz for 30 phones                                             |

## Next: the week of Sep 28 – Oct 4, 2026

At the pace of the last week (Sprints 3–14, about 240 points, built in three days, each with
tests, review and a green release), **Sprints 15 and 16 can be built in this one week**, with
Sprint 2b as soon as the production server exists. What code alone cannot finish is named in
each sprint: it needs pilot data, a model endpoint, a person's review or the PO.

| Day (approx.) | Work                                                                        | Needs from the PO                                      |
| ------------- | --------------------------------------------------------------------------- | ------------------------------------------------------ |
| Mon – Tue     | S15: own recording scored on the server, sharing with the teacher, G2P      | —                                                      |
| Tue – Wed     | S15: assessor interface, letter feedback, eval harness, FSRS behind a flag  | optional: a Hugging Face endpoint for the ASR assessor |
| Wed – Fri     | S16: content CMS + bundles, English UI and meaning language, WCAG 2.2 audit | someone to review the English glosses before publish   |
| any day       | S2b: production server, backups with WAL-G, go-live on `suffa.siralabs.org` | server ordered, backup location, `production` reviewer |

**Stays open after the week, by design:** choosing between the ASR and the phoneme assessor
(ADR-0022 needs ~300 consented pilot recordings from January), English content going live
(reviewed first), and everything that waits for the stores and devices (13.4, 13.5, 14.1).

## P0 — Foundation

### Sprint 1 (Oct 5 – Oct 18) — _"New home, same app"_

| #   | Story                                                                                                           | Pts | Acceptance                                              |
| --- | --------------------------------------------------------------------------------------------------------------- | --- | ------------------------------------------------------- |
| 1.1 | npm workspaces; `src/` → `apps/web`, SRS → `packages/srs`, types → `packages/shared` (ADR-0006)                 | 5   | All existing tests pass from root; PWA build identical. |
| 1.2 | CI workflow: lint, typecheck, test, build on PR + main                                                          | 3   | PR blocked on failure.                                  |
| 1.3 | `apps/api` skeleton: Hono, pino, zod env (refuse placeholder secrets in prod), `/healthz`                       | 3   | Fails fast with clear message on bad env.               |
| 1.4 | Drizzle + Postgres 17/pgvector: migrations for the 5 sync tables + `users`; migrate-on-start with advisory lock | 3   | Idempotent; Testcontainers integration test.            |
| 1.5 | Dockerfiles: `suffa-web` (Caddy, CSP, `/api` + `/media` proxy), `suffa-api` (with ffmpeg)                       | 3   | Images run locally with `compose.dev.yaml`.             |
| 1.6 | First CapRover deploy of `suffa-web` (static PWA) next to Tabayyun                                              | 3   | `https://suffa.<domain>` serves the app.                |

### Sprint 2 (Oct 19 – Nov 1) — _"Operable"_

| #   | Story                                                                                               | Pts | Acceptance                                                                                      |
| --- | --------------------------------------------------------------------------------------------------- | --- | ----------------------------------------------------------------------------------------------- |
| 2.1 | Release workflow: GHCR images + `caprover/deploy-from-github` for api/web/worker (Tabayyun pattern) | 5   | Push to main deploys **to staging** in < 10 min and is verified there; skipped when vars unset. |
| 2.2 | `suffa-db`, `suffa-api`, `suffa-worker` apps; pg-boss queue + worker role (ADR-0020)                | 3   | `/healthz` shows schema revision + queue depth.                                                 |
| 2.3 | Backups: nightly `pg_dump` → off-box; restore drill                                                 | 3   | Restore documented and tested. (Production backups and drills: 2.8.)                            |
| 2.4 | Error tracking + uptime check                                                                       | 2   | Test error visible with release tag.                                                            |
| 2.5 | Sync endpoints `push`/`pull` (contract = `SyncProvider`)                                            | 5   | Existing sync engine suite passes against the server.                                           |
| 2.6 | `createBrowserRouter` behind Caddy SPA fallback                                                     | 2   | Deep links + offline navigation work.                                                           |

**Gate G0.**

### Sprint 2b — _"Production of its own"_ (ADR-0024, added 2026-09-25)

The Sīra family moves production to a new server in Germany (Arqam ADR-0020). The current host
becomes staging and tools: today's apps as staging, GlitchTip and the uptime checks. Only the owner,
family and friends use Suffa today, so nothing moves: they sign up again on production.

| #   | Story                                                                                                                                                                                                                                                                                                                                                                                                                                            | Pts | Acceptance                                                                                                                                                                                                                                                                        |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2.7 | Production server and promotion (all of it on the new server): **(1)** CapRover with `suffa-web`, `-api`, `-worker`, `-db`, `-backup` and its own `rustfs`. **(2)** Own secrets, OAuth client, VAPID/FCM keys, SMTP and app tokens. **(3)** GitHub environment `production` with the owner as required reviewer. **(4)** GlitchTip over its public HTTPS DSN. **(5)** Firewall 80/443/22, SSH keys only, dashboard 2FA.                          | 5   | **(1)** An approved release deploys the digests staging runs, without a rebuild, and `/healthz` reports them. **(2)** The job refuses to run without a reviewer, when production is partly configured, or with the staging server. **(3)** Production errors arrive in GlitchTip. |
| 2.8 | Production backups: **(1)** WAL-G continuous archiving plus physical base backups (weekly full, daily delta, ≥ 2 fulls). **(2)** The nightly `pg_dump` stays. **(3)** All of it encrypted, to object storage in another Hetzner location, with a write-only key and object lock. **(4)** `suffa-media` versioned off-site. **(5)** Monthly restore drill into a throwaway database on the production server, alternating dump and point in time. | 5   | **(1)** A point-in-time restore to a chosen minute and a dump restore both pass the row-count check, timed and logged in `docs/ops/restore-drills.md`. **(2)** No drill touches staging. **(3)** The encryption keys are in the owner's password manager.                         |
| 2.9 | Go-live and staging clean-up: **(1)** `suffa.siralabs.org` points at production and staging moves to its own domain. **(2)** The owner, family and friends sign up again on production. **(3)** Their staging accounts are deleted.                                                                                                                                                                                                              | 2   | **(1)** No real person's account is left on staging. **(2)** The clean-up is logged. **(3)** Staging holds test accounts only.                                                                                                                                                    |

Before any paid launch: a standby database in a second location, failover rehearsed.

## P1 — Identity, roles & classes

### Sprint 3 (Nov 2 – Nov 15) — _"Who are you?"_

| #   | Story                                                                          | Pts | Acceptance                                            |
| --- | ------------------------------------------------------------------------------ | --- | ----------------------------------------------------- |
| 3.1 | Better Auth: magic link only; SMTP (Gmail in dev); auth rate limits (ADR-0008) | 5   | Sign-in on two devices; tokens never in localStorage. |
| 3.2 | `authz/` policies + route middleware (ADR-0009)                                | 5   | Route × role matrix test green.                       |
| 3.3 | `ApiSyncProvider` + env selection                                              | 5   | Sync suite green; user bound to session.              |
| 3.4 | Account UI: methods, sessions, sign out others; time-zone setting              | 3   | Revoked session fails within 60 s.                    |
| 3.5 | Security review auth + sync                                                    | 2   | Findings fixed or ticketed.                           |

### Sprint 4 (Nov 16 – Nov 29) — _"Classes & admin"_

| #   | Story                                                                              | Pts | Acceptance                                            |
| --- | ---------------------------------------------------------------------------------- | --- | ----------------------------------------------------- |
| 4.1 | Supabase → Postgres migration (preserve UUIDs), cut-over                           | 5   | Checksums match; users see their cards.               |
| 4.2 | Admin panel shell + users (search, paginate, role, disable) + audit log; admin 2FA | 5   | Every change audit-logged.                            |
| 4.3 | Classes: create, invite link + QR, join flow, membership approval                  | 5   | Student joins via QR on a phone.                      |
| 4.4 | GDPR export + account deletion                                                     | 3   | Export has all data; delete cascades.                 |
| 4.5 | Pilot kick-off interview with the teacher (PO)                                     | 2   | Class profile, consent approach, schedule documented. |

**Gate G1.**

## P2 — Engagement (pilot readiness)

### Sprint 5 (Nov 30 – Dec 13) — _"Every day counts"_

| #   | Story                                                                                                                | Pts | Acceptance                                                        |
| --- | -------------------------------------------------------------------------------------------------------------------- | --- | ----------------------------------------------------------------- |
| 5.1 | `packages/engagement`: XP rules, daily quest generator, achievement evaluator, TZ-correct streak, shields (ADR-0016) | 5   | Pure, 100 % branch coverage on rules; same output offline/online. |
| 5.2 | "Today" card on Dashboard: 3 quests, progress, bonus; XP toasts                                                      | 5   | Works fully offline.                                              |
| 5.3 | Badge gallery + level + unit mastery rings                                                                           | 3   | Badges never lost after reinstall (synced).                       |
| 5.4 | Server recompute job + tables (`xp_ledger`, `quest_progress`, `achievement_unlocks`) with plausibility checks        | 5   | Client reconciles to server values; cheating fixtures rejected.   |
| 5.5 | Weekly goal (3/5/7 days) + weekly streak                                                                             | 2   | Missed day doesn't break a met weekly goal.                       |

### Sprint 6 (Dec 14 – Dec 27) — _"Class spirit"_ (holiday-reduced: 16 pts)

| #   | Story                                                                                  | Pts | Acceptance                             |
| --- | -------------------------------------------------------------------------------------- | --- | -------------------------------------- |
| 6.1 | Class dashboard: activity, quests done, mastery per unit, leech words (teacher-scoped) | 5   | Teacher sees only own classes.         |
| 6.2 | Class weekly challenge (templates) + teacher custom badges + shout-outs                | 5   | Challenge progress updates after sync. |
| 6.3 | Web Push (VAPID) + reminder time, quiet hours; `Notifier` abstraction                  | 3   | Max 1 reminder/day; skipped if done.   |
| 6.4 | Weekly recap (in-app + push/email)                                                     | 3   | Generated Sunday in user's TZ.         |

**Gate G2 → Pilot starts Mon 2027-01-04.**

## P3 — Teacher recordings

### Sprint 7 (Dec 28 – Jan 10) — _"Bring the sessions in"_

| #   | Story                                                                                             | Pts | Acceptance                                                           |
| --- | ------------------------------------------------------------------------------------------------- | --- | -------------------------------------------------------------------- |
| 7.1 | `ObjectStorage` (S3 SDK) on shared RustFS; buckets + key; `/media` presigned via Caddy (ADR-0017) | 3   | Range requests work; RustFS not public.                              |
| 7.2 | Google Drive connect (`drive.file`) + Picker; encrypted refresh token; import job (ADR-0018)      | 5   | Teacher picks 3 files → originals in RustFS.                         |
| 7.3 | Direct multipart upload (≥ 2 GB files)                                                            | 3   | Resumes after network drop.                                          |
| 7.4 | Transcode pipeline (audio Opus/AAC + 720p MP4), progress in UI                                    | 5   | 1 h recording processed without disturbing Tabayyun (concurrency 1). |
| 7.5 | `media_items` + hosted-media player + `media_progress` sync                                       | 4   | Progress syncs across devices.                                       |

### Sprint 8 (Jan 11 – Jan 24) — _"Make them interactive"_

| #   | Story                                                                       | Pts | Acceptance                                               |
| --- | --------------------------------------------------------------------------- | --- | -------------------------------------------------------- |
| 8.1 | Transcription (faster-whisper in worker or HF endpoint) + transcript editor | 5   | Teacher can correct cues; per-class AI switch respected. |
| 8.2 | Checkpoint engine + timeline editor (shared with YouTube later)             | 5   | ±0.5 s trigger; mcq/dictation/vocab_flash.               |
| 8.3 | Publish flow with consent confirmation; class-only access                   | 2   | Non-members get 403.                                     |
| 8.4 | Offline audio download                                                      | 3   | Plays in flight mode; checkpoints work.                  |
| 8.5 | Assignments v1 (units, recordings, due dates) → class quests                | 5   | Students see assignment quests on "Today".               |

**Gate G3.**

## P4 — AI teacher

### Sprint 9 (Jan 25 – Feb 7) — _"Gateway"_

| #   | Story                                                                                             | Pts | Acceptance                                                |
| --- | ------------------------------------------------------------------------------------------------- | --- | --------------------------------------------------------- |
| 9.1 | `packages/llm`: interfaces + `AnthropicProvider` (official SDK, streaming, caching, typed errors) | 5   | Fixture tests; cache reads > 0 on 2nd call.               |
| 9.2 | `OpenRouterProvider` + `HuggingFaceProvider`                                                      | 5   | Shared contract suite green.                              |
| 9.3 | `ModelRouter` + `ai_model_routes` + capability checks + fallbacks                                 | 3   | Route change live in ≤ 60 s.                              |
| 9.4 | Metering + quotas in Postgres + budget downgrade                                                  | 5   | Over-quota → friendly 429; spend within ±5 % of provider. |
| 9.5 | Admin AI page v1 (routes, spend)                                                                  | 2   | Model per task editable.                                  |

Status (Sprint 9): all five stories done. `packages/llm` with the three adapters and a shared
contract suite on recorded fixtures (the live cache check runs with a key only); routing table
`ai_model_routes` with 60-s cache; quotas, 80 % downgrade, 100 % pause and metering in
Postgres; admin tab "KI" with budget, quotas, models per task, a test call and 30-day spend.
Keys: `SUFFA_ANTHROPIC_API_KEY`, `SUFFA_OPENROUTER_API_KEY`, `SUFFA_HF_API_KEY`.

### Sprint 10 (Feb 8 – Feb 21) — _"al-Muʿallim speaks"_

| #    | Story                                                                                      | Pts | Acceptance                                 |
| ---- | ------------------------------------------------------------------------------------------ | --- | ------------------------------------------ |
| 10.1 | Tutor API (SSE), curriculum pack + learner snapshot; tutoring language de/en (ADR-0021)    | 5   | First token p50 < 1.5 s.                   |
| 10.2 | Tools: lookup_vocab, get_root_family, get_learner_state, get_media_segment (authz-checked) | 5   | No cross-user access (test).               |
| 10.3 | Tutor UI module; "ask about this minute" in recordings                                     | 5   | RTL + tashkīl level correct; 👍/👎 stored. |
| 10.4 | Validators + repair retry; tutor produce-quests                                            | 5   | Fixture-tested.                            |

Status (Sprint 10): all four stories done. Tutor API with SSE, grounded prompt (curriculum pack

- learner snapshot, de/en), four authz-checked tools, validators with one repair retry, 👍/👎,
  90-day retention; the app's al-Muʿallim page and "ask about this minute" in recordings; the
  tutor quest from 2026-09-26. The first-token latency target is to be measured once a key is
  set in production (the prompt prefix is cached).

### Sprint 11 (Feb 22 – Mar 7) — _"Grading & evals"_

| #    | Story                                                                     | Pts | Acceptance                           |
| ---- | ------------------------------------------------------------------------- | --- | ------------------------------------ |
| 11.1 | Grade mode (writing, transcribed speech), mistakes → SRS                  | 5   | Structured rubric; cards via outbox. |
| 11.2 | Teacher review queue with overrides → eval cases                          | 5   | Overrides exported.                  |
| 11.3 | Eval harness in CI with budget cap                                        | 5   | Regression fails the job.            |
| 11.4 | AI-suggested chapters/vocab/checkpoints for recordings (teacher approves) | 5   | Never auto-published.                |

Status (Sprint 11): all four stories done. Grade mode with a structured rubric for writing and
speech transcripts, mistakes brought up as due cards; teacher review with confirm/override and
an export as eval cases; golden sets with a budget-capped eval harness (`evals` workflow, needs
the `SUFFA_EVAL_ANTHROPIC_API_KEY` secret); AI chapter and checkpoint suggestions for
recordings that the teacher accepts one by one.

**Gate G4.**

## P5 — Interactive YouTube

### Sprint 12 (Mar 8 – Mar 21)

| #    | Story                                                                              | Pts | Acceptance                       |
| ---- | ---------------------------------------------------------------------------------- | --- | -------------------------------- |
| 12.1 | YouTube import job (Data API v3) for Muhammad al-Andalusi playlists; catalog admin | 5   | Videos mapped to units.          |
| 12.2 | YouTube source in the shared player (IFrame API, nocookie)                         | 5   | Checkpoints work on iOS/Android. |
| 12.3 | Transcripts + tap-to-gloss where permitted (`permission_status`)                   | 5   | Hidden when not granted.         |
| 12.4 | Outreach + permission tracking (PO)                                                | 1   | Status recorded.                 |
| 12.5 | Lesson quests from YouTube lessons                                                 | 2   | Count toward daily quests.       |

Status (Sprint 12): all five stories built. Catalog + YouTube import (needs
`SUFFA_YOUTUBE_API_KEY`), admin tab "Videos" with unit mapping and the permission record,
lesson player with checkpoints (IFrame API, inline on phones), transcript with tap-to-gloss
when permission is granted, and the video lesson quest. Open for the PO: contact Muhammad
al-Andalusi and record the answer (12.4); checkpoints on real iOS/Android devices to be
confirmed in the pilot.

## P6 — Mobile apps

### Sprint 13 (Mar 22 – Apr 4) — _"In their pocket"_

| #    | Story                                                                              | Pts | Acceptance                            |
| ---- | ---------------------------------------------------------------------------------- | --- | ------------------------------------- |
| 13.1 | `apps/mobile` Capacitor (iOS/Android), secure token storage, deep links (ADR-0019) | 5   | Magic-link + join links open the app. |
| 13.2 | Local notifications (daily reminder offline) + FCM push                            | 5   | Reminder fires in flight mode.        |
| 13.3 | Offline audio via filesystem, background playback                                  | 3   | Lock-screen controls.                 |
| 13.4 | TestFlight + Play internal testing with the class                                  | 3   | ≥ 10 students on test builds.         |
| 13.5 | Store assets, privacy labels, age rating                                           | 2   | Submitted for review.                 |

Status (Sprint 13): 13.1–13.3 built as far as they can be without devices. Server: bearer
tokens for the app (signed only), CORS for the app origins without cookies, Universal Links /
App Links files, FCM HTTP v1 beside web push. Web: the app shell bridge in
`apps/web/src/native/` (token in Keychain/Keystore, server paths to the API, sign-in and
invitation links, device-planned reminders when the server has no FCM, FCM registration),
lock-screen controls via Media Session. The Capacitor project is configuration in `mobile/`
(outside the npm workspaces). Open for the PO: store and Firebase accounts, signing keys,
`cap add ios/android` on a Mac, device tests (flight-mode reminder, lock screen), 13.4 and
13.5.

### Sprint 14 (Apr 5 – Apr 18) — _"Celebrate"_

| #    | Story                                       | Pts | Acceptance                        |
| ---- | ------------------------------------------- | --- | --------------------------------- |
| 14.1 | Store release (fix review feedback)         | 3   | Live in both stores.              |
| 14.2 | Opt-in weekly leagues (by % of weekly goal) | 5   | Off by default for minors.        |
| 14.3 | Unit certificates (PDF)                     | 3   | Teacher can award/print.          |
| 14.4 | Live class quiz (teacher-led, leech words)  | 5   | Works for 30 concurrent students. |

Status (Sprint 14, in progress): 14.2 built — the teacher switches the weekly league on per
class (off by default; marking a class of minors switches it off and shortens names to first
names); each learner opts in. Ranked by % of the own weekly goal, ties share a place, only the
top three are named with a title, everyone else sees only their own week.
14.3 built — the class tab "Zertifikate" lists learners at ≥ 90 % unit mastery (mature cards);
the server re-checks on award, one certificate per learner and unit, audit-logged and
withdrawable. Learners find them under "Abzeichen"; both sides print an A4 certificate or save
it as PDF through the print dialog (Arabic script and fonts intact). In the privacy export.
14.4 built — "Live-Quiz" on the class page: the teacher's projector view (start, reveal, next,
end) with questions from the class's leech words, topped up from the units reached; learners
answer on their phones (four meanings, 20 s, points for right and quick), every change pushed
through an event stream; only the top five are shown. Missed words become due cards at once.
Tested with 30 learners answering at the same moment. Abandoned quizzes end after 12 h,
results are deleted after 30 days. Open for the PO: 14.1 store release, 14.5 store assets.

**Gate G5.**

## P7 — Next level

### Sprint 15 — _"Hear yourself"_ (plan: Apr 19 – May 2; now: week of Sep 28)

Status: 15.1 ✅ (`packages/phonology`, 100 % branch coverage, every unit and course text converts).
15.2 ✅ and 15.3 ✅: `POST /api/v1/speech/assess` rates the learner's own recording (Mistral EU, in
memory only, 20 per minute); the class teacher switches it per class (default on, off for classes of
minors); without a server recogniser the browser rates live speech. Both show the same letter
feedback (`assessLetters`).
15.4 ✅: after recording, a learner shares it with the teacher of one class (opt-in per
recording, uploads bucket); the class's teachers (not admins) hear it in the "Hörliste" and leave a
comment; withdrawing, leaving the class, revoked parents' consent and account deletion delete the
file (trigger-queued, purged at once or by the worker every 10 minutes); in the export.
15.5 ✅: pronunciation eval next to the AI evals: Spearman ρ, letter F1, false rejections, p95
latency and cost per minute (`evaluate` in `@suffa/phonology`); an own fixture set with a baseline
runs in CI; pilot recordings (January) run through the recogniser with the same command
(`docs/pilot/pronunciation-eval.md`).
15.6 ✅: FSRS-5 behind `schedule()`, chosen per learner in the settings (pilot); stability and
difficulty sync (migration 0037); SM-2 cards convert on their first FSRS review and no due date
moves, so the same cards are due on the day of the switch; switching back loses nothing
(ADR-0001 amendment). Sprint 15 complete.

| #    | Story                                                                                                                                                                                                                                             | Pts | Acceptance                                                                                                                              |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 15.1 | `packages/phonology`: rule-based G2P for vocalised MSA (shadda, sun letters, hamzat al-waṣl, tanwīn, tāʾ marbūṭa, alif maqṣūra, long vowels) with an index back to the letters (ADR-0022)                                                         | 5   | Every Book 1 word and dialogue line converts; tests for each rule; the letter index points at the right letter.                         |
| 15.2 | `PronunciationAssessor` interface: `BrowserAssessor` (today's) and `AsrAssessor` (server STT from 8.1 + tashkīl-tolerant diff); letter feedback good / check / wrong with one tip per sound                                                       | 5   | Selectable per class by the admin; falls back to the browser without a server STT; audio is not stored by default.                      |
| 15.3 | Own recording scored on the server (pilot feedback, Sep 26): the recording just made is assessed, no second speaking for the recogniser                                                                                                           | 3   | One recording gives the replay and the score; works on iPhone (`audio/mp4`).                                                            |
| 15.4 | Share recordings with the teacher: opt-in per recording, class teachers only, withdrawable, deleted with the account; teacher listening list with a short comment. In classes flagged `minors` off until the teacher records the parents' consent | 5   | Non-teachers get 403; withdrawing deletes the file; a learner leaving a class of minors deletes their shared recordings; in the export. |
| 15.5 | Pronunciation eval harness next to the AI evals: teacher ratings 1–5 and wrong letters; Spearman ρ, F1, false rejections, p95 latency, cost                                                                                                       | 3   | Runs on a fixture set now; ready for the consented pilot recordings (January). Choosing the phoneme assessor waits for that data.       |
| 15.6 | FSRS behind `schedule()` with a migration flag; SM-2 history converted; per-learner switch for the pilot                                                                                                                                          | 5   | Same due counts ±10 % on the first day after migration; switching back loses nothing; syncs.                                            |

### Sprint 16 — _"Open up"_ (plan: May 3 – May 16; now: week of Sep 28)

Status: 16.1 ✅: `content_units` (migration 0038) hold each unit's draft, review state and the
last published unit file; at start-up the API inserts every bundled unit that is missing
(`apps/web/src/content/units`, published as is), so the JSON is the seed and never overwrites
edits. Admins (with the second factor) edit drafts in the admin area ("Inhalte"), save against
the revision they loaded, submit and publish; teachers read every unit on "Inhalte prüfen", mark
the one under review as checked or send it back with a note. Publishing writes `status:
geprueft` only for a checked revision. Content IDs are registered in `content_ids` and never move
to another unit. Every step is audit-logged with the IDs it added, changed or removed.
16.2 ✅: every publish freezes all published units into an immutable bundle (migration 0039;
version, sha256, refused by a trigger to change) in the same transaction; the API also creates
one at start-up when the published units differ from the newest bundle.
`GET /api/v1/content/manifest` names the newest version, `GET /api/v1/content/bundles/:version`
serves it byte for byte (public, cached for a year, ETag). The PWA keeps shipping the unit files
as its offline baseline; on start and when coming online it downloads a newer bundle, checks the
checksum and keeps it in localStorage for the next start, where its units replace the built-in
ones. Removed items are tombstoned with their last content, carried from bundle to bundle until
they come back, so SRS cards that point at them still resolve. Units nobody edited in the CMS
follow their seed file, so fixes in the repository keep reaching learners.
16.3 (done): i18next with typed German/English catalogues, the synced setting
`uiLanguage` (migration 0040, also kept on the device for the next start) and a lint rule
against hard-coded text that now covers every module (`docs/i18n.md`). Every screen is in German
and English, including API error messages (`errors` namespace, resolved when the error is
created) and labels from shared helpers. German course content is marked `lang="de"`; the e2e
test `english.spec.ts` visits the learner pages in English, the Medina course included, and
fails on German interface words outside it. Translating meanings is story 16.4.
16.4 (done): the synced setting `meaningLanguage` (migration 0041), English glosses next to
German (`en`), German fallback with a "not yet translated" badge, reviews, exams, reading and
writing in the meaning language, grading rules per locale. In the CMS: English fields, drafts
by the LLM (`content.translate`, Mistral), English marked for the teacher's check, and no
publish of new English without that check (ADR-0021).
16.5 (done): axe checks (WCAG 2.2 AA) of every learner page in both themes, the Medina course
and the teacher's class pages in the e2e run; skip link, focus checks and reflow at 320 px;
contrast fixes (no faded text), focus kept clear of the phone's bottom bar, checkpoints take
the focus. Audit and open points: `docs/accessibility.md`.

| #    | Story                                                                                                                                                                     | Pts | Acceptance                                                                              |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | --------------------------------------------------------------------------------------- |
| 16.1 | Content CMS (ADR-0014): `content_units` in Postgres with draft / review / published, admin editor, the teacher marks a unit as checked                                    | 5   | Existing JSON is the seed; stable IDs; every change audit-logged.                       |
| 16.2 | Content bundles: publishing makes an immutable, checksummed bundle; `/v1/content/manifest`; the PWA ships one and updates in the background; removed items are tombstoned | 5   | Offline first run still works; SRS references stay valid across bundles.                |
| 16.3 | English UI (ADR-0021): `i18next` catalogues per module, a lint rule against new hard-coded strings, UI language setting                                                   | 5   | Every screen in German and English; no untranslated string in the e2e run.              |
| 16.4 | Meaning language: per-language glosses, English drafts by the LLM batch, reviewed in the CMS before publish; grading per locale                                           | 5   | Missing English falls back to German with a badge; nothing unreviewed reaches learners. |
| 16.5 | WCAG 2.2 AA: axe checks in the e2e run plus a keyboard and screen-reader pass; fixes                                                                                      | 3   | No serious axe finding; audit written down in `docs/`.                                  |
| 16.6 | Release `v2.2`                                                                                                                                                            | 1   | Promoted to production (once 2b is live).                                               |

### Sprint 17 — _"Live in class"_ (week of Oct 12)

Live lessons in the class on our own LiveKit server (ADR-0026), replacing Zoom or Jitsi links.

Status: 17.1 (done): teachers plan, start, end and cancel live sessions on a "Live" tab of the
class (migration 0045, audit-logged, one live session per class, a session left live ends an hour
past its length). Learners see a banner while a lesson is live and the next planned one. The API
signs short-lived LiveKit tokens only for active members and only while a session is live: the
teacher publishes camera, microphone and screen and moderates; learners listen, chat (not
stored) and raise a hand until the teacher gives them the floor. The room is Suffa's own UI;
`livekit-client` loads only when someone joins. Without the LiveKit settings the tab says live
lessons are not set up. A browser test runs the whole room against a local LiveKit server
(teacher's picture at the learner, raised hand, floor, chat, ending); runbook §12 sets up
`suffa-live`.

17.3, recording (done, ADR-0029): the teacher records a live lesson on our own server (LiveKit
Egress, runbook §12a). The recording keeps the teacher's picture and the voices of everyone
with the floor, never a learner's camera. Everyone in the room sees "Aufnahme läuft" and is
told before joining. The file becomes an unpublished class recording, transcoded and
transcribed like an upload (migration 0048).

17.3, push reminder (done 2026-11-14, ADR-0026 stage 3): 10 to 15 minutes before a planned
live lesson, the class's teachers and the learners it is for get one push that opens the class
(worker job every five minutes, migration 0052). Decisions:

- On by default for everyone who has a device registered for push, with a switch
  "Live-Unterricht" under "Erinnerungen": registering a device is the consent to push, and a
  reminder nobody has switched on would reach nobody.
- Quiet hours win over the reminder: it is not sent to someone while it is their quiet hours.
- One member's failed delivery does not cost the others theirs; the job fails afterwards so the
  error is reported (found in the independent review of the pull request).
- A session is claimed before sending: a crash may lose a reminder, never send two.
- Apps from before the switch save their settings without it and leave the stored choice.
- The text is German only, like the daily reminder and the recap; server-side languages for
  notifications are a story of their own.

Live room hardening (2026-11-15, ADR-0026 update), taken before 18.4 because it concerns the
site learners use: role, floor and raised hand are attributes only the server writes; learner
tokens no longer carry `canUpdateOwnMetadata`; a hand is raised through the API. Found by two
independent reviews of earlier live-lesson changes on 14 Nov. Decisions:

- Fixed by taking the grant away, not by signing the attributes: the room and the recorder keep
  reading attributes, and LiveKit enforces who may write them.
- An app from before this change cannot raise a hand until it has updated (the old call is
  refused); everything else in the room keeps working. The PWA updates on its next load. A
  native app ships its own copy of the web app, so test builds (13.4) must be built from this
  version or later.
- A learner who joined before the deploy keeps the old token until it runs out or the floor
  replaces their rights: a lesson running during the deploy is covered only from its next one.
- Taking the floor back lowers the hand too, so one raised while the floor was being given
  does not stay up.
- Not run against a LiveKit server here (the test server could not be started in the run's
  environment): the grants are checked on the token, the route against Postgres, the room in
  the web tests. The floor already sets attributes the same way in production.

Room lifetime (2026-11-16, ADR-0026 update; steps 1 and 2 of the list from those reviews): a
join token ends with its session at the latest, and the worker ends sessions left running and
closes the rooms of ended ones every five minutes. Decisions:

- `auto_create` stays on at the LiveKit server: switching it off needs the server's settings
  as YAML, which the runbook avoids on CapRover, and could not be tried here. The sweep closes
  a room brought back by an old token within minutes instead.
- The sweep goes by the rooms that exist on the LiveKit server, not by a time window: LiveKit
  renews the tokens of connected people itself, so a window would be outlasted (found in the
  independent review). Every room named after a session that is not live is closed.
- A lesson running more than an hour past its planned length is now closed for everyone
  within five minutes, as ADR-0026 always said it ends; before, the room went on in a state
  nobody could join or end. A warning to the teacher before that is a story to come.
- The sweep is a maintenance task of the worker: rolling back to a release without it leaves
  its schedule (`close-live-rooms`, queue `maintenance`) to be removed, as for `live-reminders`.
- Not run against a LiveKit server here. Closing a room is the call "end for everyone" already
  makes in production; listing rooms is new.

Full screen (2026-11-17; step 3 of that list): "Aufnahme läuft", the notice line ("Du hast
das Wort", recording started or stopped) and the microphone button are drawn inside the stage
while it is full screen. Decisions:

- They move into the stage instead of being shown twice; the focus goes with the microphone
  button. A screen reader may read the badge again when it moves.
- The stage is one element whatever it shows, and the way back stays while it is full screen:
  before, a teacher leaving or stopping the picture left a full screen with nothing in it and,
  on a touch screen, no way out (found in the independent review).
- An iPhone shows the video by itself and nothing of the page can be drawn over it: there the
  full screen ends when the recording starts or the learner gets the floor. A recording that
  was already running when the learner went full screen is not repeated; they saw the badge
  on the page before.
- The camera button, the hand and the chat stay on the page: none of them can switch a
  microphone on or record without the person seeing it.
- Checked in the web tests only; not looked at on a phone or against a LiveKit server here.
  On the iPhone the video is started again when its full screen ends, which iOS is known to
  pause; whether the picture really goes on there is to be looked at on a device.

The floor and the microphone (2026-11-19; step 4 of that list): giving the floor no longer
switches the learner's microphone on. The button appears, off, and the notice says to switch
it on to speak. Decisions:

- The default named in the list, until the teacher pilot says otherwise: one more tap for the
  learner, and nobody is heard or recorded without their own doing.
- A change in the app only: with the floor the server grants the right to use the microphone
  and switches nothing on (the camera goes by the session's setting, not by the floor). An
  app from before this change still switches the microphone on until it has updated.
- The teacher sees no "microphone is off" mark beside a learner with the floor; whether one
  is needed is for the pilot to show.

Hand limit (2026-11-20; step 5, the last of that list): a person changes their hand at most
20 times a minute; beyond that the API answers 429 and the app asks to wait. Decisions:

- The limit is kept in the API's memory, per person, like the limits on speech and sharing:
  no table and no migration. With several API instances a person gets it on each, which
  still bounds what reaches the room; a restart forgets it.
- 20 a minute: far above what a lesson needs (the app sends one call per tap and waits for
  the answer), far below what a script could send.
- Counted after every other check, so only calls that would reach the room use it up.

| #    | Story                                                                                                                                                                     | Pts | Acceptance                                                                               |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | ---------------------------------------------------------------------------------------- |
| 17.1 | Live sessions: plan, start, join; sound and picture, screen sharing, raised hands with the teacher giving the floor, chat                                                 | 8   | Only active members of the class join, only while live; nothing of the room is stored.   |
| 17.2 | Sisters' and brothers' sessions: each member belongs to the sisters or the brothers; a session is for all, the sisters or the brothers; learners' cameras can be kept off | 5   | The API admits only matching members; the other group does not see the session.          |
| 17.3 | Recording into the class's recordings (transcript, chapters), and a push reminder before a session                                                                        | 5   | Recording only when the teacher turns it on; EU-only processing as for other recordings. |

### Sprint 18 — _"The teacher's class"_ (week of Oct 19)

Teacher feedback from the first weeks: a fresher look the teacher can choose per class, roots
only once learners know some words, more from the live room, and a word list that fits Muslims
in Europe with meanings in their languages (ADR-0027).

Status: 18.1 and 18.2 (done): a "Settings" tab on the class lets the teacher pick one of five
colour schemes (Oase, Meer, Minze, Lavendel, Sand; dark and light each, WCAG AA checked in tests
and by axe) and set when each practice area opens: now, from a unit of the class's course, or
closed until the teacher opens it. Roots open from unit 3 by default, also for learners without
a class. Learners follow the colours of the class they joined last unless they pick their own.
18.3 (done, ADR-0028): while sharing the screen, the teacher's camera stays small in the corner,
and each viewer can hide it. Whoever may use the camera can pick a background: blur, stars,
arches, a mosque at dusk or a mashrabiya. All are our own drawings, cut out in the browser with
MediaPipe served from our own origin.

| #    | Story                                                                                                                        | Pts | Acceptance                                                                      |
| ---- | ---------------------------------------------------------------------------------------------------------------------------- | --- | ------------------------------------------------------------------------------- |
| 18.1 | Colour schemes: the teacher picks one per class; learners follow their class or choose their own                             | 3   | Every scheme passes WCAG AA in both themes; the choice syncs and holds offline. |
| 18.2 | Practice areas per class: open now, from unit N, or closed; roots from unit 3 by default                                     | 3   | Locked areas say when they open; teachers always see everything; audit-logged.  |
| 18.3 | Live room: the teacher's camera next to the shared screen, and backgrounds for the camera (blur, Muslim motifs)              | 5   | Backgrounds are processed in the browser; nothing leaves it.                    |
| 18.4 | Bayna Yadayk word list curated for Muslims in Europe; meanings in Turkish, Italian, Bosnian and Albanian (LLM draft, review) | 8   | Every new meaning is reviewed by a teacher in the CMS before it is published.   |

18.4, step 1 of 5 (2026-11-21, ADR-0031): the API drafts the meanings of a unit's words in
Turkish, Italian, Bosnian or Albanian and takes a reviewer's decision on each one. Nothing of
it reaches learners. Decisions:

- The drafts are kept in a table of their own, not in the unit's draft: publishing copies a
  unit's whole draft into the bundle, and one check approves a whole revision.
- Each meaning is approved, corrected or rejected by itself, and never by the person who
  ordered the draft.
- A meaning belongs to the German it was drafted from: when the German changes it cannot be
  approved and is drafted again.
- No drafts were made by the run itself: that calls the model on the live site and costs
  money. An admin orders them per unit and language once the review page exists.

  18.4, step 2 of 5 (2026-11-22): "Inhalte prüfen" shows, per unit and language, the Arabic, the
  German and the draft side by side. A teacher approves a draft as it is or with their own
  wording, or rejects it; an admin orders the drafts there. Decisions:

- On the unit's page under "Inhalte prüfen", not a page of its own: the reviewer has the
  unit's words and dialogues above it, and teachers already know the way.
- Nothing is loaded until a language is chosen: most visits are for the German check.
- A draft whose German changed counts as missing and cannot be approved; the admin's button
  names how many words it will draft.
- After every decision, also a refused one, the list is loaded again: a refusal means the row
  on screen was out of date.
- Looked at in the web tests only, not in a browser against a server with real drafts.

  18.4, step 3 of 5 (2026-11-23, ADR-0032): approved meanings reach learners with the content
  bundle, as `bedeutungen` on the word, and the app finds them with the German fallback.
  Decisions:

- Joined in when a bundle is frozen, not written into the units: a unit has one check and one
  publish step for everything, and an editor could otherwise publish a meaning past its review.
- A meaning is published only while the published word has the German it was approved for.
- Approving freezes no bundle (one bundle per word otherwise). The next one carries what is
  approved: on a unit's publish, at start, or when an admin presses "Freigegebene Bedeutungen
  veröffentlichen".
- Rejecting a meaning that was approved freezes a bundle at once, also for a removed word
  that old cards still show: a wrong meaning does not wait for an admin.
- Learners cannot choose the languages yet; that comes with the answer rules (step 4).
- The runs ordered and approved nothing; as long as nobody approves a meaning, bundles are
  what they were.

  18.4, step 4 of 5 (2026-11-24, ADR-0033): learners can choose Turkish, Italian, Bosnian or
  Albanian as the language of meanings, and typed answers are graded in it. Decisions:

- A language is offered only once a word on the device has a reviewed meaning in it, so the
  settings look as before until meanings are published; a choice made on another device
  stays visible.
- The settings say that only words are covered so far; everything else shows German with
  the existing badge.
- Grading rules per language are as tolerant as the German ones: letters without their marks,
  `ı`/`i`, `đ`/`dj`/`d`, a leading article. Albanian linking articles are not ignored
  ("e hënë" is Monday, "hënë" the moon). Written without a teacher of these languages: to
  be looked at with the review of the meanings.
- A learner's own words are graded with the German rules when a further language is chosen:
  most were typed in German.
- The interface stays German or English; "like the interface" never picks a further language.

  18.4, step 5 of 6 (2026-11-25, ADR-0034): the API has the LLM suggest words from the life of
  Muslims in Europe for a unit, and takes a reviewer's decision on each one. An accepted word
  goes into the unit's draft; nothing else of it reaches a unit. Decisions:

- "Curated" is read as adding such words to the units they fit, not as removing textbook
  words (see "Waiting on the owner").
- Suggestions wait in a table of their own and are decided one by one, never by whoever
  ordered them; the unit's own check and publish follow as for any edit.
- A word the course has, in any unit, is not suggested, with or without article and case
  ending; words that differ in a vowel or a doubled letter are different words. A rejected
  word is not suggested again.
- A unit with twelve undecided suggestions gets no more, before the model is paid.
- An accepted word gets an id no word ever had, also not one the unit dropped: review cards
  point at ids.
- The existing admin task `content.author-assist` is used, not the small translation model:
  vocalised Arabic and roots need the better one.
- The run ordered no suggestions: that costs money on the live site.

  18.4, step 6 of 6 (2026-11-29): "Inhalte prüfen" shows a unit's suggested words. A teacher
  corrects Arabic, transliteration, German, root and plural and accepts the word, or rejects
  it; an admin orders suggestions. Decisions:

- Each suggestion is a small form of its own, not a table row: five fields do not fit a row
  on a phone, and Enter in a field accepts that word only.
- Only the fields the reviewer changed are sent; the server keeps the rest as suggested.
- After an accept, and after a refusal because the unit changed, the page loads the unit
  again: the word is in the draft above, and the next check uses the new revision.
- The button to order disappears at twelve open suggestions, with the reason in its place;
  the server refuses beyond that anyway.
- A browser test runs the review on desktop and phone with suggestions put into the
  database: no run of the model is paid for a test.
- Field names in a refused correction come from the server as they are (`ar: …`), not
  translated: they name the fields of the word.

  18.4 is built as far as it goes without a teacher: steps 1–6 wait in pull requests #85–#89
  and this one. What remains is the owner's (see "Waiting on the owner"): a teacher's review of
  the meanings and suggested words, and of the grading rules for the four languages.

---

## Shipped outside the plan

- **2026-10-10 — Medina book follows the recording:** playing a lesson's recording opens the
  book at the lesson and turns its pages with the recording, from page turns an admin taps
  along on the lesson page (ADR-0025). Where an admin has marked the lines, the line being
  read is highlighted and tapping a line plays it; lines and pauses are found in the browser
  and corrected by tapping along. Every lesson starts with suggested timings, found by reading
  the lines and recognising the recording locally and matching the two (corrected by admins).
- **2026-09-23 — tolerant answer checking:** translations accept any one of several meanings,
  optional parts, articles, umlaut spellings and small typos; the other meanings are shown after
  answering; German answers are typed left-to-right (was: Arabic input style). Pilot data from
  January also feeds the pronunciation evaluation (ADR-0022).
- **2026-09-23 — iPhone recording and pronunciation rating:** format detection (`audio/mp4`),
  timeouts and concrete German help texts instead of silent failures.
- **2026-09-23 — security updates:** React Router 7, uuid 11.1; `npm audit` clean for
  production dependencies.
- **2026-09-25 — browser tests:** Playwright on desktop and phone for sign-in, classes,
  sync across devices, live quiz, certificates, league and passkeys; release images scanned
  with Trivy.
- **2026-09-25 — sign-in page and code:** a sign-in page comes first ("Ohne Konto weiter"
  stays possible); the mail carries a six-digit code next to the link, for mail apps that open
  links in their own browser.
- **2026-09-25 — review after an empty day:** when no card is due, the review offers wobbly
  words and more new words instead of an empty screen.
- **2026-09-26 — passkeys:** optional sign-in with Face ID, Touch ID or the device PIN
  (ADR-0008 update); link and code stay.
- **2026-09-26 — pilot fixes:** a finished station shows the way on; speaking steps back and
  forth and credits the recorded sentence; the activity heatmap counts all learning on the
  learner's own days.
- **2026-09-26 — releases:** `main` deploys to staging by digest; production is promoted
  after approval, without a rebuild (ADR-0024).
- **2026-10-10 — daily quests per course:** from 2026-10-11 the quests follow the learner's
  course (ADR-0025). Medina learners get no dialogue quests, a word quest instead, "Lektion"
  instead of "Einheit", and their quests open the lesson page; the video quest needs videos
  of the learner's course. Earlier days keep their quests and XP.
- **2026-10-10 — dialogue quests count repeats:** reading or hearing a dialogue again counts
  for "Lies einen Dialog" and "Höre einen Dialog ganz an" (once per dialogue and day, no
  extra XP); before, only the first time ever counted, so the quests got stuck once a unit's
  dialogues were done (ADR-0016).
- **2026-12-01 — security fixes in dependencies (#92):** `npm audit` named packages the
  running API uses. Every fix inside the declared version ranges is taken in a pull request
  of its own, based on `main` so that it can be merged before the stack: hono (middleware
  skipped for some route sets), @hono/node-server, nodemailer, nanoid, postcss. The remaining
  @hono/node-server finding is about `serveStatic`, which the API does not use.
- **2026-12-02 — zod 4 in the API (#93):** zod below 4.6.6 can exhaust memory on oversized
  input. Where zod 4 behaves differently, the API keeps what it did: ids are checked for
  their shape only, a class's unlock rules may name some areas, book sync fields may be
  absent. Left as zod 4 has it: full ISO timestamps, no whole numbers above 2^53-1, and the
  wording of its messages.
- **2026-12-05 — second round of security fixes inside the version ranges:** react-router
  7.18.7 (route manifest could be made to grow without limit), ws 8.23.1, fast-uri 3.1.9,
  js-yaml 4.3.2, and build and lint tools (cross-spawn, brace-expansion, browserslist,
  terser, typescript-eslint, workbox-build). `npm audit` goes from 31 findings to 14. What
  is left needs a major version, one run each: i18next 25 → 26, then vite 5 with vitest 2
  (they move together, with the PWA plugin and the coverage tool).
- **2026-12-06 — i18next 27 and react-i18next 18:** closes the i18next finding (a crafted
  resource could corrupt shared built-in objects); `npm audit` goes from 14 findings to 13.
  - Straight to 27 instead of 26: the fix is in both, 27 is the maintained line, and one
    migration is less work than two.
  - Nothing in the app relied on a changed default: `fallbackLng` is set, the catalogue test
    already forbids empty texts (27 treats them as missing), the catalogues contain no HTML
    entities (`Trans` now always decodes them), and every `t()` call already passed its
    variables (27 checks that in the types). The only code change is dropping
    `showSupportNotice`, an option 26 removed together with the notice.
  - Left for the next run: vite 5 with vitest 2.
- **2026-12-07 — vite 8, vitest 5 and their plugins:** vite 5 → 8, vitest 2 → 5 (with the
  coverage tool), vite-plugin-pwa 0.20 → 2, @vitejs/plugin-react 4 → 6. `npm audit` goes
  from 13 findings to 5, none critical or high.
  - vite 8 bundles with Rolldown, which has no object form of `manualChunks`: the same five
    chunks (react, charts, db, track-processors, sentry) are now `codeSplitting` groups.
    Compared with the old build: same files, same preloads, same precache list plus the
    small Rolldown runtime chunk.
  - The three shared packages now declare vitest themselves. They had found it only because
    npm happened to place it at the repository root.
  - What is left has no fix to take: workbox-build ships an old glob (build time only, newest
    version affected too), and the @hono/node-server finding concerns `serveStatic`, which
    the API does not use; its fix is a major version for another run.
- **2026-12-08 — @hono/node-server 2:** 1.19.19 → 2.1.11; `npm audit` goes from 5 findings
  to 4. Version 2 drops Node 18 and the Vercel adapter, neither used here; the API only
  calls `serve()`, which is unchanged. The 1.x line gets security fixes only, which is the
  reason to move although the open finding (`serveStatic`) never applied to the API.
  - What is left (workbox-build's old glob and minimatch, build time only) has no fixed
    release yet. Dependency work stops here until one appears.
- **2026-12-09 — updates inside the version ranges:** lockfile only. AWS SDK for S3
  3.1187, Sentry 11.24, hono 4.13.24, nodemailer 10.6.5, pg 8.23.1, dexie 4.4.7, the fonts,
  and test and lint tools. No finding closes or opens (`npm audit` stays at 4).
  - Not pg-boss (12.33 → 12.41): the newer version moves its queue schema from 42 to 48 at
    start, and a release that is still running, or one rolled back to, would meet a schema
    it does not know. It needs its own change with a look at how pg-boss handles that.
  - Not better-auth (pinned at 1.7.7): sign-in is shared with ʿArḍa and moves on purpose,
    not with a general update.
- **2026-12-10 — pg-boss 12.41:** the update held back the day before, after checking what
  its queue schema change (42 → 48) means for a release that is still running.
  - The six steps only add: columns, one table, indexes. Nothing an older version reads is
    dropped or renamed.
  - pg-boss accepts a schema newer than its own at start, on purpose, for rolling upgrades
    and rollbacks. Tried on a scratch database with both versions: 12.33 starts on schema
    48, sends and works jobs, and leaves the schema at 48; jobs sent by either version are
    worked by the other.
  - So a rollback of the app needs no rollback of the queue schema, which is the rule
    migrations here follow anyway.
- **2026-12-19 — second round of updates inside the version ranges:** AWS
  SDK for S3 3.1194, Sentry 11.28, hono 4.13.27, @hono/node-server 2.1.13, nodemailer
  10.6.7, react-router 7.18.8, pg-boss 12.43, vite 8.4.4, and type and lint packages. `npm audit` stays
  at 4.
  - pg-boss moves its queue schema once more (48 → 49): one index on the job table, built
    in the background. Nothing an older version reads changes, as on 2026-12-10.
  - vite 8.4.4 needed its floor raised in `apps/web/package.json`: a plain `npm update`
    stops on a peer check of the React plugin that the new version in fact satisfies.
- **2026-12-27 — better-auth 1.7.32 (security):** `better-auth` and `@better-auth/passkey`
  1.7.7 → 1.7.32, still pinned to one exact version. Closes a high finding in better-auth
  up to 1.7.15 (a phone number could be claimed before it was verified).
  - Suffa does not use the phone-number sign-in, so the finding did not apply; the update is
    taken because the pinned version is 25 patch releases behind on the sign-in code.
  - **Auth change, for the ʿArḍa port:** version only. No change to Suffa's auth code, its
    tables or its settings; link, code and passkey sign-in behave as before in the tests.
  - Not in this change: jsdom 25 → 31 (a high finding in its HTML parser, test tooling
    only). The new version names elements differently and has no `Blob.stream`, which fails
    seven web tests; that is the next run's work.

## Waiting on the owner

Kept by the nightly runs (ADR-0030). One line per item: what is needed, what it blocks, and
what the runs assume until then.

- Owner: say whether nightly runs may merge by themselves. There is no separate production:
  a merge to `main` deploys to `https://suffa.siralabs.org`. On 14 Nov 2026 the owner had
  #76–#79 merged in a conversation; a standing permission was not given. Blocks: every merge
  by a nightly run. Until then: runs open pull requests ready for review, keep them green and
  stack the next story on them (merge guard, ADR-0030).
- Owner: production server, its secrets, the `production` reviewer and the backup location
  (2.7–2.9). Blocks: Sprint 2b and the release `v2.2` (16.6). Until then: nothing is promoted.
- Owner: pilot kick-off interview with the teacher (4.5). Blocks: the class profile and the
  consent approach on record. Until then: defaults from `docs/pilot/kickoff-interview.md`.
- Owner: contact Muhammad al-Andalusi and record the answer (12.4). Blocks: transcripts and
  tap-to-gloss on his videos. Until then: they stay hidden (`permission_status`).
- Owner: Apple, Google Play and Firebase accounts, signing keys, `cap add` on a Mac (13.4,
  13.5, 14.1). Blocks: test builds and the store release. Until then: the PWA only.
- Owner: a teacher to review meanings in Turkish, Italian, Bosnian and Albanian, the grading
  rules for these languages, and the curated word list (18.4). Blocks: publishing them. Until
  then: the runs build the languages and the LLM drafts; nothing unreviewed reaches learners.
- Owner: say what "word list curated for Muslims in Europe" should mean (18.4). Blocks:
  nothing built so far. Until then: words from Muslim daily life in Europe are suggested per
  unit for a reviewer to accept; no textbook word is removed (ADR-0034).
- Owner: say what is built next (2026-11-30). Sprints 1–18 are built as far as they go
  without the owner; what is left in them is on this list, and the backlog below has no
  order. Blocks: new stories. Until then: the runs keep the open pull requests green, take
  dependency updates and fix what breaks; they start nothing from the backlog.
- Owner: check the server (2026-12-27). From the nightly run, `suffa.siralabs.org` could not
  be reached on ports 443 and 80; it last answered healthy on 2026-12-21. `main` has not
  changed since, so no deploy caused it; the run cannot tell a server that is down from one
  that refuses the run's network. Blocks: nothing in the repository. Until then: the runs
  go on and report the check each night; they start no deploy by hand.

## Backlog (unscheduled)

Arabic UI (RTL chrome) · Book 2 · SSO via Tabayyun's Keycloak/Zitadel (shared IdP) ·
multi-node Swarm · pgvector RAG over all transcripts · parent accounts for minors.
