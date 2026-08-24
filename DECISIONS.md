# Technical decisions

## Server-side table queries

Transactions use PostgreSQL filtering, sorting, and pagination, returning at most 100 rows per request. This avoids rendering or transferring all 10,000 rows in the browser while keeping URL/query state easy to map to the future table UI.

The table is purpose-built with native semantic HTML and custom CSS. It has a sticky header, keyboard-selectable rows, mobile horizontal containment, and explicit loading, empty, and error states rather than relying on a table component library.

## Schema

The source object is normalized into typed columns rather than a JSON blob. `NUMERIC(14,2)` prevents money precision loss, `TIMESTAMPTZ` stores normalized date variants, and indexes cover the filters and sort paths. `external_id` is deliberately non-unique because the supplied dataset duplicates it.

## Reward safety

Redemption locks the user row inside one database transaction, checks the reward and balance, decrements the balance, and records the redemption before commit. This prevents two simultaneous redemptions from spending the same coins.

The frontend does not apply an optimistic balance update. It updates its shared balance only from the successful redemption response, so an API error never leaves the header, overview card, or reward affordability state incorrect.

If the initial balance request fails, the UI explicitly marks the balance unavailable and disables redemption rather than treating the balance as zero or stale. Modal dialogs trap keyboard focus and close with Escape.

## State management

The Next.js UI uses reusable components, a typed fetch client, and design tokens through CSS custom properties. The transaction dashboard will use component state plus URL search parameters for table filters. No global state library is needed for this scope.

## Analytics

Charts use API aggregation endpoints instead of aggregating table pages in the browser. The category pie chart owns a single category-selection state in the dashboard parent; selecting a slice updates the table filter while leaving the charts stable. This delivers the required one-way interaction without adding the complexity of full cross-filtering.
