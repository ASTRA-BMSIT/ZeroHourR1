# Connecting the backend

For Person B. The website is built against the names on this page. Match them and **no website code needs to change**.

## 1. Run the website

```
npm install
npm run dev
```

With no settings it runs in **demo mode**: made-up data stored in the browser, plus a pretend grader. Demo accounts are filled in by a button on the sign-in page.

To connect the real backend, create `.env.local` (copy `.env.example`), set these two values and restart:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

The yellow demo banner disappears. A production build without these values shows a "not connected" warning and never falls back to demo data. Set the same two values in Vercel before deploying. Never add the service-role key to Vercel.

## 2. Where the code is

| File | Purpose |
|---|---|
| `lib/types.ts` | Row shapes, named exactly like the database columns |
| `lib/contract.ts` | Bucket names, file size limit, MIME type, default rubric, flag codes |
| `lib/usn.ts` | `normalizeUsn()`: how a USN becomes a password |
| `lib/api/client.ts` | Every operation the pages need |
| `lib/api/supabase-client.ts` | Every database call, in one file. Change this if a name must differ |
| `lib/mock/` | Demo data. Its behaviour is a working example of the rules below |

`lib/types.ts`, `lib/supabase.ts` and `.env.example` are yours under the plan. They were drafted with the website, so edit them as needed and tell the frontend owner.

The `grader/` and `scripts/` folders are excluded from the website's type check. Node 24 can import the `.ts` files above directly, with the extension, for example `import { normalizeUsn } from "../lib/usn.ts"`.

## 3. Tables

`id int primary key default 1 check (id = 1)` on the single-row tables is required: the website saves them with an upsert on `id = 1`.

| Table | Columns |
|---|---|
| `teams` | `id uuid pk`, `user_id uuid unique` (auth user), `team_name text unique`, `leader_name text`, `leader_email text unique`, `members text[] not null default '{}'` |
| `admins` | `user_id uuid pk` |
| `event_config` | `id`, `opens_at timestamptz null`, `closes_at timestamptz null` |
| `mission_brief` | `id`, `brief_md text not null default ''` |
| `rubric` | `id`, `criteria jsonb`, `answer_key text not null default ''` |
| `submissions` | `id uuid pk default gen_random_uuid()`, `team_id uuid not null references teams`, `file_path text unique`, `file_name text`, `uploaded_at timestamptz default now()`, `status text default 'pending'` (`pending`, `grading`, `graded`, `failed`) |
| `evaluations` | `submission_id uuid pk references submissions`, `ai_score numeric null`, `breakdown jsonb null`, `feedback text null`, `flags text[] not null default '{}'`, `final_score numeric null`, `published boolean not null default false` |

The foreign keys are required: the organiser page reads submissions joined to `teams` and `evaluations`.

`team_name` must be unique because a team finds its own leaderboard row by name.

### JSON shapes

`rubric.criteria`:

```json
[{ "key": "fault", "label": "Primary fault identified", "max": 40 }]
```

`evaluations.breakdown`, written by the grader. Include `label` and `max` so old results stay readable after a rubric change:

```json
[{ "key": "fault", "label": "Primary fault identified", "max": 40, "score": 31, "comment": "..." }]
```

`evaluations.flags` codes: `prompt_injection`, `hidden_text`, `contains_images`, `empty`, `over_length`, `grading_failed`.

## 4. Functions and view

| Name and arguments | Returns | Rules |
|---|---|---|
| `get_server_time()` | `timestamptz` | Callable without signing in |
| `get_mission()` | `text` or `null` | The brief, only for a signed-in team or admin while the round is open |
| `submit_report(file_path text, file_name text)` | anything | See below |
| `regrade(submission_id uuid)` | anything | Admin only. Sets `status = 'pending'` and **deletes the evaluation** |

**Round is open** when both times are set and `opens_at <= now() < closes_at`.

**`submit_report`** must:

1. Find the caller's team from `auth.uid()`
2. Reject the call unless the round is open
3. Reject a `file_path` outside that team's folder, or one with no uploaded file
4. Insert the row itself, with `uploaded_at = now()` and `status = 'pending'`

The argument names match column names. In PL/pgSQL, qualify them (`submit_report.file_path`, `regrade.submission_id`) to avoid "ambiguous column" errors.

**`leaderboard` view:** columns `rank`, `team_name`, `score`, `submitted_at`, readable without signing in.

- One row per team: the **most recently uploaded** submission whose evaluation is `published` and has a `final_score`
- `score` is `final_score`; `submitted_at` is that submission's `uploaded_at`
- Rank by `score` descending, then `submitted_at` ascending

The view must read past row-level security (an ordinary owner-run view), so select only those four columns.

## 5. Security rules

Enable row-level security on every table. The website's page guards are only for convenience.

| Table | Signed out | Team | Admin |
|---|---|---|---|
| `teams` | — | Read own row | Read all |
| `admins` | — | Read own row (finds nothing) | Read own row |
| `event_config` | Read | Read | Read, insert, update |
| `mission_brief` | — | — (only `get_mission()`) | Read, insert, update |
| `rubric` | — | — | Read, insert, update |
| `submissions` | — | Read own (inserts only through `submit_report`) | Read all |
| `evaluations` | — | — | Read, insert, update |

Admins need to **insert** evaluations too, to score a report the grader failed on.

| Bucket | Team | Admin |
|---|---|---|
| `submissions` (private, `.docx`, 10 MB) | Upload into `{team_id}/` while open; read own; **no update or delete** | Read all |
| `case-files` (private) | List and read while open | List, read, upload, replace, delete |

Turn **public sign-up off**.

## 6. Accounts

- **Teams:** the import script creates one auth user per leader, email in lower case and confirmed, with `normalizeUsn(usn)` as the password, then the `teams` row with its `user_id`.
- **Organisers:** create the user with a strong password and add its id to `admins`. Organiser passwords are not changed by the sign-in page.

## 7. Grader

1. Claim one `pending` submission atomically by setting `status = 'grading'`
2. Download `file_path` from the `submissions` bucket
3. Upsert the evaluation with `ai_score`, `breakdown`, `feedback`, `flags` and `published = false`; leave `final_score` empty
4. Set `status = 'graded'`, or `failed` with the `grading_failed` flag

## 8. Check after connecting

- [ ] The demo banner is gone and the countdown matches `event_config`
- [ ] A team and an organiser can each sign in and land on the right page
- [ ] Before opening, `get_mission()` returns `null` and the case file list is empty
- [ ] A team upload appears under **Organiser > Submissions**
- [ ] Publishing a score puts the team on the signed-out leaderboard
- [ ] **Regrade** removes the score and the grader picks the report up again
- [ ] Round times, brief, rubric and evidence files save from the organiser page
- [ ] Signed in as a team, direct reads of `rubric` and `evaluations` return nothing
- [ ] An upload after closing time is rejected
