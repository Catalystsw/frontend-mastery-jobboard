# Features

Business subdomains. Each one owns its reads (`api/`), its writes (`actions.ts`), its
components and an `index.ts`, the only file the routes in `app/` may import.

| Feature | Owns |
|---|---|
| `jobs` | the listings, a job's page, a company's page, posting and editing a job |
| `applications` | applying, withdrawing, saving a job, and the seeker's own lists |
| `auth` | the login form, logging in and out |

Features never import each other. What two of them share lives below: the session check in
`src/data/session.ts`, the types in `src/domain`.
