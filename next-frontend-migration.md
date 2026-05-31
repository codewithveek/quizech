# Next Frontend Migration Notes

- The new frontend lives in `src/app` and uses the Next.js App Router.
- The Hono backend stays in `src/` and still owns the `/api` surface.
- Next proxies browser requests for `/api/*` through `next.config.ts` to `HONO_API_ORIGIN`.
- The old Hono JSX pages remain in place for now, but their JSX import source is scoped per file so React TSX can coexist.

## Local development

- Run `npm run dev` to start the Hono API and the Next frontend together.
- Set `HONO_API_ORIGIN=http://localhost:3800` for the Next app when the Hono server runs on the default port.
- For Better Auth to behave correctly with the proxied frontend, set `APP_URL=http://localhost:3000` and `BETTER_AUTH_URL=http://localhost:3000/api/auth` in local development.

## Build split

- `npm run web:build` builds the Next frontend.
- `npm run api:build` builds the Hono API bundle.
- `npm run build` runs both in sequence.
