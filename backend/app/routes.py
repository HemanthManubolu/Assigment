from math import ceil

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.models import Reward, Transaction, User
from app.repositories import get_transaction_page
from app.schemas import (BalanceResponse, CategorySpend, MonthlySpend, RedeemRequest, RedeemResponse,
                         RewardResponse, TransactionFilters, TransactionPage, TransactionResponse)
from app.services import RedemptionError, redeem_reward

router = APIRouter(prefix="/api")


def get_demo_user(db: Session) -> User:
    user = db.scalar(select(User).where(User.email == get_settings().demo_user_email))
    if user is None:
        raise HTTPException(status_code=503, detail="Database has not been seeded")
    return user


@router.get("/transactions", response_model=TransactionPage)
def list_transactions(filters: TransactionFilters = Depends(), db: Session = Depends(get_db)) -> TransactionPage:
    user = get_demo_user(db)
    items, total = get_transaction_page(db, filters, user.id)
    return TransactionPage(items=items, page=filters.page, limit=filters.limit, total=total, total_pages=ceil(total / filters.limit) if total else 0)


@router.get("/transactions/{transaction_id}", response_model=TransactionResponse)
def get_transaction(transaction_id: int, db: Session = Depends(get_db)) -> Transaction:
    user = get_demo_user(db)
    transaction = db.scalar(select(Transaction).where(Transaction.id == transaction_id, Transaction.user_id == user.id))
    if transaction is None:
        raise HTTPException(status_code=404, detail="Transaction was not found")
    return transaction


@router.get("/analytics/category", response_model=list[CategorySpend])
def category_spend(db: Session = Depends(get_db)) -> list[CategorySpend]:
    user = get_demo_user(db)
    rows = db.execute(select(Transaction.category, func.coalesce(func.sum(Transaction.amount), 0).label("amount")).where(Transaction.user_id == user.id, Transaction.payment_status == "SUCCESS", Transaction.amount > 0).group_by(Transaction.category).order_by(func.sum(Transaction.amount).desc())).all()
    return [CategorySpend(category=row.category, amount=row.amount) for row in rows]


@router.get("/analytics/monthly", response_model=list[MonthlySpend])
def monthly_spend(db: Session = Depends(get_db)) -> list[MonthlySpend]:
    user = get_demo_user(db)
    month = func.to_char(func.date_trunc("month", Transaction.transaction_at), "YYYY-MM")
    rows = db.execute(select(month.label("month"), func.coalesce(func.sum(Transaction.amount), 0).label("amount")).where(Transaction.user_id == user.id, Transaction.payment_status == "SUCCESS", Transaction.amount > 0).group_by(month).order_by(month)).all()
    return [MonthlySpend(month=row.month, amount=row.amount) for row in rows]


@router.get("/rewards/balance", response_model=BalanceResponse)
def reward_balance(db: Session = Depends(get_db)) -> BalanceResponse:
    return BalanceResponse(coin_balance=get_demo_user(db).coin_balance)


@router.get("/rewards", response_model=list[RewardResponse])
def list_rewards(db: Session = Depends(get_db)) -> list[Reward]:
    get_demo_user(db)
    return db.scalars(select(Reward).order_by(Reward.coin_cost)).all()


@router.post("/rewards/redeem", response_model=RedeemResponse)
def redeem(payload: RedeemRequest, db: Session = Depends(get_db)) -> RedeemResponse:
    user = get_demo_user(db)
    try:
        redemption = redeem_reward(db, user_id=user.id, reward_id=payload.reward_id)
    except RedemptionError as error:
        raise HTTPException(status_code=error.status_code, detail=error.detail) from error
    reward = db.get(Reward, redemption.reward_id)
    return RedeemResponse(redemption_id=redemption.id, reward_id=redemption.reward_id, reward_name=reward.name, coins_spent=redemption.coins_spent, coin_balance=user.coin_balance, status=redemption.status)
