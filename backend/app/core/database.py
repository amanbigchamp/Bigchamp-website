from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

# Create Motor client with production connection pooling and 15s Atlas TLS selection timeout
client = AsyncIOMotorClient(
    settings.MONGO_URI,
    serverSelectionTimeoutMS=15000,
    maxPoolSize=200,
    minPoolSize=10,
    maxIdleTimeMS=45000,
    retryWrites=True,
)

db = client[settings.MONGO_DB_NAME]


def get_db():
    """Return the MongoDB database instance."""
    return db


async def ensure_performance_indexes():
    """Ensure high-traffic compound indexes exist (idempotent, non-fatal)."""
    try:
        await db.products.create_index([("active", 1), ("category", 1), ("featured", -1)])
        await db.stays_medical.create_index([("active", 1), ("type", 1), ("created_at", -1)])
        await db.orders.create_index([("user_id", 1), ("created_at", -1)])
        await db.coupons.create_index([("active", 1), ("code", 1)])
    except Exception:
        pass


async def close_db():
    """Gracefully close the Motor client connection on shutdown."""
    client.close()
