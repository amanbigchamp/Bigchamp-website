"""Async & sync Redis cache helpers with graceful in-memory fallback."""
import json
from typing import Any, Optional
from app.core.config import settings

try:
    import redis.asyncio as aioredis
    import redis as sync_redis
except ImportError:  # pragma: no cover
    aioredis = None
    sync_redis = None

_async_client = None
_sync_client = None


def get_async_redis():
    global _async_client
    if aioredis is None or not settings.REDIS_URL:
        return None
    if _async_client is None:
        try:
            _async_client = aioredis.from_url(
                settings.REDIS_URL,
                encoding="utf-8",
                decode_responses=True,
                socket_connect_timeout=1.0,
                socket_timeout=1.0,
            )
        except Exception:
            return None
    return _async_client


def get_sync_redis():
    global _sync_client
    if sync_redis is None or not settings.REDIS_URL:
        return None
    if _sync_client is None:
        try:
            _sync_client = sync_redis.from_url(
                settings.REDIS_URL,
                encoding="utf-8",
                decode_responses=True,
                socket_connect_timeout=0.5,
                socket_timeout=0.5,
            )
        except Exception:
            return None
    return _sync_client


async def cache_get(key: str) -> Optional[Any]:
    r = get_async_redis()
    if not r:
        return None
    try:
        raw = await r.get(key)
        return json.loads(raw) if raw else None
    except Exception:
        return None


async def cache_set(key: str, value: Any, ttl_seconds: int = 45) -> None:
    r = get_async_redis()
    if not r:
        return
    try:
        await r.set(key, json.dumps(value, default=str), ex=ttl_seconds)
    except Exception:
        pass


async def cache_delete(*keys: str) -> None:
    r = get_async_redis()
    if not r or not keys:
        return
    try:
        await r.delete(*keys)
    except Exception:
        pass
