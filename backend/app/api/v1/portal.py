"""Apki Bari Aspirant Portal profile & admin management endpoints."""
from datetime import date, datetime, timezone
import re
from typing import Optional
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from app.core.database import db
from app.core.dependencies import get_current_admin, get_current_user

router = APIRouter(prefix="/portal", tags=["portal"])


def compute_age_and_category(dob_str: Optional[str]) -> tuple[Optional[int], Optional[str]]:
    """Compute exact age in years and U12/U14/U17/U19/U23/Senior category from DOB."""
    if not dob_str or not str(dob_str).strip():
        return None, None
    raw = str(dob_str).strip()
    parsed = None
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y"):
        try:
            parsed = datetime.strptime(raw[:10], fmt).date()
            break
        except ValueError:
            continue
    if not parsed:
        return None, None

    today = date.today()
    age = today.year - parsed.year - ((today.month, today.day) < (parsed.month, parsed.day))
    if age < 0:
        return None, None
    if age < 12:
        cat = "U12"
    elif age < 14:
        cat = "U14"
    elif age < 17:
        cat = "U17"
    elif age < 19:
        cat = "U19"
    elif age < 23:
        cat = "U23"
    else:
        cat = "Senior (23+)"
    return age, cat


class PortalProfileUpsertRequest(BaseModel):
    full_name: Optional[str] = Field(None, max_length=120)
    mobile: Optional[str] = Field(None, max_length=20)
    dob: str = Field(..., min_length=8, max_length=20)
    live_photo: Optional[str] = Field(None, max_length=2_000_000)

    # Location
    state: str = Field(..., min_length=2, max_length=80)
    district: str = Field(..., min_length=2, max_length=80)
    pincode: str = Field(..., min_length=4, max_length=12)

    # Progressive Aspirant Track
    track: str = Field(..., description="ARMY | ATHLETE | STUDENT")
    gender: str = Field(..., description="BOYS | GIRLS")
    sub_track: str = Field(..., min_length=2, max_length=80)
    sport_role: Optional[str] = Field(default="", max_length=80)

    # Education & Background
    qualification: str = Field(..., min_length=2, max_length=80)
    institution: str = Field(..., min_length=2, max_length=150)
    current_class: str = Field(..., min_length=1, max_length=60)
    passing_year: str = Field(..., min_length=2, max_length=20)

    # Journey & Goals
    achievements: Optional[str] = Field(default="", max_length=1500)
    current_activity: Optional[str] = Field(default="", max_length=500)
    future_goal: str = Field(..., min_length=2, max_length=500)


def _serialize_profile(doc: dict) -> dict:
    out = dict(doc)
    if "_id" in out:
        out["id"] = str(out.pop("_id"))
    return out


@router.get("/profile", summary="Get current user's Apki Bari aspirant profile")
async def get_portal_profile(current_user: dict = Depends(get_current_user)):
    uid = current_user["id"]
    existing = await db.portal_profiles.find_one({"user_id": uid})
    membership = await db.memberships.find_one({"user_id": uid})

    if existing:
        age, age_cat = compute_age_and_category(existing.get("dob"))
        data = _serialize_profile(existing)
        if age is not None:
            data["age"] = age
            data["age_category"] = age_cat
        data["profile_completed"] = bool(existing.get("profile_completed", True))
        return data

    dob = (membership or {}).get("dob") or current_user.get("dob") or ""
    age, age_cat = compute_age_and_category(dob)
    return {
        "user_id": uid,
        "card_number": (membership or {}).get("card_number") or current_user.get("membership_card_number") or "",
        "full_name": current_user.get("full_name") or "",
        "email": current_user.get("email") or "",
        "mobile": current_user.get("mobile") or "",
        "dob": dob,
        "age": age,
        "age_category": age_cat,
        "live_photo": (membership or {}).get("live_photo") or current_user.get("live_photo") or "",
        "state": "",
        "district": "",
        "pincode": "",
        "track": "",
        "gender": "",
        "sub_track": "",
        "sport_role": "",
        "qualification": "",
        "institution": "",
        "current_class": "",
        "passing_year": "",
        "achievements": "",
        "current_activity": "",
        "future_goal": "",
        "profile_completed": False,
    }


