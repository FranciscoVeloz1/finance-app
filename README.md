# finance-app

## Status

- **Stage:** production ready
- **Audited:** 2026-08-23

SPA de finanzas personales (React 19 + TypeScript + Vite). En local habla con
el companion [`personal-api`](https://github.com/FranciscoVeloz1/personal-api)
(`/api/v1/finance` y `/api/v1/auth`). Ese API es un repo aparte (privado).

## Arranque rápido

Arranca `personal-api` en `:3000` (PostgreSQL, migraciones y seed de usuarios
de prueba). Luego, en este repo:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

`VITE_API_BASE_URL` es el origen de la API (`http://localhost:3000`), sin path.

## Scripts

```powershell
npm run dev
npm run build
npm run typecheck
npm run lint
npm test
npx playwright test e2e/finance-happy-path.spec.ts
```

Playwright asume API en `:3000`, SPA en `:5173` y el ledger tracer ya sembrado.
No imprime passwords ni tokens.

## Deployment (GitHub Pages)

A push to `main` runs `.github/workflows/deploy.yml` (lint, typecheck, test,
build) and deploys `dist/` to Pages at
`https://franciscoveloz1.github.io/finance-app/`.

Local `npm run dev` stays at `/`. The Pages `base` (`/finance-app/`) is set
only in CI via `VITE_BASE_PATH`. Production API origin is the
`VITE_API_BASE_URL` repository secret (no trailing slash).

```bash
gh secret set VITE_API_BASE_URL --body "https://YOUR-API.up.railway.app"
```

On `personal-api`, include `https://franciscoveloz1.github.io` in `CORS_ORIGINS`.

## Auth

La SPA guarda solo el refresh token en `sessionStorage` (`finance:refresh:v1`).
El access token vive en memoria. Tras login siempre consulta `GET /api/v1/auth/me`.
Un 401 reintenta refresh una vez; si falla, redirige a `/login`.
