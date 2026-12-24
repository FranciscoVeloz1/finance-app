# finance-app

SPA mobile-first para llevar el presupuesto por periodos (React 19 + TypeScript + Vite). Consume el módulo `finance` de [`personal-api`](https://github.com/FranciscoVeloz1/personal-api) en `/api/v1/finance`. Inicias sesión con una cuenta que ya existe en `personal-api`; esta app no registra usuarios.

## Qué hace

- **Periodos**: crea un periodo con nombre, fechas y presupuesto. Al terminar se archiva solo y deja de aceptar cambios.
- **Gasto esperado**: es la suma de los límites de las cuentas del periodo. "Lo que queda" es el presupuesto menos la suma de las compras del periodo. En inicio también se ve lo gastado y lo esperado menos lo gastado.
- **Cuentas**: tarjetas, ahorros, etc., con saldo. Al crear o editar una cuenta se eligen sus categorías y el límite de cada una. El límite de la cuenta es la suma de esos límites. Si la suma de saldos supera el presupuesto, aparece un aviso, pero puedes guardar igual.
- **Categorías**: catálogo propio, único por persona. No se puede borrar una categoría que aún usan compras o plantillas.
- **Plantillas**: nombres de compra reutilizables, cada uno ligado a una categoría. Tienen su propia pantalla de alta, edición y baja.
- **Compras**: cada una pertenece a una cuenta y a una categoría asignada a esa cuenta. Al asignar una categoría puedes copiar sus plantillas como compras en 0.00 y luego cambiar el costo o borrarlas. Al guardar, editar o borrar, "lo que queda" se recalcula en el momento.
- **Inicio**: muestra el periodo actual con lo que queda, lo gastado y lo esperado menos lo gastado. Las compras van por cuenta y, dentro de cada cuenta, por categoría (A a Z, la más reciente primero). Cada categoría muestra su límite, lo gastado y lo que queda. Desde inicio se puede editar o borrar una compra.

## Arranque rápido

Arranca `personal-api` en `:3000`. Luego, en este repo:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

`VITE_API_BASE_URL` es el origen de la API (`http://localhost:3000`), sin path. El origen de esta app (por defecto `http://localhost:5173`) debe estar en `CORS_ORIGINS` de `personal-api`.

## Scripts

```powershell
npm run dev
npm run build
npm run typecheck
npm run lint
npm run preview
```

No hay pruebas unitarias ni end-to-end en este proyecto. Las verificaciones son `typecheck` y `lint`.

## Despliegue (GitHub Pages)

Un push a `main` ejecuta `.github/workflows/deploy.yml` (lint, typecheck, build) y publica `dist/` en Pages. La URL de la API en producción va en el secret `VITE_API_BASE_URL` (sin barra final). En `personal-api`, añade el origen de Pages a `CORS_ORIGINS`.
