"""Pydantic schemas for Membership-Based Periodic Wallet Claim System."""
from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field, field_validator


class ClaimIntervalUnit(str, Enum):
    DAYS = "DAYS"
    HOURS = "HOURS"
    MINUTES = "MINUTES"


class FirstClaimPolicy(str, Enum):
    IMMEDIATE = "IMMEDIATE"                       # Eligible immediately upon membership activation
    AFTER_INTERVAL = "AFTER_INTERVAL"             # Eligible only after the first complete interval has elapsed
    WAIT_INTERVAL = "WAIT_INTERVAL"               # Synonym for AFTER_INTERVAL


class ClaimStatus(str, Enum):
    SUCCESS = "SUCCESS"
    FAILED = "FAILED"
    REVERSED = "REVERSED"


class EligibleCustomerType(str, Enum):
    ACTIVE_MEMBERSHIP = "ACTIVE_MEMBERSHIP"


# ==============================================================================
# Configuration Schemas
# ==============================================================================

class ClaimConfigurationSchema(BaseModel):
    id: Optional[str] = None
    configuration_name: str = Field(default="Default Membership Periodic Reward", description="Human-readable name")
    enabled: bool = Field(default=True, description="Master enable/disable switch")
    eligible_customer_type: EligibleCustomerType = Field(default=EligibleCustomerType.ACTIVE_MEMBERSHIP)
    eligible_membership_status: str = Field(default="ACTIVE")
    
    # Financial parameters
    claim_amount_paise: int = Field(default=10000, ge=100, description="Reward amount in paise (10000 = ₹100.00)")
    claim_amount_rupees: Optional[float] = Field(default=100.0, ge=1.0, description="Display/Input amount in rupees")
    currency: str = Field(default="INR")

    # Periodic interval parameters
    interval_value: int = Field(default=7, ge=1, description="Interval duration number (e.g. 7)")
    interval_unit: ClaimIntervalUnit = Field(default=ClaimIntervalUnit.DAYS, description="DAYS, HOURS, MINUTES")
    first_claim_policy: FirstClaimPolicy = Field(default=FirstClaimPolicy.AFTER_INTERVAL, description="Initial claim availability")

    # Campaign & Budget limits (optional / unlimited if None or 0)
    max_claims_per_user: Optional[int] = Field(default=None, description="Max successful claims allowed per customer (None = unlimited)")
    lifetime_claim_limit_paise: Optional[int] = Field(default=None, description="Max lifetime claimed amount per customer in paise")
    campaign_total_budget_paise: Optional[int] = Field(default=None, description="Global budget ceiling across all users in paise")
    campaign_max_claims: Optional[int] = Field(default=None, description="Global ceiling for total claims across all users")
    campaign_start_at: Optional[datetime] = Field(default=None, description="Campaign active start timestamp")
    campaign_end_at: Optional[datetime] = Field(default=None, description="Campaign active end timestamp")

    description: Optional[str] = Field(default=None, description="Public campaign description")
    terms_and_conditions: Optional[str] = Field(
        default="1. Must hold an active Bigchamp Membership Card.\n2. Claimed amount is credited directly to your authoritative digital wallet.\n3. Usable exclusively for eligible Bigchamp store product purchases.\n4. Non-transferable and non-withdrawable.",
        description="Public terms shown to customers",
    )
    configuration_version: int = Field(default=1, description="Monotonically increasing version number")
    created_by: Optional[str] = "SYSTEM"
    updated_by: Optional[str] = "SYSTEM"
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    @field_validator("claim_amount_rupees", mode="before")
    @classmethod
    def sync_amount(cls, v, values):
        return v


class UpdateClaimConfigurationRequest(BaseModel):
    enabled: Optional[bool] = None
    configuration_name: Optional[str] = None
    description: Optional[str] = None
    claim_amount_rupees: Optional[float] = Field(default=None, ge=1.0)
    claim_amount_paise: Optional[int] = Field(default=None, ge=100)
    interval_value: Optional[int] = Field(default=None, ge=1)
    interval_unit: Optional[ClaimIntervalUnit] = None
    first_claim_policy: Optional[FirstClaimPolicy] = None
    max_claims_per_user: Optional[int] = None
    lifetime_claim_limit_rupees: Optional[float] = None
    campaign_total_budget_rupees: Optional[float] = None
    campaign_max_claims: Optional[int] = None
    campaign_start_at: Optional[datetime] = None
    campaign_end_at: Optional[datetime] = None
    terms_and_conditions: Optional[str] = None
    change_reason: Optional[str] = Field(default=None, description="Mandatory audit trail note")


class ToggleClaimProgramRequest(BaseModel):
    enabled: Optional[bool] = Field(default=None, description="Target state. If omitted, toggles current state.")
    reason: Optional[str] = Field(default=None, description="Optional audit reason")


# ==============================================================================
# Customer Eligibility & Execution Schemas
# ==============================================================================

class CustomerClaimEligibilityResponse(BaseModel):
    campaign_id: Optional[str] = "membership_claim_config"
    campaign_name: Optional[str] = "VIP Membership Periodic Reward"
    campaign_description: Optional[str] = None
    campaign_enabled: bool = True
    is_eligible: bool
    reason_code: str                     # ELIGIBLE, INELIGIBLE_FREE_ACCOUNT, INELIGIBLE_MEMBERSHIP_EXPIRED, INELIGIBLE_COOLDOWN, INELIGIBLE_DISABLED, INELIGIBLE_USER_LIMIT, INELIGIBLE_CAMPAIGN_BUDGET
    reason_message: str
    membership_status: str               # ACTIVE, EXPIRED, NOT_PURCHASED
    claim_amount_paise: int
    claim_amount_rupees: float
    currency: str = "INR"
    interval_value: int
    interval_unit: str
    first_claim_policy: str
    last_successful_claim_at: Optional[datetime] = None
    next_eligible_at: Optional[datetime] = None
    cooldown_remaining_seconds: int = 0
    total_successful_claims: int = 0
    total_claimed_paise: int = 0
    terms_and_conditions: Optional[str] = None


class ExecuteClaimRequest(BaseModel):
    campaign_id: Optional[str] = Field(default=None, description="Optional campaign ID to claim from")
    idempotency_key: Optional[str] = Field(default=None, description="Client idempotency key to prevent double credits")


class CustomerClaimRecordResponse(BaseModel):
    id: str
    claim_reference: str
    user_id: str
    wallet_id: str
    configuration_version: int
    claim_amount_paise: int
    claim_amount_rupees: float
    currency: str
    claim_status: ClaimStatus
    claimed_at: datetime
    next_eligible_at: Optional[datetime] = None
    wallet_transaction_id: Optional[str] = None
    failure_reason: Optional[str] = None
    created_at: datetime


class CustomerClaimHistoryResponse(BaseModel):
    items: List[CustomerClaimRecordResponse]
    total: int
    skip: int
    limit: int


# ==============================================================================
# Admin Analytics & Inspection Schemas
# ==============================================================================

class ClaimAnalyticsResponse(BaseModel):
    total_eligible_members: int
    total_successful_claims: int
    total_money_claimed_paise: int
    total_money_claimed_rupees: float
    claims_today: int
    claims_this_month: int
    failed_claims: int
    budget_exhausted: bool
    budget_remaining_paise: Optional[int] = None
    budget_remaining_rupees: Optional[float] = None

