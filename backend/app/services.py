from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Redemption, Reward, User


class RedemptionError(Exception):
    def __init__(self, status_code: int, detail: str) -> None:
        self.status_code = status_code
        self.detail = detail
        super().__init__(detail)


def redeem_reward(db: Session, *, user_id: int, reward_id: int) -> Redemption:
    try:
        user = db.scalar(select(User).where(User.id == user_id).with_for_update())
        if user is None:
            raise RedemptionError(404, "Demo user was not found")
        reward = db.get(Reward, reward_id)
        if reward is None:
            raise RedemptionError(404, "Reward was not found")
        if user.coin_balance < reward.coin_cost:
            raise RedemptionError(409, "Insufficient coin balance for this reward")

        user.coin_balance -= reward.coin_cost
        redemption = Redemption(user_id=user.id, reward_id=reward.id, coins_spent=reward.coin_cost, status="COMPLETED")
        db.add(redemption)
        db.flush()
        db.refresh(redemption)
        db.commit()
        return redemption
    except RedemptionError:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        raise
