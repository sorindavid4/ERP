# ERP Client

React, TypeScript and Ant Design client, with Redux Toolkit Query for API access and React Router for navigation.

## Development

Use Node.js 24 and install dependencies with `npm ci`.

- `npm run dev`: start the development server.
- `npm run build`: type-check and create the production build.
- `npm run lint`: check TypeScript and React conventions.
- `npm test`: run utility regression tests using Node's built-in test runner and TypeScript support.

The development server proxies `/api` to the backend configured in `vite.config.ts`.

## Folder conventions

- `src/features/<feature>/pages`: route-level composition.
- `src/features/<feature>/components`: feature UI components.
- `src/features/<feature>/types`: domain, request, response, form and component interfaces.
- `src/features/<feature>/hooks`: feature state and orchestration when it makes a page clearer.
- `src/features/<feature>/constants` and `utils`: feature-specific configuration and helpers.
- `src/components/common` and `layout`: shared UI, with their interfaces in local `types` folders.
- `src/constants`: application-wide formatting, pagination, authentication and unit constants.
- `src/utils`: reusable date, number, search, total, validation and error helpers.
- `src/routes`: route paths, registration and lazy-loaded pages.
- `src/app/theme.ts` and `src/index.css`: shared Ant Design theme and responsive layout styles.

Keep feature-specific code within its feature. Move a helper into the shared utils folder when multiple features need it.

## Formatting and routes

Use `formatDate` for dates; `formatDateTime` delegates to it. Display formats live in `src/constants/formatting.ts`. API date-only filters use the `apiDate` format to preserve the selected local calendar day. Timestamp payloads continue to use ISO serialization.

Use `formatNumber` for decimal values, weights and percentages. `formatCurrency` delegates to the same formatter with RON currency formatting. Decimals use Romanian separators and two fractional digits. Invalid or missing display values use a consistent placeholder.

Register pages in `appRoutes` and use `ROUTE_PATHS` for links, navigation and dynamic URL builders. The router, sidebar and dashboard derive their routes from this configuration.

## Interface text

Store interface text in `src/i18n/locales/ro/*.json`, using the existing feature namespaces. Shared actions, navigation and application labels belong in `common.json`. Components read translations with `useTranslation`; configuration objects store translation keys such as `labelKey` or `messageKey` so text is resolved when rendered.

Use interpolation for dynamic values and Romanian plural forms (`_one`, `_few`, `_other`) for counts. `npm test` checks translation-key coverage, visible text and interpolation alongside the utility regression tests.
