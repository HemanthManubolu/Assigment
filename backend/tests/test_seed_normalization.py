from datetime import UTC, datetime
from decimal import Decimal

from seed import normalize_amount, parse_timestamp


def test_seed_normalizes_all_observed_timestamp_shapes() -> None:
    assert parse_timestamp("2025-10-03T21:03:27Z") == datetime(2025, 10, 3, 21, 3, 27, tzinfo=UTC)
    assert parse_timestamp("12/10/2025 16:24:49") == datetime(2025, 10, 12, 16, 24, 49, tzinfo=UTC)
    assert parse_timestamp("2025-07-03") == datetime(2025, 7, 3, tzinfo=UTC)
    assert parse_timestamp(1768265109000).tzinfo == UTC


def test_seed_converts_numeric_strings_to_decimal_money() -> None:
    assert normalize_amount("5065.00") == Decimal("5065.00")
