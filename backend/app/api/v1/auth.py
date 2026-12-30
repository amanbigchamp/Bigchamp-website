"""Customer authentication endpoints: OTP, registration, login, and tokens."""
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from app.core.config import settings
from app.core.database import db
from app.core.dependencies import get_current_user
from app.core.rate_limit import check_rate_limit
from app.core.security import create_access_token, create_refresh_token
from app.schemas.auth_schema import (
    LoginRequest,
    MessageResponse,
    OtpResponse,
    RefreshTokenRequest,
    RegisterRequest,
    ResetPasswordRequest,
    SendOtpRequest,
    TokenResponse,
    UserResponse,
    VerifyOtpRequest,
)
from app.services import auth_service, otp_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/send-otp", response_model=OtpResponse, summary="Send one-time password")
async def send_otp(request: SendOtpRequest):
    """Generate and dispatch an OTP to a mobile number or email address.
    Rate limited to 3 requests per 5 minutes per identifier.
    In development mode, returns the mock_otp/dev_otp directly in response.
    """
    check_rate_limit(f"send_otp:{request.identifier}", max_requests=3, window_seconds=300)
    result = await auth_service.send_otp(request.identifier, request.purpose.value)
    return OtpResponse(
        message=result["message"],
        expires_in_seconds=result["expires_in_seconds"],
        mock_otp=result.get("mock_otp"),
        dev_otp=result.get("dev_otp"),
    )


@router.post("/verify-otp", response_model=MessageResponse, summary="Verify one-time password")
async def verify_otp(request: VerifyOtpRequest):
    """Verify an OTP code for a specified identifier and purpose.
    Rate limited to 10 attempts per 5 minutes.
    """
    check_rate_limit(f"verify_otp:{request.identifier}", max_requests=10, window_seconds=300)
    try:
        await otp_service.verify_otp(request.identifier, request.otp, request.purpose.value)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    return MessageResponse(message="OTP verified")


@router.post("/reset-password", response_model=MessageResponse, summary="Reset customer password")
async def reset_password(request: ResetPasswordRequest):
    """Reset customer password using verified OTP or direct OTP validation.
    Rate limited to 5 attempts per 5 minutes per identifier.
    """
    check_rate_limit(f"reset_password:{request.identifier}", max_requests=5, window_seconds=300)
    result = await auth_service.reset_password(request)
    return MessageResponse(message=result["message"])


@router.post("/register", response_model=TokenResponse, summary="Register customer account")
async def register(request: RegisterRequest):
    """Register a new customer account. Requires prior OTP verification within 10 minutes.
    Automatically creates a zero-balance wallet and returns JWT tokens.
    """
    result = await auth_service.register_user(request)
    return TokenResponse(**result)


@router.post("/login", response_model=TokenResponse, summary="Customer login")
async def login(request: LoginRequest):
    """Authenticate customer via email or mobile number and password.
    Rate limited to 5 attempts per 5 minutes per identifier.
    """
    check_rate_limit(f"login:{request.identifier}", max_requests=5, window_seconds=300)
    result = await auth_service.login(request.identifier, request.password)
    return TokenResponse(**result)


@router.post("/refresh", response_model=TokenResponse, summary="Refresh access token")
async def refresh_token(request: RefreshTokenRequest):
    """Exchange a valid refresh token for a newly signed access token."""
    result = await auth_service.refresh_access_token(request.refresh_token)
    return TokenResponse(**result)


@router.get("/me", response_model=UserResponse, summary="Get current user profile")
async def get_me(current_user: dict = Depends(get_current_user)):
    """Retrieve the authenticated customer's profile."""
    return UserResponse(**current_user)


class MemberCardOtpRequest(BaseModel):
    card_number: str = Field(..., min_length=3, max_length=60)


class MemberCardVerifyRequest(BaseModel):
    card_number: str = Field(..., min_length=3, max_length=60)
    otp: str = Field(..., min_length=4, max_length=10)


def _mask_email(email: str) -> str:
    if "@" not in email:
        return email
    local, domain = email.split("@", 1)
    if len(local) <= 2:
        masked_local = local[0] + "*"
    else:
        masked_local = local[:2] + "*" * min(5, len(local) - 2)
    return f"{masked_local}@{domain}"


async def _find_member_by_card(card_number: str):
    clean_card = card_number.strip().upper()
    membership = await db.memberships.find_one({"card_number": clean_card})
    if not membership:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Membership card '{clean_card}' not found.",
        )
    uid = membership.get("user_id")
    user = None
    if uid and ObjectId.is_valid(str(uid)):
        user = await db.users.find_one({"_id": ObjectId(str(uid))})
    if not user and uid:
        user = await db.users.find_one({"id": str(uid)})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Member account linked to this card was not found.",
        )
    return clean_card, membership, user


@router.post("/member-card/send-otp", summary="Send login OTP to member's registered email via Membership Card No.")
async def send_member_card_otp(payload: MemberCardOtpRequest):
    check_rate_limit(f"member_card_otp:{payload.card_number.strip().upper()}", max_requests=5, window_seconds=300)
    clean_card, membership, user = await _find_member_by_card(payload.card_number)
    email = (user.get("email") or "").strip()
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No email address is linked to this membership card.",
        )
    otp = await otp_service.generate_and_store_otp(email, "LOGIN")
    resp = {
        "message": f"OTP sent to {_mask_email(email)}",
        "masked_email": _mask_email(email),
        "card_number": clean_card,
        "expires_in_seconds": otp_service.OTP_TTL_SECONDS,
    }
    if settings.ENV == "development":
        resp["dev_otp"] = otp
    return resp


@router.post("/member-card/verify-login", response_model=TokenResponse, summary="Verify Email OTP and sign in with Membership Card No.")
async def verify_member_card_login(payload: MemberCardVerifyRequest):
    check_rate_limit(f"member_card_verify:{payload.card_number.strip().upper()}", max_requests=10, window_seconds=300)
    clean_card, membership, user = await _find_member_by_card(payload.card_number)
    email = (user.get("email") or "").strip()
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No email address is linked to this membership card.",
        )
    try:
        await otp_service.verify_otp(email, payload.otp.strip(), "LOGIN")
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    user_id = str(user.get("_id"))
    access_token = create_access_token({"sub": user_id, "role": "USER"})
    refresh_token = create_refresh_token({"sub": user_id, "role": "USER"})

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        has_membership=True,
        user={
            "id": user_id,
            "email": email,
            "mobile": user.get("mobile"),
            "full_name": user.get("full_name") or user.get("name"),
            "role": user.get("role", "USER"),
            "has_membership": True,
            "membership_status": membership.get("status", "ACTIVE"),
            "card_number": clean_card,
            "dob": user.get("dob"),
            "live_photo": user.get("live_photo"),
        },
    )


@router.post("/logout", response_model=MessageResponse, summary="Logout session")
async def logout(current_user: dict = Depends(get_current_user)):
    """Log out currently authenticated user (stateless session termination)."""
    return MessageResponse(message="Logged out successfully")
