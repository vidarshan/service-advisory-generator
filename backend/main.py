# Load a DOCX file template from HTML markup and replace placeholders with content.
# Written in Python using FastAPI, Pydantic, and python-docx.
import os
import logging
from pathlib import Path
from fastapi import Depends, FastAPI, HTTPException
from dotenv import load_dotenv
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse

import asyncio
from contextlib import asynccontextmanager

from backend.workflow import db as workflow_db, service as workflow_service
from backend.workflow.limits import rate_limit
from backend.workflow.router import router as workflow_router
from backend.workflow.demo import router as demo_router
from backend.utilities.html_to_docx import html_to_docx
from backend.utilities.document_content import DocumentContent
from backend.utilities.generate_file_content import generate_file_content
from backend.utilities.replace_placeholders_in_object import replace_placeholders_in_object

# load environm ent variables from .env file
load_dotenv()

# Initialize FastAPI application
DEMO_MODE = os.getenv("DEMO_MODE", "0") == "1"
RESET_HOUR_UTC = int(os.getenv("DEMO_RESET_HOUR_UTC", "3"))


async def _reminder_loop():
    while True:
        await asyncio.sleep(60)
        try:
            workflow_service.send_overdue_reminders()
        except Exception:
            logging.exception("Reminder job failed")


async def _nightly_reset_loop():
    """Public demo: restore the seed data once a day so it is always in a known state."""
    from datetime import datetime, timezone
    from backend.seed import reset_and_seed
    last = datetime.now(timezone.utc).date()
    while True:
        await asyncio.sleep(300)
        now = datetime.now(timezone.utc)
        if now.hour == RESET_HOUR_UTC and now.date() != last:
            try:
                reset_and_seed()
                last = now.date()
                logging.info("Demo data reset")
            except Exception:
                logging.exception("Demo reset failed")


@asynccontextmanager
async def lifespan(_app):
    workflow_db.init_db()
    tasks = [asyncio.create_task(_reminder_loop())]
    if DEMO_MODE:
        from backend.seed import seed
        if not workflow_service.list_advisories():
            seed()
        tasks.append(asyncio.create_task(_nightly_reset_loop()))
    yield
    for t in tasks:
        t.cancel()


app = FastAPI(lifespan=lifespan)
app.include_router(workflow_router)
app.include_router(demo_router)

# Get FE URL
frontendUrl = os.getenv("FRONTEND_URL", "http://localhost:3000")

# handle CORS for the application
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontendUrl],  # the configured frontend origin
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+" if os.getenv("ENV", "production").lower() != "production" else None,  # any local dev port
    allow_credentials=False, # Disable credentials for security reasons
    allow_methods=["GET", "POST"],  # no PUT/DELETE needed
    allow_headers=["Content-Type"],  # Allow only Content-Type (others not needed and also for security reasons)
)

BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "templates"

# skip dist check in development
env = os.getenv("ENV", "production").lower()

if env == "production":
    frontend_path = Path(__file__).resolve().parent.parent / "frontend" / "dist"

    # serve built files if they exist, otherwise fall back to index.html so client-side routes survive a refresh
    @app.get("/servicealerts/{full_path:path}")
    async def spa_router(full_path: str):
        candidate = (frontend_path / full_path).resolve()
        if full_path and candidate.is_file() and frontend_path.resolve() in candidate.parents:
            return FileResponse(candidate)
        if "." in full_path.rsplit("/", 1)[-1]:  # a missing file (js/css/img), not a client-side route
            raise HTTPException(status_code=404)
        return FileResponse(frontend_path / "index.html")

# defining the route to generate the DOCX file
# and the entry point to the backend application
@app.post("/generate-docx", dependencies=[Depends(rate_limit)])
def generate_docx(content: DocumentContent):
    try:
        template_path = BASE_DIR / "docx_file" / "service_advisory_template.docx"
        docx_stream = html_to_docx(str(template_path), content)
        # generate the DOCX file and return it as a streaming response
        return StreamingResponse(
            docx_stream,
            media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            headers={"Content-Disposition": f"attachment; filename={content.filename}.docx"},
        )
    except Exception:
        logging.exception("Failed to generate document")
        return JSONResponse(status_code=500, content={"error": "Could not generate the document."})

# defining the route to list the uploaded files
# this will be used to list the files in the templates directory
@app.get("/templates")
def list_files():
    if not UPLOAD_DIR.exists():
        return {"files": []}
    files = [f.name.replace("_", " ").replace(".txt","") for f in UPLOAD_DIR.iterdir() if f.is_file()]
    content = [generate_file_content(f.name, UPLOAD_DIR) for f in UPLOAD_DIR.iterdir() if f.is_file()]
    processed_content = [replace_placeholders_in_object(c) for c in content]
    
    return dict(zip(files, processed_content))

# liveness probe for the hosting platform
@app.get("/healthz")
def healthz():
    return {"status": "ok"}


# test route to see if the API is running
@app.get("/")
def read_root():
    if env == "production":  # the hosted demo: send visitors to the app
        return RedirectResponse("/servicealerts/")
    return {"msg": "Running"}