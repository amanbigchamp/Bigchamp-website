"""Distributed Redis rate limiting utility with automatic in-memory fallback."""
from collections import defaultdict
from datetime import datetime, timedelta
from fastapi import HTTPException
from app.core.config import settings
from app.core.cache import get_sync_redis

# Fallback in-memory store when Redis is unavailable
_store: dict[str, list[datetime]] = defaultdict(list)


def check_rate_limit(key: str, max_requests: int, window_seconds: int):
    """Check rate limit for a given key.
    Uses Redis INCR+EXPIRE for multi-worker consistency, falling back to in-memory store.
    """
    if settings.ENV == "development":
        max_requests = max(max_requests, 60)

    r = get_sync_redis()
    if r is not None:
        try:
            redis_key = f"rl:{key}"
            count = r.incr(redis_key)
            if count == 1:
                r.expire(redis_key, window_seconds)
            if count > max_requests:
                raise HTTPException(
                    status_code=429,
                    detail=f"Too many requests. Try again after {window_seconds}s.",
                )
            return
        except HTTPException:
            raise
        except Exception:
            # Fall back to in-memory if Redis is temporarily unreachable
            pass

    now = datetime.now()
    window_start = now - timedelta(seconds=window_seconds)
    _store[key] = [t for t in _store[key] if t > window_start]
    if len(_store[key]) >= max_requests:
        raise HTTPException(
            status_code=429,
            detail=f"Too many requests. Try again after {window_seconds}s.",
        )
    _store[key].append(now)


def reset_rate_limits():
    """Helper for testing: reset in-memory rate limit store."""
    _store.clear()
