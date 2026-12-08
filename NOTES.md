# `module-7/next-rendering` — the trade-offs

You are reading this on the `solution` branch. It is the conversation that comes after the
port: why each route renders when it does, and where an interviewer pushes.

## One rule explains the build table

With `cacheComponents: true`, everything a page awaits is one of three things:

| The page awaits | What Next.js does with it |
|---|---|
| a function marked `'use cache'` | runs it at build time and keeps the result in the static HTML |
| request data (`cookies()`, `searchParams`) or an uncached read, **inside** `<Suspense>` | prerenders the fallback and streams the rest per request |
| the same, **outside** `<Suspense>` | fails the build |

So every route's symbol is a consequence, not a setting:

| Route | Why it gets its symbol |
|---|---|
| `/` ○ | its one read is cached for hours |
| `/jobs` ◐ | the query string exists only at request time, so the results sit behind `<Suspense>` |
| `/jobs/1` ○, `/jobs/[id]` ◐ | `generateStaticParams` names three ids; the others are rendered on their first visit, then kept |
| `/dashboard` ◐ | the cookie exists only at request time |

The fake database waits 300 ms on every query. That delay is why Next.js treats it as real
I/O: a read that returns in the same tick would be prerendered without a word.

## Where each tag is written and where it is cleared

| Tag | Written by | Cleared by |
|---|---|---|
| `jobs` | `getJobs`, `getJobsByEmployer` | `postJob`, `editJob` |
| `job-<id>` | `getJob` | `editJob`, `apply`, `withdraw` (the applicant count) |
| `company-<slug>` | `getCompany` | `updateCompanyProfile` |
| `user-<id>` | the seeker's two lists | `apply`, `withdraw`, `saveJob` |

The home page has no tag on purpose. Featured jobs may be an hour old; that is a product
decision, and it costs nothing to serve.

## What an interviewer pushes on

> "Why `updateTag` and not `revalidateTag`?"

`updateTag` works only in a server action, and the next read waits for fresh data: the company
that posted a job sees it at once. `revalidateTag('jobs', 'max')` serves the old list once
more while it refreshes in the background. That is right for a webhook, wrong for the person
who just pressed the button.

> "The proxy already checks the cookie. Why does every action check the session again?"

The proxy only looks for a cookie named `rasmi_session`; it does not know whether it is real.
And a server action is a POST endpoint anyone can call with any fields, whether or not they
ever saw the page. The check that counts is the one next to the write.

> "Is a cookie that holds the user's id safe?"

No. It is the smallest thing that shows the pattern. `httpOnly` keeps scripts from reading it,
but anyone can type `u2` into their own cookie jar. A real app stores a signed or encrypted
session (iron-session, or a session id that points to a row in a database). `verifySession()`
is the one function that would change.

> "The job page is static. How does the apply button know I already applied?"

It does not, until you press it: the action answers "You have already applied". Showing it up
front means reading the cookie, and the page would stop being static for everyone. The
dashboard is where your own state lives. If the product needs it on the job page, the button
alone can go behind `<Suspense>` and read the session; the rest of the page stays static.

> "What happens on `/jobs/999`?"

The first request is answered `200` with the not-found page inside it: the response had
started before the job turned out to be missing. Next.js keeps that result, so the next
request is a real `404`. Both carry `noindex`.

> "Why do the filters need no client component?"

A GET form already does the job: submitting it writes the query string, and the server reads
it back. `next/form` adds client-side navigation on top. State that fits in the URL is the
cheapest state there is.

## What is left rough, on purpose

- The data lives in memory, in one process. Two server instances would disagree. Module 9
  gives it a real database.
- `editJob` and `withdraw` throw on bad input instead of answering with a message. The forms
  that call them cannot send bad input unless someone edits the request by hand.
