# AI usage

Codex was used to analyze the supplied PDF and dataset, design the FastAPI/PostgreSQL structure, generate the backend and initial Next.js UI code, and perform syntax/runtime/build checks.

Two generated approaches were substantially corrected during this work:

1. A first-pass date analysis assumed every string timestamp was ISO-8601. Dataset inspection surfaced values such as `12/10/2025 16:24:49` and date-only strings, so the seed parser was changed to explicitly support epoch milliseconds, ISO timestamps with offsets, date-only values, and `DD/MM/YYYY HH:mm:ss`.
2. A conventional unique constraint on the dataset transaction ID was rejected after analysis showed 40 duplicate IDs. The implementation instead uses a generated primary key and a stable per-row `source_key`, retaining all 10,000 source rows and allowing repeatable seeds.

3. For redemption, an optimistic UI deduction was considered but not used. The assignment explicitly calls out recovery from API failure, so the rewards UI instead waits for the backend's atomic redemption response before synchronizing all visible balance states.
