import json
import sys
from datetime import UTC, datetime
from decimal import Decimal, InvalidOperation
from pathlib import Path

from sqlalchemy import func, select

from app.config import get_settings
from app.database import Base, SessionLocal, engine
from app.models import Reward, Transaction, User

DATA_PATH = Path(__file__).parent / "data" / "transactions.json"
REWARDS = [
    ("₹100 shopping voucher", "Use on your next shopping order.", 250),
    ("₹150 food voucher", "A dining credit for your next meal.", 350),
    ("₹250 travel voucher", "Put it towards a trip or ride.", 600),
    ("₹300 entertainment pass", "For movies, music, or streaming.", 700),
    ("₹500 statement cashback", "Applied to your card statement.", 1_200),
]


def parse_timestamp(value: object) -> datetime:
    if isinstance(value, int):
        return datetime.fromtimestamp(value / 1000, UTC)
    if not isinstance(value, str):
        raise ValueError("timestamp must be a string or epoch milliseconds")
    if value.endswith("Z"):
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    for pattern in ("%d/%m/%Y %H:%M:%S", "%Y-%m-%d"):
        try:
            return datetime.strptime(value, pattern).replace(tzinfo=UTC)
        except ValueError:
            continue
    parsed = datetime.fromisoformat(value)
    return parsed.replace(tzinfo=UTC) if parsed.tzinfo is None else parsed.astimezone(UTC)


def normalize_amount(value: object) -> Decimal:
    try:
        return Decimal(str(value)).quantize(Decimal("0.01"))
    except (InvalidOperation, ValueError) as error:
        raise ValueError(f"Invalid amount: {value!r}") from error


def seed() -> None:
    settings = get_settings()
    records = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    Base.metadata.create_all(bind=engine)
    with SessionLocal.begin() as db:
        user = db.scalar(select(User).where(User.email == settings.demo_user_email))
        new_user = user is None
        if user is None:
            user = User(name="Demo Cardholder", email=settings.demo_user_email, coin_balance=0)
            db.add(user)
            db.flush()

        existing_keys = set(db.scalars(select(Transaction.source_key)).all())
        inserted = 0
        earned = 0
        for index, record in enumerate(records):
            source_key = f"dataset-v1:{index}"
            if source_key in existing_keys:
                continue
            amount = normalize_amount(record["amount"])
            status = str(record["status"]).upper()
            coins = min(int(amount // Decimal("100")), settings.coin_cap_per_transaction) if status == "SUCCESS" and amount > 0 else 0
            db.add(Transaction(source_key=source_key, external_id=str(record["id"]), user_id=user.id, merchant_name=str(record["merchant"]).strip(), category=str(record.get("category") or "").strip() or "Uncategorized", amount=amount, currency=str(record.get("currency") or "INR").upper(), transaction_at=parse_timestamp(record["timestamp"]), payment_status=status, payment_method=str(record["payment_method"]).strip(), reward_coins=coins))
            earned += coins
            inserted += 1
        for name, description, cost in REWARDS:
            if db.scalar(select(Reward).where(Reward.name == name)) is None:
                db.add(Reward(name=name, description=description, coin_cost=cost))
        if new_user:
            user.coin_balance = earned
    print(f"Seed complete: {inserted} transactions inserted; demo balance is {user.coin_balance} coins.")


if __name__ == "__main__":
    try:
        seed()
    except Exception as error:
        print(f"Seed failed: {error}", file=sys.stderr)
        raise

