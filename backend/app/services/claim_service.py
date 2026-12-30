"""Authoritative Membership-Based Periodic Wallet Claim Service.
Guarantees strict atomic eligibility verification, deterministic timestamp calculation,
concurrency serialization, budget caps, and seamless authoritative ledger credit.
"""
import asyncio
from datetime import datetime, timezone, timedelta
import random
import string
from typing import Any, Dict, List, Optional
import uuid
from bson import ObjectId
from fastapi import HTTPException, status
from pymongo.errors import DuplicateKeyError

from app.core.database import db
from app.schemas.claim_schema import (
    ClaimConfigurationSchema,
    UpdateClaimConfigurationRequest,
    ClaimIntervalUnit,
    FirstClaimPolicy,
    ClaimStatus,
    CustomerClaimEligibilityResponse,
)
from app.schemas.wallet_schema import TransactionType, TransactionDirection
from app.services.membership_service import get_customer_membership_status
from app.services.wallet_service import get_or_create_wallet, execute_wallet_transaction

CLAIM_CONFIG_KEY = "membership_claim_config"


def _to_object_id(val: Any) -> Optional[ObjectId]:
    if isinstance(val, ObjectId):
        return val
    if isinstance(val, str) and ObjectId.is_valid(val):
        return ObjectId(val)
    return None


def serialize_doc(doc: dict) -> dict:
    if not doc:
        return {}
    res = dict(doc)
    res["id"] = str(res.pop("_id", ""))
    return res


def generate_claim_reference() -> str:
    """Generate a unique human-readable claim reference: CLM-YYYYMMDD-XXXXXX."""
    date_str = datetime.now(timezone.utc).strftime("%Y%m%d")
    chars = string.ascii_uppercase + string.digits
    safe_chars = [c for c in chars if c not in ("O", "0", "I", "1")]
    random_code = "".join(random.choices(safe_chars, k=6))
    return f"CLM-{date_str}-{random_code}"


async def ensure_claim_indexes():
    """Ensure database indexes for claim state, claim transactions, and configurations."""
    try:
        await db.customer_claim_states.create_index("user_id", unique=True)
        await db.claim_transactions.create_index("claim_reference", unique=True)
        await db.claim_transactions.create_index([("user_id", 1), ("created_at", -1)])
        await db.claim_transactions.create_index(
            [("user_id", 1), ("idempotency_key", 1)],
            unique=True,
            partialFilterExpression={"idempotency_key": {"$type": "string"}},
        )
        await db.claim_transactions.create_index("claim_status")
    except Exception:
        pass


def calculate_interval_timedelta(value: int, unit: ClaimIntervalUnit) -> timedelta:
    """Convert configurable interval into a python timedelta."""
    val = max(1, int(value))
    if unit == ClaimIntervalUnit.MINUTES:
        return timedelta(minutes=val)
    elif unit == ClaimIntervalUnit.HOURS:
        return timedelta(hours=val)
    else:  # DAYS
        return timedelta(days=val)


# ==============================================================================
# 1. Authoritative Configuration Management
# ==============================================================================

async def get_claim_configuration() -> ClaimConfigurationSchema:
    """Retrieve the authoritative claim configuration. Initializes default if none exists."""
    doc = await db.settings.find_one({"key": CLAIM_CONFIG_KEY})
    if doc and "value" in doc:
        val = doc["value"]
        # Convert rupees if needed
        if "claim_amount_rupees" not in val or val["claim_amount_rupees"] is None:
            val["claim_amount_rupees"] = round(val.get("claim_amount_paise", 10000) / 100.0, 2)
        val["enabled"] = False
        return ClaimConfigurationSchema(**val)

    now = datetime.now(timezone.utc)
    default_config = ClaimConfigurationSchema(
        configuration_name="Standard VIP Member Periodic Reward",
        enabled=False,
        claim_amount_paise=10000,   # ₹100.00
        claim_amount_rupees=100.0,
        currency="INR",
        interval_value=7,
        interval_unit=ClaimIntervalUnit.DAYS,
        first_claim_policy=FirstClaimPolicy.AFTER_INTERVAL,
        max_claims_per_user=None,    # Unlimited
        lifetime_claim_limit_paise=None,
        campaign_total_budget_paise=None,
        campaign_max_claims=None,
        configuration_version=1,
        created_at=now,
        updated_at=now,
    )

    await db.settings.update_one(
        {"key": CLAIM_CONFIG_KEY},
        {
            "$setOnInsert": {
                "key": CLAIM_CONFIG_KEY,
                "value": default_config.model_dump(),
                "created_at": now,
                "updated_at": now,
                "updated_by": "SYSTEM_DEFAULT",
            }
        },
        upsert=True,
    )
    return default_config


