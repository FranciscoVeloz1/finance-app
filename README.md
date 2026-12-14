# finance-app

Boilerplate SPA (React 19 + TypeScript + Vite). Sin lógica de negocio.

Único endpoint: `GET /api/v1/health/ping` de [`personal-api`](https://github.com/FranciscoVeloz1/personal-api), que se muestra en la página principal.

## Arranque rápido

Arranca `personal-api` en `:3000`. Luego, en este repo:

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
```

## Deployment (GitHub Pages)

Un push a `main` ejecuta `.github/workflows/deploy.yml` (lint, typecheck, test, build) y despliega `dist/` a Pages. La URL de la API en producción va en el secret `VITE_API_BASE_URL` (sin barra final). En `personal-api`, añade el origen de Pages a `CORS_ORIGINS`.
