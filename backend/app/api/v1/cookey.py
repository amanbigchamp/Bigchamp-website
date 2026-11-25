"""FastAPI Customer and Admin Endpoints for the Cookey Token & Lucky Draw System."""
from typing import Optional
from fastapi import APIRouter, Depends, Query, status

from app.core.dependencies import get_current_user, get_optional_current_user, get_current_admin
from app.schemas.cookey_schema import (
    CookeyRoundResponse,
    CustomerActiveCookeyResponse,
    CookeyPurchaseRequest,
    CookeyPurchaseResponse,
    CookeyPaymentInitiateRequest,
    CookeyPaymentInitiateResponse,
    CookeyPaymentVerifyRequest,
    CookeyRoundCreateRequest,
    CookeyRoundUpdateRequest,
    CookeyDeclareWinnersRequest,
)
from app.services.cookey_service import (
    get_active_cookey_context,
    purchase_cookey_token,
    initiate_cookey_payment,
    verify_cookey_payment,
    get_customer_cookey_history,
    list_cookey_rounds_admin,
    create_cookey_round_admin,
    update_cookey_round_admin,
    toggle_cookey_round_live_admin,
    get_round_participants_admin,
    declare_round_winners_admin,
)

customer_router = APIRouter(prefix="/cookey", tags=["Cookey Token & Lucky Draw"])
admin_router = APIRouter(prefix="/admin/cookey", tags=["Admin Cookey & Lucky Draw"])


# ==============================================================================
# Customer Endpoints
# ==============================================================================

@customer_router.get("/active", response_model=CustomerActiveCookeyResponse, summary="Get active/live Cookey round and user eligibility")
async def get_active_cookey(
    current_user: Optional[dict] = Depends(get_optional_current_user),
):
    """Returns currently live or latest Cookey draw, whether user holds membership, and purchase state."""
    user_id = str(current_user["id"]) if current_user else None
    return await get_active_cookey_context(user_id=user_id)


@customer_router.post("/initiate", response_model=CookeyPaymentInitiateResponse, summary="Initiate Razorpay order for Cookey token purchase")
async def initiate_purchase(
    payload: CookeyPaymentInitiateRequest,
    current_user: dict = Depends(get_current_user),
):
    """Initiates an authentic Razorpay order for member Cookey purchase."""
    user_id = str(current_user["id"])
    return await initiate_cookey_payment(user_id=user_id, req=payload)


@customer_router.post("/verify-payment", response_model=CookeyPurchaseResponse, status_code=status.HTTP_201_CREATED, summary="Cryptographically verify Razorpay payment and mint Cookey token")
async def verify_payment(
    payload: CookeyPaymentVerifyRequest,
    current_user: dict = Depends(get_current_user),
):
    """Verifies Razorpay HMAC signature and confirms ticket token."""
    user_id = str(current_user["id"])
    return await verify_cookey_payment(user_id=user_id, req=payload)


@customer_router.post("/purchase", response_model=CookeyPurchaseResponse, status_code=status.HTTP_201_CREATED, summary="Purchase Cookey token (1 per account, members only)")
async def buy_cookey(
    payload: CookeyPurchaseRequest,
    current_user: dict = Depends(get_current_user),
):
    """Purchases Cookey token for the live round. Strictly 1 per account, active VIP members only."""
    user_id = str(current_user["id"])
    return await purchase_cookey_token(user_id=user_id, req=payload)


@customer_router.get("/my-tickets", summary="Get customer's purchased Cookey tokens")
async def get_my_tickets(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
):
    """Retrieve all Cookey tokens ever purchased by authenticated customer."""
    user_id = str(current_user["id"])
    return await get_customer_cookey_history(user_id=user_id, skip=skip, limit=limit)


# ==============================================================================
# Admin Endpoints
# ==============================================================================

@admin_router.get("/rounds", summary="List all Cookey rounds with metrics (Admin)")
async def admin_list_rounds(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_admin: dict = Depends(get_current_admin),
):
    """Admin inspects all prospective, live, and historical Cookey rounds."""
    return await list_cookey_rounds_admin(skip=skip, limit=limit)


@admin_router.post("/rounds", response_model=CookeyRoundResponse, status_code=status.HTTP_201_CREATED, summary="Create new Cookey round (Admin)")
async def admin_create_round(
    payload: CookeyRoundCreateRequest,
    current_admin: dict = Depends(get_current_admin),
):
    """Create a new Cookey round with configurable token price and terms."""
    admin_email = current_admin.get("email", "admin")
    return await create_cookey_round_admin(req=payload, admin_email=admin_email)


@admin_router.put("/rounds/{round_id}", response_model=CookeyRoundResponse, summary="Update round details (Admin)")
async def admin_update_round(
    round_id: str,
    payload: CookeyRoundUpdateRequest,
    current_admin: dict = Depends(get_current_admin),
):
    """Update title, price, or description for a Cookey round."""
    admin_email = current_admin.get("email", "admin")
    return await update_cookey_round_admin(round_id=round_id, req=payload, admin_email=admin_email)


@admin_router.post("/rounds/{round_id}/toggle-live", response_model=CookeyRoundResponse, summary="Toggle round LIVE / CLOSED (Admin)")
async def admin_toggle_round_live(
    round_id: str,
    target_live: Optional[bool] = Query(None),
    current_admin: dict = Depends(get_current_admin),
):
    """Instantly toggle round between LIVE (selling tickets) and CLOSED."""
    admin_email = current_admin.get("email", "admin")
    return await toggle_cookey_round_live_admin(round_id=round_id, admin_email=admin_email, target_live=target_live)


@admin_router.get("/rounds/{round_id}/participants", summary="View all buyers in round (Admin)")
async def admin_get_participants(
    round_id: str,
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_admin: dict = Depends(get_current_admin),
):
    """View paginated list of all member athletes who bought a Cookey in this round."""
    return await get_round_participants_admin(round_id=round_id, search=search, skip=skip, limit=limit)


@admin_router.post("/rounds/{round_id}/declare-winners", response_model=CookeyRoundResponse, summary="Select winners & disburse wallet prizes (Admin)")
async def admin_declare_winners(
    round_id: str,
    payload: CookeyDeclareWinnersRequest,
    current_admin: dict = Depends(get_current_admin),
):
    """Select 1, 2, or N winners (Random or Manual) and automatically disburse cash to winners' wallets."""
    admin_email = current_admin.get("email", "admin")
    return await declare_round_winners_admin(round_id=round_id, req=payload, admin_email=admin_email)