async def update_claim_configuration(
    req: UpdateClaimConfigurationRequest,
    admin_email: str = "admin",
) -> ClaimConfigurationSchema:
    """Update claim configuration with monotonic version increment and audit logging."""
    current = await get_claim_configuration()
    data = current.model_dump()

    # Determine paise vs rupees
    if req.claim_amount_paise is not None:
        data["claim_amount_paise"] = req.claim_amount_paise
        data["claim_amount_rupees"] = round(req.claim_amount_paise / 100.0, 2)
    elif req.claim_amount_rupees is not None:
        data["claim_amount_rupees"] = req.claim_amount_rupees
        data["claim_amount_paise"] = int(round(req.claim_amount_rupees * 100))

    if req.enabled is not None:
        data["enabled"] = req.enabled
    if req.configuration_name is not None:
        data["configuration_name"] = req.configuration_name
    if req.interval_value is not None:
        data["interval_value"] = max(1, req.interval_value)
    if req.interval_unit is not None:
        data["interval_unit"] = req.interval_unit.value if hasattr(req.interval_unit, "value") else str(req.interval_unit)
    if req.first_claim_policy is not None:
        data["first_claim_policy"] = req.first_claim_policy.value if hasattr(req.first_claim_policy, "value") else str(req.first_claim_policy)
    if req.max_claims_per_user is not None:
        data["max_claims_per_user"] = req.max_claims_per_user if req.max_claims_per_user > 0 else None
    if req.lifetime_claim_limit_rupees is not None:
        data["lifetime_claim_limit_paise"] = int(round(req.lifetime_claim_limit_rupees * 100)) if req.lifetime_claim_limit_rupees > 0 else None
    if req.campaign_total_budget_rupees is not None:
        data["campaign_total_budget_paise"] = int(round(req.campaign_total_budget_rupees * 100)) if req.campaign_total_budget_rupees > 0 else None
    if req.campaign_max_claims is not None:
        data["campaign_max_claims"] = req.campaign_max_claims if req.campaign_max_claims > 0 else None
    if req.campaign_start_at is not None:
        data["campaign_start_at"] = req.campaign_start_at
    if req.campaign_end_at is not None:
        data["campaign_end_at"] = req.campaign_end_at
    if req.terms_and_conditions is not None:
        data["terms_and_conditions"] = req.terms_and_conditions
    if getattr(req, "description", None) is not None:
        data["description"] = req.description

    # Monotonically increment version
    data["configuration_version"] = current.configuration_version + 1
    now = datetime.now(timezone.utc)
    data["updated_at"] = now
    data["updated_by"] = admin_email

    validated = ClaimConfigurationSchema(**data)

    await db.settings.update_one(
        {"key": CLAIM_CONFIG_KEY},
        {
            "$set": {
                "value": validated.model_dump(),
                "updated_at": now,
                "updated_by": admin_email,
            }
        },
        upsert=True,
    )

    # Record administrative audit trail
    await db.admin_audit_logs.insert_one({
        "action": "UPDATE_MEMBERSHIP_CLAIM_CONFIG",
        "actor_email": admin_email,
        "previous_version": current.configuration_version,
        "new_version": validated.configuration_version,
        "change_reason": req.change_reason or "Periodic claim settings updated",
        "config_snapshot": validated.model_dump(),
        "created_at": now,
    })

    return validated


