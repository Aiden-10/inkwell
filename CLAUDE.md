# Inkwell instructions for Claude

Inkwell is a small blogging app built in CS 415. Users register, log in,
publish posts, and read the feed.

## Layout

- `server/` contains the Express 5 API on Node 22 with ES modules, Prisma 7,
  and PostgreSQL. Keep routes, services, and repositories separate. Only
  `src/repositories/` and `src/db/client.js` may use Prisma in application code.
- `client/` contains React 19, Vite, and Tailwind. Use relative `/api/...`
  paths. Vite proxies them to the server in development.
- `e2e/` contains Playwright tests that drive the real server and client.

## Commands

- Server: run `npm test` from `server/` with the test database configured in
  `server/.env.test`. For coverage, run `npm test -- --coverage`. Use the npm
  script so Jest gets the project’s Node flags and test environment.
- Client: run `npx vitest run`, `npx eslint .`, and `npm run build` from
  `client/`.
- End to end: run `npx playwright test --project=chromium` from the repository
  root. Playwright starts the server and client.

## Rules

- Derive authorship from `req.user.id`, which `requireAuth` sets from a
  verified token.
- Use `toPublicUser()` from `server/src/dto/user.dto.js` for user data exposed
  to the client.
- Cover behavior changes with tests that would fail without the change.
- Keep CI jobs, lint rules, rate limits, and test assertions in force.
- Keep secrets and `.env` files out of commits.
- Work on a branch and open a pull request against protected `main`. Follow
  the Conventional Commit types in `docs/process/SCM-POLICY.md` (`feat`,
  `fix`, `test`, `docs`, `refactor`, `chore`, `security`).
