from datetime import timedelta

from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session

from app.models import Transaction
from app.schemas import TransactionFilters


def filtered_transactions(filters: TransactionFilters, user_id: int) -> Select[tuple[Transaction]]:
    statement = select(Transaction).where(Transaction.user_id == user_id)
    if filters.search:
        statement = statement.where(Transaction.merchant_name.ilike(f"%{filters.search}%"))
    if filters.category:
        statement = statement.where(Transaction.category == filters.category)
    if filters.status:
        statement = statement.where(Transaction.payment_status == filters.status)
    if filters.date_from:
        statement = statement.where(Transaction.transaction_at >= filters.date_from)
    if filters.date_to:
        statement = statement.where(Transaction.transaction_at < filters.date_to + timedelta(days=1))
    if filters.min_amount is not None:
        statement = statement.where(Transaction.amount >= filters.min_amount)
    if filters.max_amount is not None:
        statement = statement.where(Transaction.amount <= filters.max_amount)
    order_column = Transaction.transaction_at if filters.sort_by == "date" else Transaction.amount
    return statement.order_by(order_column.asc() if filters.sort_order == "asc" else order_column.desc(), Transaction.id.desc())


def get_transaction_page(db: Session, filters: TransactionFilters, user_id: int) -> tuple[list[Transaction], int]:
    statement = filtered_transactions(filters, user_id)
    total = db.scalar(select(func.count()).select_from(statement.order_by(None).subquery())) or 0
    items = db.scalars(statement.offset((filters.page - 1) * filters.limit).limit(filters.limit)).all()
    return items, total
