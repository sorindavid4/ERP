# Meat-Processing ERP

A web ERP for a small meat-processing business. It tracks the whole flow from **supplier shipments** to **slaughter**, **carcasses** and **cutting into products**, and produces yield and cost reports.

**Backend:** ASP.NET Core 8 Web API · EF Core 8 · SQL Server · ASP.NET Identity · FluentValidation · Swagger
**Frontend:** React 19 · TypeScript · Vite · Redux Toolkit Query · Ant Design · react-i18next
**Quality & tooling:** xUnit + FluentAssertions · Node test runner · ESLint · Docker / docker-compose

> The UI is in Romanian.

## Features

- **Suppliers and shipments:** register suppliers and receive live-animal shipments, each with lot numbers.
- **Slaughter:** record a slaughter across one or more shipments, with per-carcass weights (carcass, head, legs, jowl, organs) and prices.
- **Carcasses:** see each carcass's remaining weight and where it came from.
- **Cutting:** consume carcass weight into finished products.
- **Reports:** slaughter yield (carcass and total), raw-material cost and cost per kg of carcass.
- **Administration:** the first Super Admin is set up with a one-time secret. Further administrators are invited by email, with single-use, expiring links.

## Architecture

```
ERP/
  ERP.Domain/            enums and value objects
  ERP.Application/       per-feature DTOs, service interfaces, FluentValidation validators, calculators
  ERP.Infrastructure/    EF Core DbContext, entity configurations, migrations, service implementations
  ERP.Api/               controllers, filters, middleware, composition root (Program.cs)
  ERP.Application.Tests/ xUnit unit tests
ERP.Client/              React SPA (features/, api/, routes/, i18n/)
```

The API also serves the built SPA, so the app runs as one deployable unit.

### Design decisions worth a look

- **Safe concurrent weight consumption.** Slaughter, cutting and carcass edits all change how much carcass weight is left. Before reading any of it, these operations take a SQL Server application lock (`sp_getapplock`), owned by the transaction, so two users can never consume the same kilograms twice. Lock timeouts, deadlocks (1205) and FK conflicts (547) become HTTP **409 Conflict** instead of 500s. See `ERP.Infrastructure/Services/CarcassOperationLock.cs` and `ERP.Api/Filters/CarcassExceptionFilter.cs`.
- **Cookie auth done carefully.** ASP.NET Identity uses `__Host-` prefixed, `HttpOnly`, `Secure`, `SameSite=Strict` cookies. The API returns 401/403 instead of redirecting, locks an account out after 5 failed attempts and requires 12+ character passwords.
- **CSRF protection for every unsafe API call.** A middleware rejects any `/api` POST/PUT/DELETE without a valid `X-CSRF-TOKEN` header, anonymous endpoints included. The SPA's RTK Query base query fetches the token automatically.
- **Validation in one place.** A global action filter runs the matching FluentValidation validator for each request DTO. Backend errors are mapped onto the Ant Design form fields on the client.
- **Rate-limited bootstrap.** `POST /api/setup/admin` needs a configured secret, works only once and is rate-limited.
- **Front-end guardrails.** A test enforces that every UI string comes from the i18n files, with no hardcoded text, missing keys or mismatched interpolations.

## Run with Docker (recommended)

You need Docker Desktop and the .NET SDK (for the HTTPS dev certificate).

The app must be served over HTTPS because its auth and CSRF cookies are `Secure`-only.

```powershell
# 1. Settings: copy the template, then edit the passwords in .env
Copy-Item .env.example .env

# 2. HTTPS dev certificate (use the same password as CERT_PASSWORD in .env)
New-Item -ItemType Directory .certs -Force | Out-Null
dotnet dev-certs https -ep .certs/erp.pfx -p <CERT_PASSWORD>
dotnet dev-certs https --trust

# 3. Build (this also runs the unit tests) and start SQL Server + the app
docker compose up --build
```

Open **https://localhost:8443**. Migrations run automatically on startup (`Database__MigrateOnStartup=true`). SQL Server is reachable from the host on port `14333`.

### Create the first administrator

The endpoint needs a CSRF token and the `ADMIN_SETUP_SECRET` from `.env`. The secret must be at least 32 characters; with a shorter or missing secret the endpoint is disabled and returns 404.

```powershell
$base = "https://localhost:8443"
$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$csrf = (Invoke-RestMethod "$base/api/auth/csrf" -WebSession $session).token
Invoke-RestMethod "$base/api/setup/admin" -Method Post -WebSession $session -ContentType "application/json" `
  -Headers @{ "X-CSRF-TOKEN" = $csrf; "X-Admin-Setup-Secret" = "<ADMIN_SETUP_SECRET>" } `
  -Body '{ "email": "admin@example.com", "password": "Choose-A-Str0ng-Password!" }'
```

Then sign in through the UI.

## Run locally without Docker

You need the .NET 8 SDK, Node 24 and a local SQL Server.

```powershell
cd ERP
dotnet user-secrets set "AdminSetup:Secret" "<any-secret>" --project ERP.Api
dotnet tool restore
dotnet ef database update --project ERP.Infrastructure --startup-project ERP.Api
dotnet run --project ERP.Api          # https://localhost:7154, Swagger at /swagger

# in another terminal
cd ERP.Client
Copy-Item .env.example .env           # VITE_API_URL=https://localhost:7154
npm ci
npm run dev
```

`appsettings.Development.json` points at `Server=localhost;Database=Erp` with Windows authentication. Secrets (SMTP credentials, the admin-setup secret) go in [user secrets](https://learn.microsoft.com/aspnet/core/security/app-secrets) or environment variables, never in the repository.

## Tests

```powershell
dotnet test ERP/ERP.sln               # backend: yield calculator and request validators

cd ERP.Client
npm run lint
npm test                              # frontend: API definitions, utilities, i18n coverage
```

## Configuration reference

| Key | Purpose |
|---|---|
| `ConnectionStrings:DefaultConnection` | SQL Server connection string |
| `AdminSetup:Secret` | One-time secret (32+ characters) for `POST /api/setup/admin` (header `X-Admin-Setup-Secret`) |
| `Email:SmtpHost`, `SmtpPort`, `From`, `Username`, `Password` | SMTP settings, needed only to send admin invitations |
| `AdminInvitations:FrontendUrl` | Public URL used in invitation links |
| `Database:MigrateOnStartup` | Apply EF Core migrations at startup (used by docker-compose) |

More detail on the invitation flow (in Romanian) is in [ERP/ADMIN-INVITATIONS.md](ERP/ADMIN-INVITATIONS.md).
