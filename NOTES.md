# `module-4/domain-types` — the trade-offs

You are reading this on the `solution` branch. It is the conversation that comes *after*
green tests and a clean typecheck: why the domain is shaped this way, what it costs, and
where an interviewer pushes.

The module's thesis is in its title slide: types that make the wrong state impossible, and
knowing the point where more types stop paying for themselves. Both halves get asked.

---

## The schemas: one definition, two jobs

**The trade-off: a runtime dependency against a type you can trust.** A hand-written
`interface Job` costs nothing at runtime and checks nothing at runtime. A schema costs a
library and a few microseconds per payload, and in exchange the type is no longer a promise:
it is what the check proved.

**Decisions in this implementation**

- **The schema and its type live in the same file, the type derived with `z.infer`.** Never a
  hand-written type beside a schema. Two definitions drift, and the drift is silent: the schema
  stops checking a field the type still promises, and nothing goes red.
- **`Schema` suffix on the value, plain name on the type**: `JobSchema` and `Job`. TypeScript
  would let both be called `Job` (values and types live in separate namespaces), and it reads
  badly in a diff.
- **`salary` is `.nullable()`, not `.optional()`.** The key is always there and sometimes
  empty. With `exactOptionalPropertyTypes` on, `optional` would be a genuinely different type,
  and the compiler points at the two components that read `job.salary` the moment you try it.
- **The schema is stricter than the type**, on purpose. `postedAt` is a `string` to the
  compiler and an ISO date-time to the schema; `applicantCount` is a `number` and a whole one;
  a salary's `min` is not above its `max`. The type says what code may assume; the schema says
  what the edge accepts. A refinement the type cannot express still belongs at the edge.
- **Unknown keys are stripped**, zod's default for `z.object`. A new field the backend ships
  tomorrow does not break today's client, and nothing unchecked rides along into the app.
- **The application states share fields through `.extend()`**, not by repeating `jobId` and
  `submittedAt` five times.

**What an interviewer pushes on**

> "Why not keep the interface and write the schema next to it?"

Because then there are two sources of truth and no test that they agree. The one-line answer:
"one definition does two jobs." `z.infer` makes the type a function of the schema, so they
cannot disagree.

> "`postedAt` should be a `Date`. Why is it a string?"

A `Date` does not survive JSON, so on the wire it is a string either way. You can transform at
the edge (`z.iso.datetime().transform((s) => new Date(s))`), and then the schema's *input* and
*output* types differ: `z.input<typeof JobSchema>` is the wire shape, `z.infer` the app shape.
This version keeps the ISO string and formats at render, which keeps the fixtures, the fake
server and the parsed data the same shape. Either is defensible; say which and why.

> "Is zod the only way?"

No. Valibot and ArkType make the same move with different trade-offs (valibot is built to
tree-shake; zod 4 has `zod/mini` for the same reason). You can also generate the types and the
validators from an OpenAPI spec, or hand-write type guards. The pattern is the answer: check
`unknown` once at the edge, derive the type from the check.

---

## The boundary: parse at the edge

**The trade-off: one loud failure at the edge against quiet failures everywhere behind it.**
`res.json()` is typed `any`. Annotating the function `Promise<Job[]>` makes the compiler
*trust* you; it checks nothing. A bad payload then travels as far as the first component that
reads the wrong field, and the stack trace points there, three files from the cause.

**Decisions in this implementation**

- **The parse is in the api module, `fetchJobs`**, not in the hook and not in a component. One
  check, and everything behind it gets trusted data.
- **The wire is typed `unknown`, never `any`.** `const body: unknown = await searchJobs(...)`
  means returning `body` without the parse does not compile. With `any`, it would.
- **`safeParse` and our own error, not `parse` and `ZodError`.** The rest of the app catches a
  `BoundaryError` and never imports zod. The error names its source (`jobs response`) and every
  field at fault, written the way you would reach it in code: `[3].workMode`, `salary.max`.
- **Every issue, not the first.** A payload with two bad fields is fixed in one round trip.
- **`parseAtBoundary` is generic over the schema's type**, so the return type is whatever the
  schema describes and nothing in it is a cast.
- **One bad job fails the whole list.** That is the strict choice. See below.

**What an interviewer pushes on**

> "Why not validate in the component that uses the data?"

Then every component re-validates, or trusts by accident, and the failure surfaces wherever
the data happens to be read first. At the edge it is checked once, and the error says where the
data came from.

> "One job in a list of fifty has a bad field. Do you really show the user nothing?"

This is the real question, and strictness is a choice. The alternative: `safeParse` each item,
keep the good ones, report the bad ones to your error tracker with their paths. The user sees
forty-nine jobs; the backend team gets a contract violation with a field name. For a feed,
that is usually right. For a payment, never.

> "What does the user see when it fails?"

