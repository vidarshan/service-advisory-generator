"""Workflow state machine: SUBMITTED -> IN_REVIEW -> FINAL_CHECK -> APPROVED | REJECTED."""
import io
import os
import shutil
import zipfile
from datetime import datetime, timedelta, timezone

from backend.workflow import config, db, emails, notifier
from backend.workflow.filename import parse_filename

IN_REVIEW, FINAL_CHECK, APPROVED, REJECTED = "IN_REVIEW", "FINAL_CHECK", "APPROVED", "REJECTED"


class WorkflowError(Exception):
    def __init__(self, message: str, status: int = 400):
        super().__init__(message)
        self.status = status


def validate_docx(data: bytes) -> None:
    if not data or len(data) > config.MAX_UPLOAD_BYTES:
        raise WorkflowError(f"File must be between 1 byte and {config.MAX_UPLOAD_BYTES // 1000} KB", 413)
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            names = z.namelist()
    except zipfile.BadZipFile:
        raise WorkflowError("Not a valid .docx file")
    if "word/document.xml" not in names:
        raise WorkflowError("Not a valid .docx file")
    if any("vbaProject" in n for n in names):
        raise WorkflowError("Macro-enabled documents are not accepted")


def _event(conn, aid: int, actor: str, kind: str, message: str) -> None:
    conn.execute("INSERT INTO events (advisory_id, at, actor, kind, message) VALUES (?,?,?,?,?)",
                 (aid, db.now(), actor, kind, message))


def _touch(conn, aid: int, **fields) -> None:
    fields["updated_at"] = db.now()
    sets = ", ".join(f"{k}=?" for k in fields)
    conn.execute(f"UPDATE advisories SET {sets} WHERE id=?", (*fields.values(), aid))


def _get(conn, aid: int):
    row = conn.execute("SELECT * FROM advisories WHERE id=?", (aid,)).fetchone()
    if not row:
        raise WorkflowError("Advisory not found", 404)
    return row


def _store_version(conn, aid: int, data: bytes, actor: str, note: str) -> int:
    n = conn.execute("SELECT COALESCE(MAX(n),0)+1 FROM versions WHERE advisory_id=?", (aid,)).fetchone()[0]
    folder = db.data_dir() / "files" / str(aid)
    folder.mkdir(parents=True, exist_ok=True)
    (folder / f"v{n}.docx").write_bytes(data)
    conn.execute("INSERT INTO versions (advisory_id, n, uploaded_by, note, created_at) VALUES (?,?,?,?,?)",
                 (aid, n, actor, note, db.now()))
    return n


def _purge_oldest(conn) -> None:
    """Keep the demo bounded: drop the oldest advisories beyond MAX_ADVISORIES (0 = unlimited)."""
    cap = int(os.getenv("MAX_ADVISORIES", "50"))
    if cap <= 0:
        return
    old = conn.execute("SELECT id FROM advisories ORDER BY id DESC LIMIT -1 OFFSET ?", (cap,)).fetchall()
    for r in old:
        conn.execute("DELETE FROM outbox WHERE advisory_id=?", (r["id"],))
        conn.execute("DELETE FROM advisories WHERE id=?", (r["id"],))
        shutil.rmtree(db.data_dir() / "files" / str(r["id"]), ignore_errors=True)


def submit(filename: str, data: bytes, author_email: str) -> int:
    if not author_email or "@" not in author_email:
        raise WorkflowError("A valid author email is required")
    if not filename.lower().endswith(".docx"):
        raise WorkflowError("Only .docx files are accepted")
    validate_docx(data)
    try:
        p = parse_filename(filename)
    except ValueError as e:
        raise WorkflowError(str(e))

    teams = [] if p.skip_approval else config.required_teams(p.external)
    hours = config.SAME_DAY_HOURS if p.same_day else config.NEXT_DAY_HOURS
    due = (datetime.now(timezone.utc) + timedelta(hours=hours)).isoformat(timespec="seconds")
    status = FINAL_CHECK if p.skip_approval else IN_REVIEW

    with db.connect() as conn:
        cur = conn.execute(
            "INSERT INTO advisories (filename,title,service_type,external,skip_approval,same_day,author_email,"
            "status,created_at,updated_at,due_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            (filename, p.title, p.service_type, p.external, p.skip_approval, p.same_day, author_email.lower(),
             status, db.now(), db.now(), None if p.skip_approval else due))
        aid = cur.lastrowid
        _store_version(conn, aid, data, author_email, "Initial submission")
        _event(conn, aid, author_email, "submitted", f"Submitted {filename}")
        _purge_oldest(conn)
        a = _get(conn, aid)
        subj, body = emails.workflow_started(a, teams)
        notifier.send(conn, aid, a["author_email"], subj, body)
        for t in teams:
            conn.execute("INSERT INTO reviews (advisory_id, team) VALUES (?,?)", (aid, t))
            subj, body = emails.review_requested(a, t)
            notifier.send(conn, aid, config.TEAMS[t]["email"], subj, body)
        if teams:
            _event(conn, aid, "system", "in_review", "Review requested from " + ", ".join(config.TEAMS[t]["name"] for t in teams))
        else:
            _event(conn, aid, "system", "final_check", "Approval skipped by author - moved to final check")
            subj, body = emails.final_check(a)
            notifier.send(conn, aid, a["author_email"], subj, body)
        return aid