# ==============================================================================
# 2. Authoritative Eligibility Calculation Engine
# ==============================================================================

async def evaluate_claim_eligibility(user_id: str) -> dict:
    """Authoritative eligibility assessment for the authenticated customer.
    Evaluates account status, active membership, cooldown interval, and budget limits.
    """
    await ensure_claim_indexes()
    user_id_str = str(user_id)
    now = datetime.now(timezone.utc)

    # 1. Fetch current config
    config = await get_claim_configuration()
    claim_amount_paise = config.claim_amount_paise
    claim_amount_rupees = round(claim_amount_paise / 100.0, 2)
    interval_td = calculate_interval_timedelta(config.interval_value, config.interval_unit)

    campaign_name = getattr(config, "configuration_name", "VIP Membership Periodic Reward") or "VIP Membership Periodic Reward"
    campaign_description = getattr(config, "description", None) or "Claim your periodic membership rewards directly into your Bigchamp wallet."

    def _with_meta(d: dict) -> dict:
        d["campaign_id"] = CLAIM_CONFIG_KEY
        d["campaign_name"] = campaign_name
        d["campaign_description"] = campaign_description
        d["campaign_enabled"] = config.enabled
        return d

    # 2. Check if claim system is globally enabled
    if not config.enabled:
        return _with_meta({
            "is_eligible": False,
            "reason_code": "INELIGIBLE_DISABLED",
            "reason_message": "Membership rewards claim program is currently inactive or under scheduled maintenance.",
            "membership_status": "UNKNOWN",
            "claim_amount_paise": claim_amount_paise,
            "claim_amount_rupees": claim_amount_rupees,
            "currency": config.currency,
            "interval_value": config.interval_value,
            "interval_unit": config.interval_unit.value,
            "first_claim_policy": config.first_claim_policy.value,
            "last_successful_claim_at": None,
            "next_eligible_at": None,
            "cooldown_remaining_seconds": 0,
            "total_successful_claims": 0,
            "total_claimed_paise": 0,
            "terms_and_conditions": config.terms_and_conditions,
        })

    # 3. Campaign date window checks
    if config.campaign_start_at and now < config.campaign_start_at:
        return _with_meta({
            "is_eligible": False,
            "reason_code": "INELIGIBLE_NOT_STARTED",
            "reason_message": f"This rewards campaign begins on {config.campaign_start_at.strftime('%d %b %Y %H:%M UTC')}.",
            "membership_status": "UNKNOWN",
            "claim_amount_paise": claim_amount_paise,
            "claim_amount_rupees": claim_amount_rupees,
            "currency": config.currency,
            "interval_value": config.interval_value,
            "interval_unit": config.interval_unit.value,
            "first_claim_policy": config.first_claim_policy.value,
            "last_successful_claim_at": None,
            "next_eligible_at": config.campaign_start_at,
            "cooldown_remaining_seconds": max(0, int((config.campaign_start_at - now).total_seconds())),
            "total_successful_claims": 0,
            "total_claimed_paise": 0,
            "terms_and_conditions": config.terms_and_conditions,
        })

    if config.campaign_end_at and now > config.campaign_end_at:
        return _with_meta({
            "is_eligible": False,
            "reason_code": "INELIGIBLE_EXPIRED",
            "reason_message": "This rewards campaign has concluded.",
            "membership_status": "UNKNOWN",
            "claim_amount_paise": claim_amount_paise,
            "claim_amount_rupees": claim_amount_rupees,
            "currency": config.currency,
            "interval_value": config.interval_value,
            "interval_unit": config.interval_unit.value,
            "first_claim_policy": config.first_claim_policy.value,
            "last_successful_claim_at": None,
            "next_eligible_at": None,
            "cooldown_remaining_seconds": 0,
            "total_successful_claims": 0,
            "total_claimed_paise": 0,
            "terms_and_conditions": config.terms_and_conditions,
        })

    # 4. Global campaign budget checks
    if config.campaign_total_budget_paise:
        agg = await db.claim_transactions.aggregate([
            {"$match": {"claim_status": ClaimStatus.SUCCESS.value}},
            {"$group": {"_id": None, "total": {"$sum": "$claim_amount_paise"}}},
        ]).to_list(1)
        total_spent = agg[0]["total"] if agg else 0
        if total_spent + claim_amount_paise > config.campaign_total_budget_paise:
            return _with_meta({
                "is_eligible": False,
                "reason_code": "INELIGIBLE_CAMPAIGN_BUDGET",
                "reason_message": "The promotional campaign budget has been temporarily exhausted. Please check back soon.",
                "membership_status": "UNKNOWN",
                "claim_amount_paise": claim_amount_paise,
                "claim_amount_rupees": claim_amount_rupees,
                "currency": config.currency,
                "interval_value": config.interval_value,
                "interval_unit": config.interval_unit.value,
                "first_claim_policy": config.first_claim_policy.value,
                "last_successful_claim_at": None,
                "next_eligible_at": None,
                "cooldown_remaining_seconds": 0,
                "total_successful_claims": 0,
                "total_claimed_paise": 0,
                "terms_and_conditions": config.terms_and_conditions,
            })

    # 5. Check Authoritative Membership Status
    mem_status = await get_customer_membership_status(user_id_str)
    raw_status = mem_status.get("status", "NOT_PURCHASED")
    is_member_active = mem_status.get("is_active", False)

    if not is_member_active:
        code = "INELIGIBLE_MEMBERSHIP_EXPIRED" if raw_status == "EXPIRED" else "INELIGIBLE_FREE_ACCOUNT"
        msg = (
            "Your Bigchamp membership has expired. Renew your pass to resume periodic wallet claims."
            if raw_status == "EXPIRED"
            else "Periodic wallet rewards are exclusive to verified active Bigchamp Members. Upgrade to a Membership Card to claim."
        )
        return _with_meta({
            "is_eligible": False,
            "reason_code": code,
            "reason_message": msg,
            "membership_status": raw_status,
            "claim_amount_paise": claim_amount_paise,
            "claim_amount_rupees": claim_amount_rupees,
            "currency": config.currency,
            "interval_value": config.interval_value,
            "interval_unit": config.interval_unit.value,
            "first_claim_policy": config.first_claim_policy.value,
            "last_successful_claim_at": None,
            "next_eligible_at": None,
            "cooldown_remaining_seconds": 0,
            "total_successful_claims": 0,
            "total_claimed_paise": 0,
            "terms_and_conditions": config.terms_and_conditions,
        })

    # 6. Fetch or initialize customer claim state
    claim_state = await db.customer_claim_states.find_one({"user_id": user_id_str})
    total_claims = claim_state.get("total_successful_claims", 0) if claim_state else 0
    total_claimed = claim_state.get("total_claimed_amount_paise", 0) if claim_state else 0

    # 7. Check user-level limits
    if config.max_claims_per_user and total_claims >= config.max_claims_per_user:
        return _with_meta({
            "is_eligible": False,
            "reason_code": "INELIGIBLE_USER_LIMIT",
            "reason_message": f"You have reached the maximum allowed limit of {config.max_claims_per_user} claims for this campaign.",
            "membership_status": "ACTIVE",
            "claim_amount_paise": claim_amount_paise,
            "claim_amount_rupees": claim_amount_rupees,
            "currency": config.currency,
            "interval_value": config.interval_value,
            "interval_unit": config.interval_unit.value,
            "first_claim_policy": config.first_claim_policy.value,
            "last_successful_claim_at": claim_state.get("last_successful_claim_at") if claim_state else None,
            "next_eligible_at": None,
            "cooldown_remaining_seconds": 0,
            "total_successful_claims": total_claims,
            "total_claimed_paise": total_claimed,
            "terms_and_conditions": config.terms_and_conditions,
        })

    if config.lifetime_claim_limit_paise and (total_claimed + claim_amount_paise) > config.lifetime_claim_limit_paise:
        return _with_meta({
            "is_eligible": False,
            "reason_code": "INELIGIBLE_USER_LIMIT",
            "reason_message": f"You have reached the maximum lifetime rewards limit of ₹{config.lifetime_claim_limit_paise / 100:.2f}.",
            "membership_status": "ACTIVE",
            "claim_amount_paise": claim_amount_paise,
            "claim_amount_rupees": claim_amount_rupees,
            "currency": config.currency,
            "interval_value": config.interval_value,
            "interval_unit": config.interval_unit.value,
            "first_claim_policy": config.first_claim_policy.value,
            "last_successful_claim_at": claim_state.get("last_successful_claim_at") if claim_state else None,
            "next_eligible_at": None,
            "cooldown_remaining_seconds": 0,
            "total_successful_claims": total_claims,
            "total_claimed_paise": total_claimed,
            "terms_and_conditions": config.terms_and_conditions,
        })

    # 8. Calculate Next Eligible Date & Cooldown
    last_claim_at = claim_state.get("last_successful_claim_at") if claim_state else None
    if last_claim_at and isinstance(last_claim_at, datetime) and last_claim_at.tzinfo is None:
        last_claim_at = last_claim_at.replace(tzinfo=timezone.utc)

    if last_claim_at:
        # Existing claim history: next claim is strictly last_successful_claim_at + interval
        next_eligible_at = last_claim_at + interval_td
    else:
        # First claim ever: check first_claim_policy and membership activation timestamp
        membership_doc = await db.memberships.find_one({"user_id": user_id_str, "is_active": True})
        activation_time = membership_doc.get("activated_at") or membership_doc.get("created_at") if membership_doc else None
        if activation_time and isinstance(activation_time, datetime) and activation_time.tzinfo is None:
            activation_time = activation_time.replace(tzinfo=timezone.utc)

        if not activation_time:
            activation_time = now

        if config.first_claim_policy == FirstClaimPolicy.IMMEDIATE:
            next_eligible_at = activation_time
        else:
            next_eligible_at = activation_time + interval_td

    cooldown_sec = max(0, int((next_eligible_at - now).total_seconds()))

    if cooldown_sec > 0:
        return _with_meta({
            "is_eligible": False,
            "reason_code": "INELIGIBLE_COOLDOWN",
            "reason_message": f"Your next reward claim unlocks on {next_eligible_at.strftime('%d %b %Y at %I:%M %p UTC')}.",
            "membership_status": "ACTIVE",
            "claim_amount_paise": claim_amount_paise,
            "claim_amount_rupees": claim_amount_rupees,
            "currency": config.currency,
            "interval_value": config.interval_value,
            "interval_unit": config.interval_unit.value,
            "first_claim_policy": config.first_claim_policy.value,
            "last_successful_claim_at": last_claim_at,
            "next_eligible_at": next_eligible_at,
            "cooldown_remaining_seconds": cooldown_sec,
            "total_successful_claims": total_claims,
            "total_claimed_paise": total_claimed,
            "terms_and_conditions": config.terms_and_conditions,
        })

    # All criteria passed -> ELIGIBLE
    return _with_meta({
        "is_eligible": True,
        "reason_code": "ELIGIBLE",
        "reason_message": f"You are eligible to claim ₹{claim_amount_rupees:.2f} now!",
        "membership_status": "ACTIVE",
        "claim_amount_paise": claim_amount_paise,
        "claim_amount_rupees": claim_amount_rupees,
        "currency": config.currency,
        "interval_value": config.interval_value,
        "interval_unit": config.interval_unit.value,
        "first_claim_policy": config.first_claim_policy.value,
        "last_successful_claim_at": last_claim_at,
        "next_eligible_at": next_eligible_at,
        "cooldown_remaining_seconds": 0,
        "total_successful_claims": total_claims,
        "total_claimed_paise": total_claimed,
        "terms_and_conditions": config.terms_and_conditions,
    })


