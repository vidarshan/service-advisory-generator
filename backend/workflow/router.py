from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from pydantic import BaseModel

from backend.workflow import config, service
from backend.workflow.limits import rate_limit
from backend.workflow.service import WorkflowError

router = APIRouter()
DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"


class Decision(BaseModel):
    actor: str
    comment: Optional[str] = None


def _guard(fn, *args, **kwargs):
    try:
        return fn(*args, **kwargs)
    except WorkflowError as e:
        raise HTTPException(status_code=e.status, detail=str(e))


async def _read(file: UploadFile | None) -> bytes | None:
    if file is None:
        return None
    data = await file.read(config.MAX_UPLOAD_BYTES + 1)  # never buffer more than the limit
    return data


@router.get("/workflow/config")
def workflow_config():
    return {"teams": config.TEAMS, "employeeList": config.EMPLOYEE_LIST, "studentList": config.STUDENT_LIST}


@router.post("/advisories", status_code=201, dependencies=[Depends(rate_limit)])
async def submit(author_email: str = Form(...), file: UploadFile = File(...)):
    data = await _read(file)
    aid = _guard(service.submit, file.filename or "", data, author_email)
    return {"id": aid}


@router.get("/advisories")
def list_advisories():
    return service.list_advisories()


@router.get("/advisories/{aid}")
def get_advisory(aid: int):
    return _guard(service.get_detail, aid)


@router.post("/advisories/{aid}/review", dependencies=[Depends(rate_limit)])
async def review(aid: int, team: str = Form(...), comment: Optional[str] = Form(None),
                 file: Optional[UploadFile] = File(None)):
    data = await _read(file)
    _guard(service.review, aid, team, comment, data, file.filename if file else None)
    return service.get_detail(aid)


@router.post("/advisories/{aid}/approve", dependencies=[Depends(rate_limit)])
def approve(aid: int, body: Decision):
    _guard(service.decide, aid, True, body.actor, body.comment)
    return service.get_detail(aid)


@router.post("/advisories/{aid}/reject", dependencies=[Depends(rate_limit)])
def reject(aid: int, body: Decision):
    _guard(service.decide, aid, False, body.actor, body.comment)
    return service.get_detail(aid)


@router.get("/advisories/{aid}/download")
def download(aid: int, version: Optional[int] = None):
    path, filename = _guard(service.version_path, aid, version)
    stem = filename[:-5] if filename.lower().endswith(".docx") else filename
    suffix = f"_v{version}" if version else ""
    return FileResponse(path, media_type=DOCX, filename=f"{stem}{suffix}.docx")


@router.get("/outbox")
def outbox(to: Optional[str] = None):
    return service.list_outbox(to)
