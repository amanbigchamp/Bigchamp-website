from datetime import datetime, timezone
from typing import List, Optional
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from app.core.database import db
from app.core.dependencies import get_current_admin
from app.core.cache import cache_get, cache_set, cache_delete

router = APIRouter(prefix="/stays-medical", tags=["stays-medical"])


class StayMedicalCreateRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=150)
    type: str = Field(default="STAY", description="STAY or MEDICAL")
    tag: Optional[str] = Field(default="", max_length=60)
    price_rupees: int = Field(..., ge=0)
    duration_label: Optional[str] = Field(default="", max_length=80)
    location: Optional[str] = Field(default="", max_length=120)
    image: Optional[str] = Field(default="", max_length=1000)
    features: List[str] = Field(default_factory=list)
    description: Optional[str] = Field(default="", max_length=2000)
    active: bool = Field(default=True)


class StayMedicalUpdateRequest(BaseModel):
    title: Optional[str] = Field(None, min_length=2, max_length=150)
    type: Optional[str] = None
    tag: Optional[str] = Field(None, max_length=60)
    price_rupees: Optional[int] = Field(None, ge=0)
    duration_label: Optional[str] = Field(None, max_length=80)
    location: Optional[str] = Field(None, max_length=120)
    image: Optional[str] = Field(None, max_length=1000)
    features: Optional[List[str]] = None
    description: Optional[str] = Field(None, max_length=2000)
    active: Optional[bool] = None


def serialize_doc(doc: dict) -> dict:
    if not doc:
        return doc
    doc = dict(doc)
    doc["id"] = str(doc.get("_id", ""))
    if "_id" in doc:
        doc["_id"] = str(doc["_id"])
    return doc


@router.get("", summary="List Stay & Medical listings")
async def list_stays_medical(
    include_inactive: bool = Query(False, description="Include inactive items (for Admin)"),
    type: Optional[str] = Query(None, description="Filter by STAY or MEDICAL"),
):
    cache_key = None
    if not include_inactive and not type:
        cache_key = "stays_medical:public:all"
        cached = await cache_get(cache_key)
        if cached is not None:
            return cached

    query = {}
    if not include_inactive:
        query["active"] = True
    if type and type.upper() in ("STAY", "MEDICAL"):
        query["type"] = type.upper()

    cursor = db.stays_medical.find(query).sort("created_at", -1)
    items = []
    async for doc in cursor:
        items.append(serialize_doc(doc))
    if cache_key:
        await cache_set(cache_key, items, ttl_seconds=60)
    return items


@router.post("", status_code=status.HTTP_201_CREATED, summary="Create Stay & Medical listing (Admin)")
async def create_stay_medical(
    payload: StayMedicalCreateRequest,
    current_admin: dict = Depends(get_current_admin),
):
    item_type = payload.type.strip().upper()
    if item_type not in ("STAY", "MEDICAL"):
        item_type = "STAY"

    now = datetime.now(timezone.utc)
    doc = {
        "title": payload.title.strip(),
        "type": item_type,
        "tag": (payload.tag or "").strip() or ("STAY" if item_type == "STAY" else "MEDICAL CARE"),
        "price_rupees": payload.price_rupees,
        "duration_label": (payload.duration_label or "").strip(),
        "location": (payload.location or "").strip(),
        "image": (payload.image or "").strip(),
        "features": [f.strip() for f in payload.features if f and f.strip()],
        "description": (payload.description or "").strip(),
        "active": payload.active,
        "created_at": now,
        "updated_at": now,
        "created_by": current_admin.get("email", "admin"),
    }
    res = await db.stays_medical.insert_one(doc)
    doc["_id"] = str(res.inserted_id)
    doc["id"] = str(res.inserted_id)
    await cache_delete("stays_medical:public:all")
    return doc


@router.put("/{item_id}", summary="Update Stay & Medical listing (Admin)")
async def update_stay_medical(
    item_id: str,
    payload: StayMedicalUpdateRequest,
    current_admin: dict = Depends(get_current_admin),
):
    if not ObjectId.is_valid(item_id):
        raise HTTPException(status_code=400, detail="Invalid listing ID")

    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if "type" in updates:
        t = updates["type"].strip().upper()
        updates["type"] = t if t in ("STAY", "MEDICAL") else "STAY"
    if "features" in updates:
        updates["features"] = [f.strip() for f in updates["features"] if f and f.strip()]
    if not updates:
        raise HTTPException(status_code=400, detail="No update fields provided")

    updates["updated_at"] = datetime.now(timezone.utc)
    updates["updated_by"] = current_admin.get("email", "admin")

    doc = await db.stays_medical.find_one_and_update(
        {"_id": ObjectId(item_id)},
        {"$set": updates},
        return_document=True,
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Listing not found")
    await cache_delete("stays_medical:public:all")
    return serialize_doc(doc)


@router.delete("/{item_id}", summary="Delete Stay & Medical listing (Admin)")
async def delete_stay_medical(
    item_id: str,
    current_admin: dict = Depends(get_current_admin),
):
    if not ObjectId.is_valid(item_id):
        raise HTTPException(status_code=400, detail="Invalid listing ID")
    res = await db.stays_medical.delete_one({"_id": ObjectId(item_id)})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Listing not found")
    await cache_delete("stays_medical:public:all")
    return {"deleted": True, "id": item_id}