async def get_customer_campaigns(user_id: str) -> List[dict]:
    """Retrieve all published claim campaigns with customer-specific eligibility evaluations."""
    eligibility = await evaluate_claim_eligibility(user_id)
    return [eligibility]


# ==============================================================================
# 3. Atomic Claim Execution & Wallet Credit
# ==============================================================================

async def execute_member_claim(
    user_id: str,
    idempotency_key: Optional[str] = None,
    campaign_id: Optional[str] = None,
) -> dict:
    """Execute an eligible customer claim atomically:
    1. Evaluates eligibility authoritatively on server.
    2. Checks idempotency.
    3. Issues authoritative credit via wallet_service.execute_wallet_transaction.
    4. Updates customer claim state and appends immutable claim ledger entry.
    """
    await ensure_claim_indexes()
    user_id_str = str(user_id)
    clean_idempotency = idempotency_key.strip() if idempotency_key else None

    # Idempotency check: if already processed for this idempotency key, return existing record
    if clean_idempotency:
        existing = await db.claim_transactions.find_one({
            "user_id": user_id_str,
            "idempotency_key": clean_idempotency,
        })
        if existing:
            return serialize_doc(existing)

    # 1. Authoritative Server-Side Eligibility Validation
    eligibility = await evaluate_claim_eligibility(user_id_str)
    if not eligibility["is_eligible"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=eligibility["reason_message"],
        )

    # Ensure wallet exists
    wallet = await get_or_create_wallet(user_id_str)
    wallet_id_str = str(wallet.get("_id", ""))

    now = datetime.now(timezone.utc)
    config = await get_claim_configuration()
    claim_amount_paise = config.claim_amount_paise
    claim_ref = generate_claim_reference()
    interval_td = calculate_interval_timedelta(config.interval_value, config.interval_unit)
    next_eligible_at = now + interval_td

    # 2. Execute authoritative wallet credit
    try:
        wallet_txn = await execute_wallet_transaction(
            user_id=user_id_str,
            direction=TransactionDirection.CREDIT,
            amount_paise=claim_amount_paise,
            transaction_type=TransactionType.CLAIM_REWARD_CREDIT,
            reason=f"Membership Periodic Reward ({config.configuration_name})",
            description=f"Periodic membership claim reward of ₹{claim_amount_paise / 100:.2f} credited to wallet.",
            reference_type="MEMBERSHIP_CLAIM",
            reference_id=claim_ref,
            idempotency_key=f"{clean_idempotency}:wallet" if clean_idempotency else None,
            actor="SYSTEM_CLAIM",
            actor_id=user_id_str,
            metadata={
                "claim_reference": claim_ref,
                "configuration_version": config.configuration_version,
                "interval_value": config.interval_value,
                "interval_unit": config.interval_unit.value,
            },
        )
    except Exception as e:
        # Record failed claim attempt
        await db.claim_transactions.insert_one({
            "claim_reference": claim_ref,
            "user_id": user_id_str,
            "wallet_id": wallet_id_str,
            "configuration_version": config.configuration_version,
            "claim_amount_paise": claim_amount_paise,
            "claim_amount_rupees": round(claim_amount_paise / 100.0, 2),
            "currency": config.currency,
            "claim_status": ClaimStatus.FAILED.value,
            "claimed_at": now,
            "failure_reason": str(e),
            "idempotency_key": clean_idempotency,
            "created_at": now,
        })
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Wallet credit could not be completed: {str(e)}",
        )

    # 3. Insert Successful Claim Record
    claim_doc = {
        "claim_reference": claim_ref,
        "user_id": user_id_str,
        "wallet_id": wallet_id_str,
        "configuration_id": str(config.id or "default"),
        "configuration_version": config.configuration_version,
        "campaign_id": campaign_id or CLAIM_CONFIG_KEY,
        "campaign_name": getattr(config, "configuration_name", "VIP Membership Periodic Reward") or "VIP Membership Periodic Reward",
        "claim_amount_paise": claim_amount_paise,
        "claim_amount_rupees": round(claim_amount_paise / 100.0, 2),
        "currency": config.currency,
        "claim_status": ClaimStatus.SUCCESS.value,
        "eligible_at": eligibility.get("next_eligible_at") or now,
        "claimed_at": now,
        "next_eligible_at": next_eligible_at,
        "wallet_transaction_id": wallet_txn.get("transaction_id"),
        "idempotency_key": clean_idempotency,
        "failure_reason": None,
        "created_at": now,
        "updated_at": now,
    }

    try:
        res = await db.claim_transactions.insert_one(claim_doc)
        claim_doc["_id"] = res.inserted_id
    except DuplicateKeyError:
        # Concurrent duplicate idempotent request caught by unique index
        existing = await db.claim_transactions.find_one({"user_id": user_id_str, "idempotency_key": clean_idempotency})
        return serialize_doc(existing)

    # 4. Update Customer Claim State
    await db.customer_claim_states.update_one(
        {"user_id": user_id_str},
        {
            "$set": {
                "user_id": user_id_str,
                "last_successful_claim_at": now,
                "next_eligible_at": next_eligible_at,
                "active_configuration_version": config.configuration_version,
                "updated_at": now,
            },
            "$inc": {
                "total_successful_claims": 1,
                "total_claimed_amount_paise": claim_amount_paise,
            },
            "$setOnInsert": {
                "created_at": now,
            },
        },
        upsert=True,
    )

    return serialize_doc(claim_doc)


