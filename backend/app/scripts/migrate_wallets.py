"""Idempotent wallet backfill and migration script.
Safely scans all customer records in db.users and guarantees every user has an active wallet in db.wallets.
"""
import asyncio
import os
import sys
from datetime import datetime, timezone

# Ensure project root in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from app.core.database import db
from app.services.wallet_service import get_or_create_wallet, ensure_wallet_indexes


async def run_wallet_backfill():
    print("=" * 60)
    print("BIGCHAMP Customer Wallet Migration & Backfill")
    print("=" * 60)

    await ensure_wallet_indexes()

    total_users = await db.users.count_documents({})
    print(f"Total customers in database: {total_users}")

    cursor = db.users.find({}, {"_id": 1, "full_name": 1, "email": 1, "mobile": 1})
    created_count = 0
    existing_count = 0

    async for user in cursor:
        uid = str(user["_id"])
        existing = await db.wallets.find_one({"user_id": uid})
        if existing:
            existing_count += 1
        else:
            w = await get_or_create_wallet(uid)
            created_count += 1
            print(f"Created wallet for user {uid} ({user.get('email') or user.get('mobile') or user.get('full_name')})")

    print(f"\nMigration complete:")
    print(f"  - Existing wallets verified: {existing_count}")
    print(f"  - Missing wallets created:   {created_count}")
    print(f"  - Total active wallets:      {existing_count + created_count}")
    print("=" * 60)


if __name__ == "__main__":
    asyncio.run(run_wallet_backfill())

