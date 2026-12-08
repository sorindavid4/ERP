# Slaughter carcass price

The client sends each carcass price in `CreateSlaughterRequest.carcasses[].price`.
This is the price of one carcass in RON, independent of its weight.

The backend is outside this session's writable workspace. The accompanying
`slaughter-carcass-price.patch` adds `Price` to `CarcassRequest`, the persisted
`Carcass` entity, validation, decimal configuration, service mapping and responses.

Run from `ERP.Client`:

```powershell
git -C ../ERP apply --check --ignore-space-change --ignore-whitespace ../ERP.Client/backend/slaughter-carcass-price.patch
git -C ../ERP apply --ignore-space-change --ignore-whitespace ../ERP.Client/backend/slaughter-carcass-price.patch
dotnet ef migrations add CarcassPrice --project ../ERP/ERP.Infrastructure --startup-project ../ERP/ERP.Api --context AppDbContext
dotnet build ../ERP/ERP.sln
dotnet ef database update --project ../ERP/ERP.Infrastructure --startup-project ../ERP/ERP.Api --context AppDbContext
```

Review the generated migration before updating the database. Existing carcasses
should receive a default price of zero. Restart the API after applying the change.
The patch was checked against the current backend; it has not been applied or
built in the backend workspace.
