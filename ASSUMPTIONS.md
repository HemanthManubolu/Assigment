# Product assumptions

- The dataset has no user field, so every imported transaction belongs to a single seeded demo user.
- `success` and `SUCCESS` mean the same payment state after normalization; only positive successful payments earn coins.
- Coins are `floor(amount / 100)` with a 100-coin cap per transaction. The brief requires a cap but does not specify one.
- Negative values are retained as refunds/reversals but earn zero coins.
- Null, missing, and blank categories become `Uncategorized`.
- Duplicate source transaction IDs are legitimate source-data anomalies. A generated database ID and stable dataset-row key preserve every supplied row.