def review(aid: int, team: str, comment: str | None, data: bytes | None, filename: str | None) -> None:
    if team not in config.TEAMS:
        raise WorkflowError("Unknown team")
    if data is not None:
        validate_docx(data)
    with db.connect() as conn:
        a = _get(conn, aid)
        if a["status"] != IN_REVIEW:
            raise WorkflowError("Advisory is not in review", 409)
        r = conn.execute("SELECT * FROM reviews WHERE advisory_id=? AND team=?", (aid, team)).fetchone()
        if not r:
            raise WorkflowError("This team is not a reviewer for this advisory", 403)
        if r["done"]:
            raise WorkflowError("This team has already completed its review", 409)
        actor = config.TEAMS[team]["name"]
        if data is not None:
            n = _store_version(conn, aid, data, actor, "Reviewed copy with tracked changes")
            _event(conn, aid, actor, "upload", f"Uploaded revised document (v{n})")
        conn.execute("UPDATE reviews SET done=1, comment=?, done_at=? WHERE advisory_id=? AND team=?",
                     (comment, db.now(), aid, team))
        _event(conn, aid, actor, "review_done", comment or "Review completed")
        _touch(conn, aid)
        remaining = conn.execute("SELECT COUNT(*) FROM reviews WHERE advisory_id=? AND done=0", (aid,)).fetchone()[0]
        if remaining == 0:
            _touch(conn, aid, status=FINAL_CHECK)
            _event(conn, aid, "system", "final_check", "All teams finished - final check requested")
            subj, body = emails.final_check(a)
            notifier.send(conn, aid, a["author_email"], subj, body)


def decide(aid: int, approve: bool, actor: str, comment: str | None) -> None:
    with db.connect() as conn:
        a = _get(conn, aid)
        if a["author_email"] != (actor or "").lower():
            raise WorkflowError("Only the author can approve or reject", 403)
        if a["status"] != FINAL_CHECK:
            raise WorkflowError("Advisory is not awaiting final check", 409)
        status = APPROVED if approve else REJECTED
        _touch(conn, aid, status=status)
        _event(conn, aid, actor, status.lower(), comment or status.capitalize())
        subj, body = emails.decision(a, approve, comment)
        notifier.send(conn, aid, a["author_email"], subj, body)
        if approve:
            subj, body = emails.publish_notice(a)
            for to in [config.EMPLOYEE_LIST] + ([config.STUDENT_LIST] if a["external"] else []):
                notifier.send(conn, aid, to, subj, body)
            _event(conn, aid, "system", "distributed", "Approved notice sent to distribution lists")


def send_overdue_reminders() -> int:
    """Remind teams that haven't reviewed after the due time (once per advisory)."""
    count = 0
    with db.connect() as conn:
        rows = conn.execute("SELECT * FROM advisories WHERE status=? AND reminder_sent=0 AND due_at < ?",
                            (IN_REVIEW, db.now())).fetchall()
        for a in rows:
            for r in conn.execute("SELECT team FROM reviews WHERE advisory_id=? AND done=0", (a["id"],)):
                subj, body = emails.review_reminder(a, r["team"])
                notifier.send(conn, a["id"], config.TEAMS[r["team"]]["email"], subj, body)
                count += 1
            conn.execute("UPDATE advisories SET reminder_sent=1 WHERE id=?", (a["id"],))
            _event(conn, a["id"], "system", "reminder", "Overdue review reminder sent")
    return count


def _public(a) -> dict:
    d = dict(a)
    for k in ("external", "skip_approval", "same_day", "reminder_sent"):
        d[k] = bool(d[k])
    return d


def list_advisories() -> list[dict]:
    with db.connect() as conn:
        out = []
        for r in conn.execute("SELECT * FROM advisories ORDER BY id DESC").fetchall():
            a = _public(r)
            a["pending_teams"] = [x["team"] for x in conn.execute(
                "SELECT team FROM reviews WHERE advisory_id=? AND done=0", (a["id"],))]
            out.append(a)
        return out


def get_detail(aid: int) -> dict:
    with db.connect() as conn:
        a = _public(_get(conn, aid))
        a["reviews"] = [{**dict(r), "done": bool(r["done"]), "name": config.TEAMS[r["team"]]["name"]}
                        for r in conn.execute("SELECT * FROM reviews WHERE advisory_id=?", (aid,))]
        a["versions"] = [dict(r) for r in conn.execute("SELECT * FROM versions WHERE advisory_id=? ORDER BY n", (aid,))]
        a["events"] = [dict(r) for r in conn.execute("SELECT * FROM events WHERE advisory_id=? ORDER BY id", (aid,))]
        return a


def version_path(aid: int, n: int | None):
    with db.connect() as conn:
        a = _get(conn, aid)
        if n is None:
            n = conn.execute("SELECT MAX(n) FROM versions WHERE advisory_id=?", (aid,)).fetchone()[0]
        if not conn.execute("SELECT 1 FROM versions WHERE advisory_id=? AND n=?", (aid, n)).fetchone():
            raise WorkflowError("Version not found", 404)
    return db.data_dir() / "files" / str(aid) / f"v{n}.docx", a["filename"]


def list_outbox(to: str | None = None) -> list[dict]:
    with db.connect() as conn:
        if to:
            rows = conn.execute("SELECT * FROM outbox WHERE to_addr=? ORDER BY id DESC", (to,))
        else:
            rows = conn.execute("SELECT * FROM outbox ORDER BY id DESC LIMIT 200")
        return [dict(r) for r in rows]