Today, a board that stays on loading: the search hook's `catch` was written for aborts and
swallows everything. That is the marked rough edge in `use-job-search.ts`, and module 6 fixes
it: the failure becomes the `error` state of a `RequestState`, and the path goes to logging.

> "Where else is a boundary?"

Anywhere data arrives that the compiler did not produce: `JSON.parse`, `localStorage`, URL
search params (module 6 parses the filters with `JobFiltersSchema`), `postMessage`, environment
variables, form input, an untyped SDK.

> "Isn't validating every response slow?"

It is linear in the payload, which you just paid a network round trip for. Measure before you
argue. The one place you should not skip it is the place it exists for.

---

## Discriminated unions and `assertNever`

**The trade-off: more types to write against states that cannot exist.** One object with
every field optional is shorter. It can also hold an interview with no date, an offer with no
salary and a draft with a rejection reason, and every reader has to check.

**Decisions in this implementation**

- **One exact shape per status**, told apart by `status`. In the `interview` case,
  `application.interviewAt` exists; anywhere else, reading it does not compile.
- **`z.discriminatedUnion`, not `z.union`.** zod reads the tag first and checks only that
  state's fields, so a bad interview fails with `interviewAt` missing, not "matched none of
  five shapes". The test for it checks the path is exactly `['interviewAt']`.
- **`describeApplication` ends in `assertNever`.** With every case handled, what reaches the
  default is `never`. Add a status to the schema and the build fails at that exact line, and in
  the test file's `SAMPLES`, whose mapped type demands one example per status.
- **`assertNever` throws at runtime**, with the value in the message. It only runs when data
  that never went through a schema reaches the switch, and that should be loud.

**What an interviewer pushes on**

> "Add a `withdrawn` status. What breaks?"

The compiler lists it: the `assertNever` call in `describeApplication` (`'{ status:
"withdrawn"; … }' is not assignable to parameter of type 'never'`), and every other exhaustive
switch in the codebase. That list is the work, and nobody had to grep for it.

> "Why throw? Couldn't it return a fallback?"

In a render path a fallback plus an error report is often kinder. Both are defensible. What is
not defensible is a `default:` that silently returns something plausible, because then the new
status ships with the wrong label and no one finds out.

> "Is there a way without a helper?"

`default: { const unreachable: never = application; … }` or `application satisfies never` do
the same compile-time job. `assertNever` is the version that also covers runtime and reads the
same in every file.

---

## `RequestState` and `matchRequest`

**The trade-off: four explicit states against three convenient booleans.** `isLoading`,
`error` and `data` describe eight combinations for four real states, so half of what the
boolean version can hold is a bug: loading *and* errored, data *and* an error from last time.

**Decisions in this implementation**

- **`error: Error`, not `unknown`.** Whoever catches normalises it once, so every handler gets
  something with a `message`.
- **`RequestHandlers` is a mapped type over the statuses**, with `Extract` picking each state.
  A missing handler is a compile error, and the `success` handler is the only one handed `data`.
- **`matchRequest` is a `switch`, not `handlers[state.status](state)`.** The one-liner looks
  tidier, but TypeScript cannot prove that handler and state belong together (the "correlated
  union" problem) and wants a cast. The switch is checked case by case, and ends in `assertNever`.

**What an interviewer pushes on**

> "The user refreshes. Do the old results vanish while the new ones load?"

With this union, yes: `loading` has no data. Real apps keep the stale data on screen while
refetching, which is a second dimension, not a fifth status. TanStack Query models exactly
that: `status` for whether there is data, `fetchStatus` for whether a request is in flight.
Knowing where your own union stops is the reason to reach for the library in module 6.

> "Why not make the error type generic too?"

You could: `RequestState<T, E = Error>`. Nothing in the app needs a second error type yet, and
a type parameter nobody sets is noise.

---

## Where more types stop paying for themselves

The module ends on this, and so should an interview answer.

- **Ids are plain strings.** A branded `JobId` would catch passing an employer's id where a
  job's is expected. Every fixture, test and API call would have to construct one. On a codebase
  where that mix-up has actually happened, brand them; here it has not.
- **`postedAt` is not a template-literal type.** The schema checks the format at the edge;
  a type-level ISO date would cost far more to write than the bug it prevents.
- **The filters are not parsed on every change.** Our own UI produces them, and the compiler
  already checks that. They get parsed when they come from somewhere the compiler did not see:
  the URL, in module 6.

The rule underneath: check at runtime where data crosses a boundary, type precisely where a
wrong value is likely and expensive, and trust the compiler everywhere else.

---

## The thing this stage is really teaching

The type checker knows exactly what you told it, and `res.json()` tells it nothing. Everything
in this stage is one idea applied four ways: make the compiler *derive* what it knows, from a
check that actually ran, instead of from a promise you typed by hand.
