"""Pydantic schemas for the Cookey Token & Lucky Draw System."""
from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class CookeyRoundStatus(str, Enum):
    DRAFT = "DRAFT"
    LIVE = "LIVE"
    CLOSED = "CLOSED"
    COMPLETED = "COMPLETED"


class CookeyWinnerItem(BaseModel):
    user_id: str
    user_name: Optional[str] = "Champion Athlete"
    user_email: Optional[str] = None
    token_number: str
    prize_rupees: float
    disbursed_at: Optional[datetime] = None
    wallet_transaction_id: Optional[str] = None


class CookeyRoundCreateRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=150, description="Title of the Cookey round")
    price_rupees: float = Field(default=100.0, ge=1.0, description="Price per cookie in INR")
    description: Optional[str] = Field(
        default="Exclusive Bigchamp VIP member lucky draw token. 1 Cookey per account.",
        description="Public promotional description",
    )
    terms: Optional[str] = Field(
        default="1. Must hold an active Bigchamp VIP Membership Card.\n2. Strictly limited to 1 Cookey per member account.\n3. Wallet money cannot be used to purchase Cookey.\n4. Winners chosen by administration; prizes credited directly to winners' digital wallet.",
        description="Terms and conditions",
    )
    is_live: Optional[bool] = Field(default=False, description="Whether to launch immediately as LIVE")


class CookeyRoundUpdateRequest(BaseModel):
    title: Optional[str] = None
    price_rupees: Optional[float] = Field(default=None, ge=1.0)
    description: Optional[str] = None
    terms: Optional[str] = None


class CookeyRoundResponse(BaseModel):
    id: str
    round_number: int
    title: str
    price_rupees: float
    price_paise: int
    description: Optional[str] = None
    terms: Optional[str] = None
    status: str
    is_live: bool
    total_participants: int = 0
    total_revenue_rupees: float = 0.0
    winners: List[CookeyWinnerItem] = []
    created_at: Optional[datetime] = None
    live_at: Optional[datetime] = None
    closed_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None


class CustomerActiveCookeyResponse(BaseModel):
    round: Optional[CookeyRoundResponse] = None
    is_live: bool = False
    is_authenticated: bool = False
    has_membership: bool = False
    has_purchased: bool = False
    user_ticket: Optional[dict] = None


class CookeyPurchaseRequest(BaseModel):
    round_id: str
    payment_method: Optional[str] = "ONLINE_SIMULATION"


class CookeyPaymentInitiateRequest(BaseModel):
    round_id: str


class CookeyPaymentInitiateResponse(BaseModel):
    round_id: str
    round_title: str
    order_id: str
    provider_order_id: str
    amount_paise: int
    price_rupees: float
    currency: str = "INR"
    key_id: str
    prefill: Optional[Dict[str, Any]] = None


class CookeyPaymentVerifyRequest(BaseModel):
    round_id: str
    order_id: Optional[str] = None
    provider_order_id: str
    provider_payment_id: str
    provider_signature: str


class CookeyPurchaseResponse(BaseModel):
    success: bool
    message: str
    token_number: str
    round_number: int
    round_title: str
    price_rupees: float
    purchased_at: datetime


class DeclareWinnersManualItem(BaseModel):
    user_id: Optional[str] = None
    token_number: Optional[str] = None
    prize_rupees: float = Field(..., ge=1.0)


class CookeyDeclareWinnersRequest(BaseModel):
    selection_mode: str = Field(default="MANUAL", description="'MANUAL' or 'RANDOM'")
    random_count: Optional[int] = Field(default=1, ge=1, le=100)
    random_prize_rupees: Optional[float] = Field(default=100.0, ge=1.0)
    manual_winners: Optional[List[DeclareWinnersManualItem]] = None
