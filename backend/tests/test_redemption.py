

from app.models import Reward, User
from app.services import RedemptionError
from app.services import redeem_reward


class FakeSession:
    def __init__(self, user: User | None, reward: Reward | None) -> None:
        self.user = user
        self.reward = reward
        self.added: list[object] = []
        self.committed = False
        self.rolled_back = False

    def scalar(self, _statement: object) -> User | None:
        return self.user

    def get(self, _model: type[Reward], _reward_id: int) -> Reward | None:
        return self.reward

    def add(self, record: object) -> None:
        self.added.append(record)

    def flush(self) -> None:
        return None

    def refresh(self, record: object) -> None:
        record.id = 1  # type: ignore[attr-defined]

    def commit(self) -> None:
        self.committed = True

    def rollback(self) -> None:
        self.rolled_back = True


def test_redemption_error_exposes_http_context() -> None:
    error = RedemptionError(409, "Insufficient coin balance for this reward")
    assert error.status_code == 409
    assert "Insufficient" in error.detail


def test_redeem_deducts_balance_and_records_redemption() -> None:
    user = User(id=1, name="Demo", email="demo@example.com", coin_balance=900)
    reward = Reward(id=4, name="Cashback", description="Statement credit", coin_cost=600)
    db = FakeSession(user, reward)

    redemption = redeem_reward(db, user_id=1, reward_id=4)  # type: ignore[arg-type]

    assert user.coin_balance == 300
    assert redemption.coins_spent == 600
    assert len(db.added) == 1
    assert db.committed is True


def test_redeem_rejects_missing_reward_without_changing_balance() -> None:
    user = User(id=1, name="Demo", email="demo@example.com", coin_balance=900)
    db = FakeSession(user, None)

    try:
        redeem_reward(db, user_id=1, reward_id=99)  # type: ignore[arg-type]
        raise AssertionError("Expected redemption to fail")
    except RedemptionError as error:
        assert error.status_code == 404

    assert user.coin_balance == 900
    assert db.rolled_back is True


def test_redeem_rejects_insufficient_balance_without_changing_balance() -> None:
    user = User(id=1, name="Demo", email="demo@example.com", coin_balance=100)
    reward = Reward(id=4, name="Cashback", description="Statement credit", coin_cost=600)
    db = FakeSession(user, reward)

    try:
        redeem_reward(db, user_id=1, reward_id=4)  # type: ignore[arg-type]
        raise AssertionError("Expected redemption to fail")
    except RedemptionError as error:
        assert error.status_code == 409

    assert user.coin_balance == 100
    assert db.rolled_back is True
