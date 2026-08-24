from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator


class TransactionResponse(BaseModel):
    id: int
    external_id: str
    merchant_name: str
    category: str
    amount: Decimal
    currency: str
    transaction_at: datetime
    payment_status: str
    payment_method: str
    reward_coins: int

    model_config = {"from_attributes": True}


class TransactionPage(BaseModel):
    items: list[TransactionResponse]
    page: int
    limit: int
    total: int
    total_pages: int


class TransactionFilters(BaseModel):
    page: int = Field(default=1, ge=1)
    limit: int = Field(default=50, ge=1, le=100)
    search: str | None = Field(default=None, max_length=120)
    category: str | None = None
    status: Literal["SUCCESS", "FAILED", "PENDING"] | None = None
    date_from: date | None = None
    date_to: date | None = None
    min_amount: Decimal | None = Field(default=None, ge=0)
    max_amount: Decimal | None = Field(default=None, ge=0)
    sort_by: Literal["date", "amount"] = "date"
    sort_order: Literal["asc", "desc"] = "desc"

    @field_validator("search")
    @classmethod
    def clean_search(cls, value: str | None) -> str | None:
        return value.strip() if value else None

    @model_validator(mode="after")
    def validate_ranges(self) -> "TransactionFilters":
        if self.date_from and self.date_to and self.date_from > self.date_to:
            raise ValueError("date_from must be on or before date_to")
        if self.min_amount is not None and self.max_amount is not None and self.min_amount > self.max_amount:
            raise ValueError("min_amount cannot exceed max_amount")
        return self


class RewardResponse(BaseModel):
    id: int
    name: str
    description: str
    coin_cost: int

    model_config = {"from_attributes": True}


class BalanceResponse(BaseModel):
    coin_balance: int


class RedeemRequest(BaseModel):
    reward_id: int = Field(ge=1)


class RedeemResponse(BaseModel):
    redemption_id: int
    reward_id: int
    reward_name: str
    coins_spent: int
    coin_balance: int
    status: str


class CategorySpend(BaseModel):
    category: str
    amount: Decimal


class MonthlySpend(BaseModel):
    month: str
    amount: Decimal

