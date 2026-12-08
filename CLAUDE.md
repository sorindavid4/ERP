# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Layout

Two sibling projects for a meat-processing ERP (supplier shipments → slaughter → carcasses → cutting into products, plus reports). UI text and some docs are in Romanian.

- `ERP/` — ASP.NET Core 8 Web API, SQL Server via EF Core 8, ASP.NET Identity.
- The git repo is the workspace root (`ERP/` and `ERP.Client/` together). `README.md` is the public overview.
- `ERP.Client/` — React 19 + TypeScript + Vite + Ant Design 6 + Redux Toolkit Query SPA.
- `.tmp/` — throwaway build output; ignore.
- `Dockerfile` + `docker-compose.yml` — SQL Server + API (serving the built client) over HTTPS on https://localhost:8443; needs `.env` (from `.env.example`) and `.certs/erp.pfx`. See README.

Secrets never go in `appsettings*.json` that are committed: dev values live in user-secrets, production values in the git-ignored `ERP/ERP.Api/appsettings.Production.json`.

## Commands

Backend (run from `ERP/`):

```powershell
dotnet build ERP.sln
dotnet run --project ERP.Api            # http://localhost:5072, https://localhost:7154, Swagger in Development
dotnet tool restore                      # dotnet-ef is a local tool in ERP.Api/.config
dotnet ef migrations add <Name> --project ERP.Infrastructure --startup-project ERP.Api --output-dir Persistence/Migrations
dotnet ef database update --project ERP.Infrastructure --startup-project ERP.Api
dotnet test ERP.sln                     # xUnit + FluentAssertions in ERP.Application.Tests (calculators, validators)
```

`ERP.Api/ERP.Api.http` has sample requests. `Database:MigrateOnStartup=true` makes the API apply migrations at startup (used by docker-compose).

Frontend (run from `ERP.Client/`, Node 24, `npm ci`):

```powershell
npm run dev       # Vite; proxies /api to VITE_API_URL from .env
npm run build     # tsc -b && vite build
npm run lint
npm test          # node --test tests/*.test.mjs
node --test tests/cuttings.test.mjs                      # single file
node --test --test-name-pattern "preloaded" tests/*.test.mjs   # single test
```

Tests use Node's built-in runner, importing `.ts` sources directly (Node type stripping); `tests/register-typescript.mjs` resolves extensionless imports and must be imported first in each test file. Only plain TS utilities/API definitions are testable this way — no JSX/DOM. `tests/i18n.test.mjs` enforces translation-key coverage, no hardcoded visible text, and interpolation consistency.

## Backend architecture

Clean-architecture-style projects, but note where things actually live:

- `ERP.Domain` — only enums/value objects (statuses, `LotType`, `UnitOfMeasure`).
- `ERP.Application` — per-feature folders with DTOs, service interfaces, FluentValidation validators, and calculators (e.g. `SlaughterYieldCalculator`). Namespaces don't always match folders (e.g. `Product/` → `ERP.Application.Products.Interfaces`).
- `ERP.Infrastructure` — **EF entities live here** (`Persistence/Entities`), not in Domain, along with `AppDbContext`, `IEntityTypeConfiguration` classes, and all service implementations (`Services/`). Migrations exist in two folders (`Migrations/` with the model snapshot and older migrations, `Persistence/Migrations/` for newer ones); check both before adding one.
- `ERP.Api` — controllers, filters, `Program.cs` (all DI registration is manual there; register new services in the `#region services` block).

Cross-cutting behaviour configured in `Program.cs`:

- **Auth**: cookie-based Identity (`__Host-ERP.Auth`), 401/403 instead of redirects. Controllers use `[Authorize(Roles = "Administrator")]`; `SuperAdmin` additionally manages admins/invitations (see `ERP/ADMIN-INVITATIONS.md`). Initial admin via `POST /api/setup/admin` (rate-limited).
- **CSRF**: custom middleware rejects every non-GET/HEAD/OPTIONS `/api` request without a valid `X-CSRF-TOKEN` header (token from `GET /api/auth/csrf`), including anonymous ones.
- **Validation**: global `ValidationFilter` resolves `IValidator<T>` for each action argument and returns 400 with ModelState errors. Validators are auto-registered from the Application assembly.
- **Carcass concurrency**: slaughter/cutting/carcass operations that consume carcass weight call `CarcassOperationLock.AcquireAsync` (SQL Server `sp_getapplock`, transaction-owned) before reading. `CarcassExceptionFilter` maps `CarcassConflictException`, deadlocks (1205), lock timeout (51001) and FK violations (547) to 409, and FluentValidation exceptions thrown from services to 400 `ValidationProblemDetails`.
- **SPA hosting**: the API serves the built client from `ERP.Api/wwwroot` with `MapFallbackToFile("index.html")`; unknown `/api/*` returns 404. `wwwroot` is a copied `ERP.Client/dist` build — don't edit it; refresh it with `./build-client.ps1` from the workspace root (`-Install` runs `npm ci` first, `-Test` runs lint + tests first). The script wipes `wwwroot` entirely before copying.

## Frontend architecture

Read `ERP.Client/README.md` for folder conventions; key points:

- All API access goes through RTK Query: `src/api/apiSlice.ts` defines one `createApi` with a base query that fetches a CSRF token before every unsafe request. Feature APIs (`src/features/<feature>/<feature>Api.ts`) use `apiSlice.injectEndpoints` and the shared tag types — add new tags to `apiSlice.ts`.
- Routing is config-driven: register pages in `src/routes/appRoutes.tsx` (lazy pages in `routePages.tsx`) and use `ROUTE_PATHS` from `routePaths.ts`; router, sidebar and dashboard all derive from it.
- All UI text goes in `src/i18n/locales/ro/<namespace>.json` (shared labels in `common.json`), read via `useTranslation`; config objects store keys (`labelKey`, `messageKey`), not text. Use Romanian plural suffixes `_one`, `_few`, `_other`.
- Formatting: `formatDate`/`formatDateTime`, `formatNumber`/`formatCurrency` (RON, Romanian separators, 2 decimals) from `src/utils`; formats in `src/constants/formatting.ts`. Date-only API filters use the `apiDate` format to keep the local calendar day; timestamps use ISO.
- Backend validation errors are mapped onto Ant Design form fields with `applyBackendValidationErrors` / `toValidationFieldPath` in `src/utils/validationUtils.ts`.
- Component prop/type interfaces live in sibling `types/` folders (`Foo.tsx` → `types/Foo.types.ts`).
- `ERP.Client/backend/*.patch` are backend changes drafted when only the client was writable; check whether they're already applied in `ERP/` (the cutting patch is) before using them.
