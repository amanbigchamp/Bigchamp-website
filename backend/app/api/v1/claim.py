"""Customer & Admin endpoints for Membership-Based Periodic Wallet Claim System."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.database import db
from app.core.dependencies import get_current_user, get_current_admin
from app.schemas.claim_schema import (
    ClaimConfigurationSchema,
    UpdateClaimConfigurationRequest,
    ToggleClaimProgramRequest,
    CustomerClaimEligibilityResponse,
    ExecuteClaimRequest,
    CustomerClaimRecordResponse,
    CustomerClaimHistoryResponse,
    ClaimAnalyticsResponse,
)
from app.services.claim_service import (
    get_claim_configuration,
    update_claim_configuration,
    evaluate_claim_eligibility,
    get_customer_campaigns,
    execute_member_claim,
    get_customer_claim_history,
    get_claim_analytics,
    serialize_doc,
    _to_object_id,
)

customer_router = APIRouter(prefix="/wallet/claim", tags=["Customer Wallet Claim"])
admin_router = APIRouter(prefix="/admin/wallet/claim", tags=["Admin Wallet Claim"])


# ==============================================================================
# Customer Endpoints
# ==============================================================================

@customer_router.get("/campaigns", response_model=List[CustomerClaimEligibilityResponse], summary="List published claim programs and customer eligibility")
async def list_published_claim_campaigns(
    current_user: dict = Depends(get_current_user),
):
    """Retrieve all admin-configured claim campaigns with customer-specific eligibility evaluations."""
    user_id = str(current_user["id"])
    return await get_customer_campaigns(user_id)


@customer_router.get("/eligibility", response_model=CustomerClaimEligibilityResponse, summary="Check periodic reward claim eligibility")
async def check_claim_eligibility(
    current_user: dict = Depends(get_current_user),
):
    """Authoritative server-side evaluation of customer's claim eligibility, cooldown, and reward amount."""
    user_id = str(current_user["id"])
    result = await evaluate_claim_eligibility(user_id)
    return result


@customer_router.post("", response_model=CustomerClaimRecordResponse, status_code=status.HTTP_201_CREATED, summary="Execute eligible wallet reward claim")
async def claim_periodic_reward(
    payload: Optional[ExecuteClaimRequest] = None,
    current_user: dict = Depends(get_current_user),
):
    """Atomically executes an eligible periodic claim, credits wallet, and records immutable transaction."""
    user_id = str(current_user["id"])
    idempotency_key = payload.idempotency_key if payload else None
    campaign_id = payload.campaign_id if payload else None
    result = await execute_member_claim(user_id=user_id, idempotency_key=idempotency_key, campaign_id=campaign_id)
    return result


@customer_router.get("/history", response_model=CustomerClaimHistoryResponse, summary="List authenticated customer's claim history")
async def list_claim_history(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
):
    """Retrieve paginated immutable claim history for the authenticated customer."""
    user_id = str(current_user["id"])
    result = await get_customer_claim_history(user_id=user_id, skip=skip, limit=limit)
    return result


# ==============================================================================
# Admin Endpoints
# ==============================================================================

@admin_router.get("/config", response_model=ClaimConfigurationSchema, summary="Get dynamic claim configuration (Admin)")
async def admin_get_claim_config(
    current_admin: dict = Depends(get_current_admin),
):
    """Retrieve authoritative claim configuration including intervals, amounts, and budget limits."""
    return await get_claim_configuration()


@admin_router.put("/config", response_model=ClaimConfigurationSchema, summary="Update dynamic claim configuration (Admin)")
async def admin_update_claim_config(
    payload: UpdateClaimConfigurationRequest,
    current_admin: dict = Depends(get_current_admin),
):
    """Update claim configuration with monotonic version increment and audit logging."""
    admin_email = current_admin.get("email", "admin")
    return await update_claim_configuration(payload, admin_email=admin_email)


@admin_router.post("/toggle", response_model=ClaimConfigurationSchema, summary="Quick toggle periodic claim program on/off (Admin)")
async def admin_toggle_claim_config(
    payload: Optional[ToggleClaimProgramRequest] = None,
    current_admin: dict = Depends(get_current_admin),
):
    """Instant authoritative on/off toggle for periodic claims with immediate persistence and audit log."""
    admin_email = current_admin.get("email", "admin")
    current = await get_claim_configuration()
    target_state = payload.enabled if (payload and payload.enabled is not None) else (not current.enabled)
    reason = payload.reason if (payload and payload.reason) else f"Admin {'activated' if target_state else 'paused'} periodic claims program"
    
    req = UpdateClaimConfigurationRequest(
        enabled=target_state,
        change_reason=reason,
    )
    return await update_claim_configuration(req, admin_email=admin_email)


@admin_router.get("/analytics", response_model=ClaimAnalyticsResponse, summary="Get claim performance & budget analytics (Admin)")
async def admin_get_claim_analytics(
    current_admin: dict = Depends(get_current_admin),
):
    """Retrieve real-time claim metrics and liability tracking."""
    return await get_claim_analytics()


@admin_router.get("/transactions", summary="List all member claim transactions (Admin)")
async def admin_list_claim_transactions(
    user_id: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_admin: dict = Depends(get_current_admin),
):
    """Admin table of member claim ledger transactions with filters and customer search."""
    query = {}
    if user_id:
        query["user_id"] = user_id
    if status_filter and status_filter.upper() != "ALL":
        query["claim_status"] = status_filter.upper()

    total = await db.claim_transactions.count_documents(query)
    cursor = db.claim_transactions.find(query).sort("claimed_at", -1).skip(skip).limit(limit)

    items = []
    async for doc in cursor:
        uid = doc.get("user_id")
        user = await db.users.find_one({"_id": _to_object_id(uid)}) if uid else None
        doc_serialized = serialize_doc(doc)
        doc_serialized["customer_name"] = user.get("full_name") if user else "Customer"
        doc_serialized["customer_email"] = user.get("email") if user else None
        items.append(doc_serialized)

    return {"items": items, "total": total, "skip": skip, "limit": limit}


@admin_router.get("/customers", summary="List members claim states and eligibility (Admin)")
async def admin_list_customer_claim_states(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_admin: dict = Depends(get_current_admin),
):
    """Directory of member claim states, last claim timestamps, and next eligible unlock times."""
    total = await db.customer_claim_states.count_documents({})
    cursor = db.customer_claim_states.find({}).sort("last_successful_claim_at", -1).skip(skip).limit(limit)

    items = []
    async for state in cursor:
        uid = state.get("user_id")
        user = await db.users.find_one({"_id": _to_object_id(uid)}) if uid else None
        wallet = await db.wallets.find_one({"user_id": uid}) if uid else None
        mem = await db.memberships.find_one({"user_id": uid, "is_active": True}) if uid else None

        items.append({
            "user_id": uid,
            "customer_name": user.get("full_name") if user else "Customer",
            "customer_email": user.get("email") if user else None,
            "membership_card": mem.get("card_number") if mem else "NONE",
            "wallet_balance_inr": round(wallet.get("balance_paise", 0) / 100.0, 2) if wallet else 0.0,
            "total_successful_claims": state.get("total_successful_claims", 0),
            "total_claimed_inr": round(state.get("total_claimed_amount_paise", 0) / 100.0, 2),
            "last_successful_claim_at": state.get("last_successful_claim_at"),
            "next_eligible_at": state.get("next_eligible_at"),
        })

    return {"items": items, "total": total, "skip": skip, "limit": limit}