@router.put("/profile", summary="Save or update complete Apki Bari aspirant profile")
async def upsert_portal_profile(
    payload: PortalProfileUpsertRequest,
    current_user: dict = Depends(get_current_user),
):
    uid = current_user["id"]
    membership = await db.memberships.find_one({"user_id": uid})
    card_number = (membership or {}).get("card_number") or current_user.get("membership_card_number") or ""

    age, age_cat = compute_age_and_category(payload.dob)
    if age is None:
        raise HTTPException(status_code=400, detail="Please enter a valid Date of Birth (YYYY-MM-DD).")

    track_upper = payload.track.strip().upper()
    if track_upper not in ("ARMY", "ATHLETE", "STUDENT"):
        raise HTTPException(status_code=400, detail="Track must be ARMY, ATHLETE, or STUDENT.")

    gender_upper = payload.gender.strip().upper()
    if gender_upper not in ("BOYS", "GIRLS"):
        raise HTTPException(status_code=400, detail="Gender must be BOYS or GIRLS.")

    now = datetime.now(timezone.utc)
    full_name = (payload.full_name or current_user.get("full_name") or "").strip()
    mobile = (payload.mobile or current_user.get("mobile") or "").strip()
    live_photo = (
        payload.live_photo
        or (membership or {}).get("live_photo")
        or current_user.get("live_photo")
        or ""
    )

    doc = {
        "user_id": uid,
        "card_number": card_number,
        "full_name": full_name,
        "email": current_user.get("email") or "",
        "mobile": mobile,
        "dob": payload.dob.strip(),
        "age": age,
        "age_category": age_cat,
        "live_photo": live_photo,
        "state": payload.state.strip(),
        "district": payload.district.strip(),
        "pincode": payload.pincode.strip(),
        "track": track_upper,
        "gender": gender_upper,
        "sub_track": payload.sub_track.strip(),
        "sport_role": (payload.sport_role or "").strip(),
        "qualification": payload.qualification.strip(),
        "institution": payload.institution.strip(),
        "current_class": payload.current_class.strip(),
        "passing_year": payload.passing_year.strip(),
        "achievements": (payload.achievements or "").strip(),
        "current_activity": (payload.current_activity or "").strip(),
        "future_goal": payload.future_goal.strip(),
        "profile_completed": True,
        "updated_at": now,
    }

    existing = await db.portal_profiles.find_one({"user_id": uid})
    if existing:
        await db.portal_profiles.update_one({"_id": existing["_id"]}, {"$set": doc})
    else:
        doc["created_at"] = now
        await db.portal_profiles.insert_one(doc)

    # Keep user & membership DOB/photo in sync
    user_updates = {"dob": payload.dob.strip(), "updated_at": now}
    if full_name:
        user_updates["full_name"] = full_name
    if mobile:
        user_updates["mobile"] = mobile
    if live_photo:
        user_updates["live_photo"] = live_photo
    if ObjectId.is_valid(uid):
        await db.users.update_one({"_id": ObjectId(uid)}, {"$set": user_updates})
    if membership:
        mem_updates = {"dob": payload.dob.strip()}
        if live_photo:
            mem_updates["live_photo"] = live_photo
        await db.memberships.update_one({"_id": membership["_id"]}, {"$set": mem_updates})

    saved = await db.portal_profiles.find_one({"user_id": uid})
    return _serialize_profile(saved)


@router.get("/admin/profiles", summary="List & filter Apki Bari aspirant profiles (Admin)")
async def admin_list_portal_profiles(
    search: Optional[str] = Query(None),
    track: Optional[str] = Query(None),
    sub_track: Optional[str] = Query(None),
    gender: Optional[str] = Query(None),
    age_category: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    district: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_admin: dict = Depends(get_current_admin),
):
    query = {}
    if track and track.upper() != "ALL":
        query["track"] = track.upper()
    if sub_track and sub_track.upper() != "ALL":
        query["sub_track"] = {"$regex": f"^{re.escape(sub_track.strip())}$", "$options": "i"}
    if gender and gender.upper() != "ALL":
        query["gender"] = gender.upper()
    if age_category and age_category.upper() != "ALL":
        query["age_category"] = age_category
    if state and state.upper() != "ALL":
        query["state"] = {"$regex": f"^{re.escape(state.strip())}$", "$options": "i"}
    if district and district.upper() != "ALL":
        query["district"] = {"$regex": f"^{re.escape(district.strip())}$", "$options": "i"}
    if search and search.strip():
        rx = {"$regex": re.escape(search.strip()), "$options": "i"}
        query["$or"] = [
            {"full_name": rx},
            {"card_number": rx},
            {"email": rx},
            {"mobile": rx},
            {"institution": rx},
            {"district": rx},
            {"state": rx},
        ]

    total = await db.portal_profiles.count_documents(query)
    cursor = db.portal_profiles.find(query).sort([("updated_at", -1)]).skip(skip).limit(limit)
    items = [_serialize_profile(doc) async for doc in cursor]

    # Build auto-grouped summary stats across all portal profiles
    all_cursor = db.portal_profiles.find({}, {
        "track": 1,
        "gender": 1,
        "age_category": 1,
        "state": 1,
        "district": 1,
        "sub_track": 1,
    })
    by_track = {}
    by_gender = {}
    by_age_category = {}
    by_state_district = {}
    total_all = 0
    async for d in all_cursor:
        total_all += 1
        t = d.get("track") or "OTHER"
        g = d.get("gender") or "OTHER"
        ac = d.get("age_category") or "N/A"
        st = d.get("state") or "Unknown"
        dt = d.get("district") or "Unknown"
        by_track[t] = by_track.get(t, 0) + 1
        by_gender[g] = by_gender.get(g, 0) + 1
        by_age_category[ac] = by_age_category.get(ac, 0) + 1
        sd_key = f"{st} — {dt}"
        by_state_district[sd_key] = by_state_district.get(sd_key, 0) + 1

    top_locations = sorted(by_state_district.items(), key=lambda x: x[1], reverse=True)[:12]

    return {
        "total": total,
        "items": items,
        "stats": {
            "total_profiles": total_all,
            "by_track": by_track,
            "by_gender": by_gender,
            "by_age_category": by_age_category,
            "top_locations": [{"label": k, "count": v} for k, v in top_locations],
        },
    }


