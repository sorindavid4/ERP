# Cutting backend integration

The backend in `../ERP` was inspected, but this session only permits writes in
`ERP.Client`. `cutting-integration.patch` contains the required backend changes.
It has been checked against the current backend with `git apply --check`.

Run from `ERP.Client`:

```powershell
git -C ../ERP apply --check --ignore-space-change --ignore-whitespace ../ERP.Client/backend/cutting-integration.patch
git -C ../ERP apply --ignore-space-change --ignore-whitespace ../ERP.Client/backend/cutting-integration.patch
dotnet build ../ERP/ERP.sln
```

Restart the backend after applying the patch. No schema changes are introduced;
the existing Cutting migrations must already be applied to the database.

The patch adds administrator-only `GET /api/cuttings/available-carcasses`:

```json
[
  {
    "carcassId": "guid",
    "slaughterId": "guid",
    "slaughterLotNumber": "slaughter lot number",
    "slaughterDate": "2026-10-17T00:00:00",
    "initialWeight": 100,
    "availableWeight": 60
  }
]
```

The query calculates availability in SQL from initial weight minus persisted
`CuttingCarcasses.Weight`, includes Available and PartiallyCut carcasses with
positive balance, and returns the slaughter lot rather than the individual
carcass lot. Existing POST validation and its serializable transaction remain
responsible for preventing concurrent overconsumption.

It also fixes controller injection to use the registered `ICuttingService` and
returns HTTP 400 with a message for Cutting business validation exceptions.
The existing Products endpoint supplies product IDs, active status and units.
Frontend mutations use the shared cookie/CSRF API layer.

After applying, verify with an authenticated administrator:

1. Select carcasses from two slaughter lots. Consume only part of one carcass.
2. Add a Kg product and a Piece product with integer quantity and total kg.
3. Confirm the totals and save. Expect HTTP 201 with an ID.
4. Reopen the selection: the partial carcass has its reduced balance; fully
   consumed carcasses are absent.
5. Try submitting an older form after another cutting consumes its carcass:
   expect a validation error and refreshed availability with the form preserved.

Live browser/database integration has not been verified in this session because
the backend patch could not be applied under the workspace write restrictions.
