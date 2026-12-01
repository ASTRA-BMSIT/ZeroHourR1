# ASTRA: Zero Hour, Round 1 Portal

Status: **frontend built and tried in demo mode, backend not yet connected** (1 December 2026). Event day: **3 December 2026**.

## 1. Goal

A website for Round 1 (Operation: Black Box, the GHATAK drone investigation), styled like the [event site](https://astra-zero-hour.vercel.app/). Team leaders sign in, read the case, upload a report as a `.docx` file, and see a team leaderboard. A local LLM scores the reports, and organisers approve each score before it appears.

## 2. Decisions

| Topic | Choice |
|---|---|
| Login | One per team: leader's email, with their USN as the password (spaces removed, upper-cased) |
| Submission | `.docx` upload, 10 MB limit (Google Docs users download as `.docx`) |
| Resubmission | Allowed until close; the latest counts, older versions are kept |
| Scoring | Local LLM through Ollama on the organiser's laptop |
| Leaderboard | Scores appear only after organiser approval; ties go to the earlier submission |
| Stack | Next.js (App Router, TypeScript), Tailwind, Supabase, Vercel |
| Team data | CSV exported from the registration sheet |
| Case material | Placeholders until the real material is ready |

**Accepted risk:** USNs are guessable, so someone who knows a leader's email could sign in as that team. A random per-team code would prevent this and is a small change.

## 3. Who does what

| | Person A: Frontend | Person B: Backend |
|---|---|---|
| Owns | Everything teams and organisers see | Data, security, accounts, grading |
| Folders | `app/`, `components/`, `lib/mock/`, `public/` | `supabase/`, `scripts/`, `grader/` |
| Accounts | Vercel | Supabase, Ollama |
| Delivers | Deployed website | Working database, imported teams, running grader |

Shared files: `lib/types.ts`, `lib/supabase.ts`, `.env.example` and `package.json`. Person B writes the first two and `.env.example`; tell each other before changing any shared file.

## 4. Shared contract (agree on this first)

Both people build against these names. With them fixed, neither has to wait for the other. Exact column types, function rules and security rules are in [INTEGRATION.md](INTEGRATION.md).

### Tables

| Table | Columns | Who can access |
|---|---|---|
| `teams` | `id`, `user_id`, `team_name`, `leader_name`, `leader_email`, `members[]` | Own team; admins |
| `admins` | `user_id` | A user can check their own row |
| `event_config` | `opens_at`, `closes_at` (single row) | Everyone reads; admins edit |
| `mission_brief` | `brief_md` (single row) | Admins; teams only through `get_mission()` |
| `rubric` | `criteria` (list of `key`, `label`, `max`), `answer_key` (single row) | Admins only |
| `submissions` | `id`, `team_id`, `file_path`, `file_name`, `uploaded_at`, `status` | Own team reads; admins |
| `evaluations` | `submission_id`, `ai_score`, `breakdown`, `feedback`, `flags[]`, `final_score`, `published` | Admins only |

`status` is one of `pending`, `grading`, `graded`, `failed`.

### Functions, view and storage

| Name | Purpose |
|---|---|
| `get_server_time()` | Time used by the countdown |
| `get_mission()` | Returns the brief only while the round is open |
| `submit_report(file_path, file_name)` | Records an upload; rejected outside the round window |
| `regrade(submission_id)` | Admin only; sets status back to `pending` |
| `leaderboard` (view) | Public: `rank`, `team_name`, `score`, `submitted_at` |
| `submissions` (bucket) | Path `{team_id}/{timestamp}.docx`; no overwrite or delete by teams |
| `case-files` (bucket) | Admins upload; teams download while the round is open |

### Environment variables

| Variable | Used by |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Website |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Import script and grader only |
| `OLLAMA_URL`, `OLLAMA_MODEL` | Grader only |

The service-role key stays in `.env.local`. Never commit it or use it in website code.

## 5. Person A: Frontend

### Tasks

- [ ] **A1.** Create the Next.js and Tailwind project, push it to a shared Git repository (created, not yet pushed)
- [x] **A2.** Theme: colours, fonts, clipped-corner buttons, grid overlay, header and footer
- [x] **A3.** Mock data in `lib/mock/` matching the contract
- [x] **A4.** `/` : hero, countdown, Round 1 summary, links to sign-in and leaderboard
- [x] **A5.** `/login` : email and password, USN clean-up, clear error messages, redirect by role
- [x] **A6.** `/mission` : brief, evidence downloads, timer, upload with file checks, submission status
- [x] **A7.** `/leaderboard` : ranked table, auto-refresh, empty state
- [x] **A8.** `/admin` : round times, brief, evidence, rubric, submissions, AI score and feedback, flags, override, regrade, publish one or all
- [ ] **A9.** Replace mock data with Supabase calls (calls written, not yet tested against a real project)
- [x] **A10.** Mobile layout, loading and error states
- [ ] **A11.** Deploy to Vercel (after organiser go-ahead)

### Theme reference

| Use | Colour |
|---|---|
| Background | `#0b0f0d`, `#121a15` |
| Cards | `#19231c`, `#202b23` |
| Amber accent | `#c58a45`, `#e2ad6e` |
| Olive accent | `#78866a` |
| Text | `#e8e6dc`, `#a1a99d`, `#727d72` |
| Lines | `#303b31` |
| Danger | `#b0553f` |

- Fonts: Barlow Condensed (headings), IBM Plex Mono (labels), Inter (body)
- Images from the event site: `astra-logo.webp`, `backdrop-terrain-soft.webp`, `ghatak-drone.webp`

### Done when

Every page works on desktop and mobile with real data, and the production build passes.

## 6. Person B: Backend

### Tasks

- [ ] **B1.** Create the Supabase project, turn public sign-up off, share the URL and anon key with Person A
- [ ] **B2.** Write `lib/types.ts`, `lib/supabase.ts` and `.env.example`
- [ ] **B3.** `supabase/schema.sql` : tables, view, functions and storage buckets
- [ ] **B4.** Row-level security, with the round window enforced by database time
- [ ] **B5.** `supabase/seed.sql` : placeholder brief, rubric, round times; create the organiser account
- [ ] **B6.** `scripts/import-teams.mjs` and `teams.template.csv` (`team_name`, `leader_name`, `leader_email`, `leader_usn`, `members`): dry run first, safe to repeat
- [ ] **B7.** Install Ollama and download the model (default `qwen3:8b`, several GB)
- [ ] **B8.** `grader/` : pick up pending submission, extract text with `mammoth`, score, save unpublished
- [ ] **B9.** Grader safeguards: fixed JSON output, per-criterion limits, total added in code, flags for injected instructions, hidden text, images, empty or over-long reports and failures
- [ ] **B10.** Security tests and grader tests, timing each report
- [ ] **B11.** Import the real teams; load the real brief, evidence and answer key

### Default rubric

| Criterion | Marks |
|---|---|
| Primary fault identified | 40 |
| Evidence | 30 |
| Incident reconstruction | 20 |
| Clarity | 10 |

### Done when

A team cannot read others' files, the answer key or unpublished scores, or upload after close, and the grader scores sample reports without manual help. Grader speed on this laptop (16 GB RAM, Intel Arc graphics) is untested, so measure it early.

## 7. Timeline

| When | Person A | Person B | Together |
|---|---|---|---|
| 1 Dec | A1 to A5 | B1 to B5 | Agree on section 4; A1 comes first |
| 2 Dec, morning | A6 to A8 | B6 to B9 | |
| 2 Dec, afternoon | A9, A10 | B10 | Connect and fix |
| 2 Dec, evening | A11 | B11 | Full rehearsal with three dummy teams |
| 3 Dec | Watch the site, help teams | Run the grader, review scores | Publish results |

If time runs short, build `/login`, `/mission` and `/leaderboard` first. Organisers can manage times, content and scores in the Supabase dashboard until `/admin` is ready.

## 8. Final rehearsal

- [ ] Three dummy teams can sign in, upload, be graded and approved, and appear on the leaderboard
- [ ] Uploads are blocked before opening and after close
- [ ] Teams cannot see each other's data
- [ ] Strong, weak, empty and prompt-injecting reports behave as expected
- [ ] Uploads still work with the grader switched off

## 9. Needed from organisers

- [ ] Team CSV
- [ ] Case brief, evidence files and **answer key** (grading is meaningless without it)
- [ ] Round 1 opening and closing times
- [ ] Go-ahead to deploy
