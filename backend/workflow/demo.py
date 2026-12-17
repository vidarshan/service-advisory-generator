"""Demo helpers for the hosted demo: reset the data, or start a sample advisory for the guided scenario.

Only available when DEMO_MODE=1 or ENV=development; otherwise every route answers 404.
"""
import os
import time

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from backend.workflow import service
from backend.workflow.limits import rate_limit

RESET_COOLDOWN_SECONDS = 15
_last_reset = 0.0

router = APIRouter(prefix="/demo")


def demo_enabled() -> bool:
    return os.getenv("DEMO_MODE", "0") == "1" or os.getenv("ENV", "production").lower() == "development"


def _require_demo() -> None:
    if not demo_enabled():
        raise HTTPException(status_code=404)


class ScenarioRequest(BaseModel):
    author_email: str


@router.get("/config")
def config():
    return {"enabled": demo_enabled()}


@router.post("/reset", dependencies=[Depends(_require_demo), Depends(rate_limit)])
def reset():
    global _last_reset
    wait = RESET_COOLDOWN_SECONDS - (time.monotonic() - _last_reset)
    if wait > 0:
        raise HTTPException(status_code=429, detail=f"Demo data was just reset - try again in {int(wait) + 1}s.")
    from backend.seed import reset_and_seed  # imported lazily: seed pulls in the Word engine
    reset_and_seed()
    _last_reset = time.monotonic()
    return {"ok": True}


@router.post("/scenario", dependencies=[Depends(_require_demo), Depends(rate_limit)], status_code=201)
def scenario(body: ScenarioRequest):
    """Create a student-facing sample advisory (all three teams must review it)."""
    from backend.seed import make_doc
    name = "SAlert_100_guidedDemoWifiOutage"
    data = make_doc("Guided demo - Wi-Fi outage", "Alert", True, "Wi-Fi",
                    "Wi-Fi is unavailable on campus while a switch is replaced.", name)
    try:
        aid = service.submit(f"{name}.docx", data, body.author_email)
    except service.WorkflowError as e:
        raise HTTPException(status_code=e.status, detail=str(e))
    return {"id": aid}