# ==============================================================================
# SUPPORTED ACHIEVERS / CHAMPIONS WE SUPPORTED (ADMIN + PUBLIC PORTAL)
# ==============================================================================


class AchieverPayload(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    track: str = Field("ATHLETE", max_length=32)  # ARMY | ATHLETE | STUDENT
    achievement: str = Field(..., min_length=2, max_length=160)
    support_given: str = Field("", max_length=200)
    location: str = Field("", max_length=120)
    year: str = Field("2026", max_length=16)
    photo_url: Optional[str] = None
    story: str = Field("", max_length=600)
    featured: bool = False
    active: bool = True


def _serialize_achiever(doc: dict) -> dict:
    return {
        "id": str(doc["_id"]),
        "name": doc.get("name", ""),
        "track": (doc.get("track") or "ATHLETE").upper(),
        "achievement": doc.get("achievement", ""),
        "support_given": doc.get("support_given", ""),
        "location": doc.get("location", ""),
        "year": doc.get("year", ""),
        "photo_url": doc.get("photo_url") or "",
        "story": doc.get("story", ""),
        "featured": bool(doc.get("featured", False)),
        "active": bool(doc.get("active", True)),
        "created_at": doc["created_at"].isoformat() if doc.get("created_at") else None,
        "updated_at": doc["updated_at"].isoformat() if doc.get("updated_at") else None,
    }


async def _ensure_sample_achievers_seeded():
    """Seed initial sample achievers once if collection is completely empty (editable/deletable from Admin)."""
    if await db.portal_achievers.count_documents({}) > 0:
        return
    already_seeded = await db.settings.find_one({"key": "portal_achievers_seeded"})
    if already_seeded:
        return
    now = datetime.now(timezone.utc)
    samples = [
        {
            "name": "Vikram Singh Rathore",
            "track": "ARMY",
            "achievement": "NDA & Agniveer Merit Selection",
            "support_given": "Running Kit + Sports Physio + Training Grant",
            "location": "Sikar, Rajasthan",
            "year": "2026",
            "photo_url": "",
            "story": "Bigchamp's running shoes and ankle physio recovery sessions helped me clear the 1600m physical test in 4:48.",
            "featured": True,
            "active": True,
            "created_at": now,
            "updated_at": now,
            "created_by": "SYSTEM_SEED",
        },
        {
            "name": "Priya Choudhary",
            "track": "ATHLETE",
            "achievement": "National Junior 400m Gold Medalist",
            "support_given": "Match-Grade Gear + Recovery Physio",
            "location": "Rohtak, Haryana",
            "year": "2026",
            "photo_url": "",
            "story": "Consistent physio support before the state and national trials kept me injury-free throughout the season.",
            "featured": False,
            "active": True,
            "created_at": now,
            "updated_at": now,
            "created_by": "SYSTEM_SEED",
        },
        {
            "name": "Aman Kumar Verma",
            "track": "STUDENT",
            "achievement": "UPSC CDS Written & SSB Recommended",
            "support_given": "Aapki Bari Scholarship + Study Support",
            "location": "Prayagraj, UP",
            "year": "2026",
            "photo_url": "",
            "story": "The scholarship wallet and structured aspirant community kept my preparation focused without financial stress.",
            "featured": False,
            "active": True,
            "created_at": now,
            "updated_at": now,
            "created_by": "SYSTEM_SEED",
        },
        {
            "name": "Harpreet Kaur Gill",
            "track": "ATHLETE",
            "achievement": "All-India University Boxing Silver",
            "support_given": "Training Equipment + Physio Care",
            "location": "Patiala, Punjab",
            "year": "2025",
            "photo_url": "",
            "story": "From affordable tournament gear to shoulder rehab, Aapki Bari stood behind me at every camp.",
            "featured": False,
            "active": True,
            "created_at": now,
            "updated_at": now,
            "created_by": "SYSTEM_SEED",
        },
    ]
    await db.portal_achievers.insert_many(samples)
    await db.settings.update_one(
        {"key": "portal_achievers_seeded"},
        {"$set": {"key": "portal_achievers_seeded", "value": True, "created_at": now}},
        upsert=True,
    )


@router.get("/achievers", summary="Public list of supported achievers for Aapki Bari Portal")
async def list_public_achievers(
    track: Optional[str] = Query(None, description="ARMY | ATHLETE | STUDENT"),
    limit: int = Query(100, ge=1, le=200),
):
    await _ensure_sample_achievers_seeded()
    query = {"active": True}
    if track and track.upper() in ("ARMY", "ATHLETE", "STUDENT"):
        query["track"] = track.upper()
    cursor = db.portal_achievers.find(query).sort([("featured", -1), ("created_at", -1)]).limit(limit)
    items = [_serialize_achiever(doc) async for doc in cursor]
    return {"items": items, "total": len(items)}


@router.get("/admin/achievers", summary="Admin list all supported achievers")
async def admin_list_achievers(
    track: Optional[str] = Query(None),
    admin: dict = Depends(get_current_admin),
):
    await _ensure_sample_achievers_seeded()
    query = {}
    if track and track.upper() in ("ARMY", "ATHLETE", "STUDENT"):
        query["track"] = track.upper()
    cursor = db.portal_achievers.find(query).sort([("featured", -1), ("created_at", -1)])
    items = [_serialize_achiever(doc) async for doc in cursor]
    return {"items": items, "total": len(items)}


@router.post("/admin/achievers", summary="Admin create supported achiever")
async def admin_create_achiever(
    payload: AchieverPayload,
    admin: dict = Depends(get_current_admin),
):
    now = datetime.now(timezone.utc)
    track_val = payload.track.strip().upper()
    if track_val not in ("ARMY", "ATHLETE", "STUDENT"):
        track_val = "ATHLETE"
    doc = {
        "name": payload.name.strip(),
        "track": track_val,
        "achievement": payload.achievement.strip(),
        "support_given": payload.support_given.strip(),
        "location": payload.location.strip(),
        "year": payload.year.strip(),
        "photo_url": payload.photo_url,
        "story": payload.story.strip(),
        "featured": payload.featured,
        "active": payload.active,
        "created_at": now,
        "updated_at": now,
        "created_by": admin.get("email", "admin"),
    }
    res = await db.portal_achievers.insert_one(doc)
    doc["_id"] = res.inserted_id
    return _serialize_achiever(doc)


@router.put("/admin/achievers/{achiever_id}", summary="Admin update supported achiever")
async def admin_update_achiever(
    achiever_id: str,
    payload: AchieverPayload,
    admin: dict = Depends(get_current_admin),
):
    try:
        oid = ObjectId(achiever_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid achiever ID")

    track_val = payload.track.strip().upper()
    if track_val not in ("ARMY", "ATHLETE", "STUDENT"):
        track_val = "ATHLETE"
    updates = {
        "name": payload.name.strip(),
        "track": track_val,
        "achievement": payload.achievement.strip(),
        "support_given": payload.support_given.strip(),
        "location": payload.location.strip(),
        "year": payload.year.strip(),
        "photo_url": payload.photo_url,
        "story": payload.story.strip(),
        "featured": payload.featured,
        "active": payload.active,
        "updated_at": datetime.now(timezone.utc),
    }
    res = await db.portal_achievers.find_one_and_update(
        {"_id": oid},
        {"$set": updates},
        return_document=True,
    )
    if not res:
        raise HTTPException(status_code=404, detail="Achiever not found")
    return _serialize_achiever(res)


@router.delete("/admin/achievers/{achiever_id}", summary="Admin delete supported achiever")
async def admin_delete_achiever(
    achiever_id: str,
    admin: dict = Depends(get_current_admin),
):
    try:
        oid = ObjectId(achiever_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid achiever ID")
    res = await db.portal_achievers.delete_one({"_id": oid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Achiever not found")
    return {"deleted": True, "id": achiever_id}
