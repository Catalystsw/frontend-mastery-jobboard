# Stage module-7/next-rendering — the job board on Next.js

**Module 7 · Rendering and Next.js — the port**

The same job board, the same domain types, the same fixtures: moved from a Vite single-page
app to the Next.js App Router. On `start` it already runs. It is written the way a first port
usually is: every page fetches at the top, nothing is cached on purpose, and the session is
read at the top of the dashboard layout.

This stage is a refactor. The pages look the same when you are done. What changes is **when
each page is rendered, and what makes it fresh again.**

## The app

```
app/
├── layout.tsx                  the frame, and the title template
├── (public)/
│   ├── page.tsx                /                   featured jobs
│   ├── jobs/page.tsx           /jobs               the filters live in the query string
│   ├── jobs/[id]/page.tsx      /jobs/7             one job
│   └── companies/[slug]/       /companies/rasmi    one company and its open roles
├── (auth)/login/page.tsx       /login
└── (dashboard)/
    ├── layout.tsx              reads the session
    └── dashboard/              /dashboard          a seeker's view or a company's view
src/
├── domain/                     Job, Employer, Application, User: types only
├── data/                       fixtures, the in-memory database, the session
└── features/                   jobs · applications · auth: reads, actions, components
```

The database is an array in memory with a delay on every query. It forgets everything when
the server restarts.

Two demo accounts, both with the password `rasmi123`:

| Email | Role | Sees |
|---|---|---|
| `seeker@rasmi.test` | job seeker | applications and saved jobs |
| `company@rasmi.test` | the company Rasmi | post a job, rename a job, edit the profile |

## The spec: the route map

This table is the target. `pnpm build` prints a table of its own; when the two agree, you are done.

| Route | Strategy | Fresh after a change via |
|---|---|---|
| `/` | ○ static, `cacheLife('hours')` | the timer |
| `/jobs` | ◐ shell, results streamed | tag `jobs`; `postJob` calls `updateTag` |
| `/jobs/[id]` | ○ the featured ones, built with the site · ◐ the rest | `editJob` calls `updateTag` for that job's tag |
| `/companies/[slug]` | ○ `rasmi`, built with the site · ◐ the rest | the company-profile action |
| `/login` | ○ static | — |
| `/dashboard` | ◐ shell, the user's parts streamed, noindex | `apply`, `withdraw`, `saveJob` |
| `/api/jobs` | route handler, prerendered | the same tag as `/jobs` |

## What you do

| # | Step | Where |
|---|---|---|
| 1 | Turn on `cacheComponents`. Run `pnpm build`. Read the error: it is the lesson. | `next.config.ts` |
| 2 | Cache the featured jobs for hours | `app/(public)/page.tsx` |
| 3 | Cache the job list under the tag `jobs`, and read the query string inside `<Suspense>` | `jobs-api.ts`, `jobs/page.tsx` |
| 4 | Build the featured jobs' pages with the site; give each job a tag, metadata and JSON-LD | `jobs-api.ts`, `jobs/[id]/page.tsx` |
| 5 | The same for a company's page | `jobs-api.ts`, `companies/[slug]/page.tsx` |
| 6 | Move the session read into a component inside `<Suspense>`; mark the dashboard noindex | `(dashboard)/layout.tsx`, `dashboard/page.tsx`, `applications-api.ts` |
| 7 | Add the door: no session cookie, no dashboard | `proxy.ts` (new) |
| 8 | Make every action say which tags are out of date | `features/*/actions.ts` |
| 9 | Add the JSON endpoint, `robots.txt` and `sitemap.xml` | `app/api/jobs/route.ts`, `app/robots.ts`, `app/sitemap.ts` (new) |

Run `pnpm build` after every step and read what changed in the output.

## Working through it

```bash
git checkout module-7/next-rendering/start
pnpm install
pnpm dev               # the job board, ported the obvious way
pnpm build             # read the route table before you change anything
pnpm test:watch        # one red test: the action that never tells the cache
```

The tests describe the parts with rules: the query string is parsed like user input, a posted
job is validated before it is saved, and `postJob` refuses anyone who is not a company. They
pass before your change and after it. One is red: `postJob` saves the job and never tells the
cache, so a cached list would keep showing the old one.

## Acceptance

- `pnpm build` prints the route map above: the same symbol on every route
- `pnpm test`, `pnpm typecheck` and `pnpm lint` are clean
- On `pnpm build && pnpm start`:
  1. View source on a job's page shows its title, its salary and a `JobPosting` JSON-LD script
  2. Refreshing the dashboard never shows the logged-out state
  3. With no cookie, a plain GET of `/dashboard` is answered with a redirect to `/login`
  4. A job posted from the company dashboard shows on `/jobs` with no rebuild
- The only `'use client'` components on a job's page are the apply button and the save toggle

## Deliverable

The port on a branch off `module-7/next-rendering/start`, in a PR with two build tables: the
one `start` prints and the one your branch prints.
