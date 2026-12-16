"""Abuse protection for the public demo: per-client rate limit (in memory, single instance)."""
import os
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

_hits: dict[str, deque] = defaultdict(deque)
WINDOW_SECONDS = 60


def reset_limits() -> None:
    _hits.clear()


def client_ip(request: Request) -> str:
    # Fly.io (and most proxies) put the real client address in a header
    fwd = request.headers.get("fly-client-ip") or request.headers.get("x-forwarded-for", "").split(",")[0].strip()
    return fwd or (request.client.host if request.client else "unknown")


def rate_limit(request: Request) -> None:
    """FastAPI dependency. RATE_LIMIT_PER_MIN=0 disables the limit."""
    limit = int(os.getenv("RATE_LIMIT_PER_MIN", "30"))
    if limit <= 0:
        return
    now = time.monotonic()
    q = _hits[client_ip(request)]
    while q and now - q[0] > WINDOW_SECONDS:
        q.popleft()
    if len(q) >= limit:
        raise HTTPException(status_code=429, detail="Too many requests - please slow down.")
    q.append(now)