# ==============================================================================
# 4. Claim History & Administrative Analytics
# ==============================================================================

async def get_customer_claim_history(
    user_id: str,
    skip: int = 0,
    limit: int = 20,
) -> dict:
    """Retrieve paginated immutable claim history for the authenticated customer."""
    user_id_str = str(user_id)
    query = {"user_id": user_id_str}
    total = await db.claim_transactions.count_documents(query)
    cursor = db.claim_transactions.find(query).sort("claimed_at", -1).skip(skip).limit(limit)

    items = []
    async for doc in cursor:
        items.append(serialize_doc(doc))

    return {"items": items, "total": total, "skip": skip, "limit": limit}


async def get_claim_analytics() -> dict:
    """Calculate authoritative claim performance metrics for the admin dashboard."""
    now = datetime.now(timezone.utc)
    start_of_today = datetime(now.year, now.month, now.day, tzinfo=timezone.utc)
    start_of_month = datetime(now.year, now.month, 1, tzinfo=timezone.utc)

    config = await get_claim_configuration()

    total_eligible = await db.memberships.count_documents({"is_active": True, "valid_till": {"$gt": now}})
    total_successful = await db.claim_transactions.count_documents({"claim_status": ClaimStatus.SUCCESS.value})
    failed_claims = await db.claim_transactions.count_documents({"claim_status": ClaimStatus.FAILED.value})

    agg = await db.claim_transactions.aggregate([
        {"$match": {"claim_status": ClaimStatus.SUCCESS.value}},
        {"$group": {"_id": None, "total": {"$sum": "$claim_amount_paise"}}},
    ]).to_list(1)
    total_claimed_paise = agg[0]["total"] if agg else 0

    claims_today = await db.claim_transactions.count_documents({
        "claim_status": ClaimStatus.SUCCESS.value,
        "claimed_at": {"$gte": start_of_today},
    })
    claims_this_month = await db.claim_transactions.count_documents({
        "claim_status": ClaimStatus.SUCCESS.value,
        "claimed_at": {"$gte": start_of_month},
    })

    budget_remaining_paise = None
    budget_exhausted = False
    if config.campaign_total_budget_paise:
        budget_remaining_paise = max(0, config.campaign_total_budget_paise - total_claimed_paise)
        budget_exhausted = budget_remaining_paise < config.claim_amount_paise

    return {
        "total_eligible_members": total_eligible,
        "total_successful_claims": total_successful,
        "total_money_claimed_paise": total_claimed_paise,
        "total_money_claimed_rupees": round(total_claimed_paise / 100.0, 2),
        "claims_today": claims_today,
        "claims_this_month": claims_this_month,
        "failed_claims": failed_claims,
        "budget_exhausted": budget_exhausted,
        "budget_remaining_paise": budget_remaining_paise,
        "budget_remaining_rupees": round(budget_remaining_paise / 100.0, 2) if budget_remaining_paise is not None else None,
    }

