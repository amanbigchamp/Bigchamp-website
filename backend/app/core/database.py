from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

# Create Motor client with a 15-second selection timeout for robust Atlas TLS handshake
client = AsyncIOMotorClient(
    settings.MONGO_URI,
    serverSelectionTimeoutMS=15000,
)

db = client[settings.MONGO_DB_NAME]


def get_db():
    """Return the MongoDB database instance."""
    return db


async def close_db():
    """Gracefully close the Motor client connection on shutdown."""
    client.close()
