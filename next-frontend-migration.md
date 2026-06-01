# Next Migration Notes

- Frontend and API now both run inside Next.js App Router.
- API endpoints live under `src/app/api/**`.
- Better Auth is served by `src/app/api/auth/[...all]/route.ts`.
- Session and leaderboard APIs are served by Next route handlers and reuse the same service/repository layer.

## Local development

- Run `npm run dev`.
- Use `APP_URL=http://localhost:3000`.
- Use `BETTER_AUTH_URL=http://localhost:3000/api/auth` for Better Auth callbacks.

## Build and start

- `npm run build` builds the full Next.js app.
- `npm run start` starts the production Next.js server.
