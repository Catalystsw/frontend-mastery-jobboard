# Stage module-4/domain-types — the typed domain

**Module 4 · TypeScript for Frontend Engineers — the Build checkpoint**

On `main`, the job board's domain is hand-written types. They describe the data, and nothing
checks that the data matches them: `fetchJobs` promises a `Promise<Job[]>`, and nobody
verified it. In this stage each shape becomes a zod schema with its type derived from it,
data is checked once at the line where it enters the app, and the states a request or an
application can be in become unions the compiler checks for you.

The deliverable the module closes on: **the job board's `src/domain` types derived from zod
schemas — written once, checked at the boundary.**

## What you implement

| File | What you write | The follow-up question you should expect |
|---|---|---|
| `src/domain/boundary.ts` | `formatPath(path)` · `parseAtBoundary(schema, input, source)` | "Why parse at the edge and not in the component?" · "What does the user see when it fails?" |
| `src/domain/job.ts` | `EmploymentTypeSchema`, `WorkModeSchema`, `SeniorityLevelSchema`, `SalaryRangeSchema`, `JobSchema`, `JobFiltersSchema`, each type via `z.infer` · `parseJobs(input)` | "Why not keep the interface and write the schema next to it?" · "`nullable` or `optional`?" |
| `src/domain/employer.ts` | `EmployerSchema`, `Employer` via `z.infer` | "What does the schema check that the type cannot?" |
| `src/domain/assert-never.ts` | the body of `assertNever(value: never): never` | "When does this line ever run?" |
| `src/domain/application.ts` | `ApplicationSchema` as a `z.discriminatedUnion` · `describeApplication(application)` with an exhaustive switch | "Add a `withdrawn` status. What breaks, and where?" |
| `src/domain/request-state.ts` | `RequestState<T>` in place of the boolean version · `RequestHandlers<T, R>` · `matchRequest(state, handlers)` | "Why not `isLoading`, `error` and `data`?" · "Where is the stale-while-refetching state?" |

The four lessons map onto the files: types as shapes and sets (every schema), unions and
`never` (`application.ts`, `assert-never.ts`, `request-state.ts`), types built from types
(`RequestHandlers` is a mapped type, `parseAtBoundary` a generic), and the boundary
(`boundary.ts`, `parseJobs`).

## Where it goes in the product

- `parseJobs` → `features/jobs/api/jobs-api.ts` already calls it, so every jobs response the
  board shows has been through your schema. Module 6 turns `fetchJobs` into a real `fetch`;
  the parse line stays where it is.
- `JobFiltersSchema` → module 6 parses the URL's search params with it when the filters move
  into the URL.
- `RequestState` and `matchRequest` → the shape the search hook's `isLoading` flag grows into.
  TanStack Query, in module 6, hands back the same union under `status`.
- `ApplicationSchema` and `describeApplication` → the applications dashboard in module 7.
- `assertNever` → the last line of every switch over a union, from here on.

## Working through it

```bash
git checkout module-4/domain-types/start
pnpm install
pnpm test:watch        # red, 34 failing
```

All 34 are yours, in `src/domain`: 14 in `job.test.ts`, 8 in `application.test.ts`, 7 in
`boundary.test.ts` and 5 in `request-state.test.ts`. No other test imports the domain's
schemas, so the other 90 stay green the whole way. The running app does depend on you:
`fetchJobs` hands every response to your `parseJobs`, so on `start` the board in `pnpm dev`
never finishes loading (the search hook swallows the error, a rough edge module 6 fixes). It
loads the moment `parseJobs` works.

Every schema starts as `z.never()`, which accepts nothing, so every parse fails: the schema
version of `throw new Error('Not implemented')`. The hand-written types stay beside the stubs
so the app keeps compiling while you work. The last step for each shape is deleting its
hand-written type and deriving it with `z.infer`. `RequestState` starts as the three-boolean
version the lesson takes apart.

Half the contract is types, and Vitest does not check types. Run the compiler next to the tests:

```bash
pnpm typecheck --watch  # 22 errors on start, all in the four domain test files
```

Those 22 are the `expectTypeOf` assertions and one `@ts-expect-error`: `Job` must be exactly
`z.infer<typeof JobSchema>`, `RequestState<T>` must be the four-state union, reading `data` on a
loading request must not compile. Green tests with red types is not done.

A good order:

1. `boundary.ts` → `formatPath`, then `parseAtBoundary`. Its tests bring their own schema, so it
   works before any of yours exist, and `parseJobs` needs it.
2. `job.ts` → the three unions, `SalaryRangeSchema`, `JobSchema`, `JobFiltersSchema`, then
   `parseJobs`. Delete each hand-written type as its schema lands; the components keep compiling.
3. `employer.ts` → the same move, smaller.
4. `assert-never.ts` → one line. The signature is the lesson, and it is already written.
5. `application.ts` → `ApplicationSchema`, then `describeApplication`.
6. `request-state.ts` → `RequestState`, `RequestHandlers`, `matchRequest`.

Stuck on one file? Pull only its hints:

```bash
git checkout module-4/domain-types/guided -- src/domain/application.ts
```

Done? Compare, don't just check:

```bash
git diff module-4/domain-types/solution -- src/domain/
```

## Acceptance

- `pnpm test` — all green: 34 in `src/domain`, and the 90 already there still green
- `pnpm typecheck` — clean. The type-level tests live here, not in `pnpm test`
- No type written twice: `Job`, `SalaryRange`, `WorkMode`, `EmploymentType`, `SeniorityLevel`,
  `JobFilters`, `Employer` and `Application` are each a `z.infer`, with no interface beside them
- No `any`, no `as` casts, no `@ts-expect-error` in `src/domain` (the one in
  `request-state.test.ts` is the test proving the compiler refuses)
- `pnpm dev` — the board loads, through `parseJobs`
