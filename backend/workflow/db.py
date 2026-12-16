import os
import shutil
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path


def data_dir() -> Path:
    return Path(os.getenv("SAPP_DATA_DIR", Path(__file__).resolve().parent.parent / "data"))


def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


SCHEMA = """
CREATE TABLE IF NOT EXISTS advisories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    title TEXT NOT NULL,
    service_type TEXT NOT NULL,
    external INTEGER NOT NULL,
    skip_approval INTEGER NOT NULL,
    same_day INTEGER NOT NULL,
    author_email TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    due_at TEXT,
    reminder_sent INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reviews (
    advisory_id INTEGER NOT NULL REFERENCES advisories(id) ON DELETE CASCADE,
    team TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    comment TEXT,
    done_at TEXT,
    PRIMARY KEY (advisory_id, team)
);
CREATE TABLE IF NOT EXISTS versions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    advisory_id INTEGER NOT NULL REFERENCES advisories(id) ON DELETE CASCADE,
    n INTEGER NOT NULL,
    uploaded_by TEXT NOT NULL,
    note TEXT,
    created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    advisory_id INTEGER NOT NULL REFERENCES advisories(id) ON DELETE CASCADE,
    at TEXT NOT NULL,
    actor TEXT NOT NULL,
    kind TEXT NOT NULL,
    message TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS outbox (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    advisory_id INTEGER,
    to_addr TEXT NOT NULL,
    subject TEXT NOT NULL,
    body_html TEXT NOT NULL,
    sent_at TEXT NOT NULL,
    via TEXT NOT NULL
);
"""


def init_db() -> None:
    (data_dir() / "files").mkdir(parents=True, exist_ok=True)
    with connect() as conn:
        conn.executescript(SCHEMA)


@contextmanager
def connect():
    conn = sqlite3.connect(data_dir() / "workflow.db")
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys=ON")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def wipe() -> None:
    """Delete all workflow data (rows and stored documents)."""
    init_db()
    with connect() as conn:
        for table in ("outbox", "events", "versions", "reviews", "advisories"):
            conn.execute(f"DELETE FROM {table}")
        conn.execute("DELETE FROM sqlite_sequence")
    shutil.rmtree(data_dir() / "files", ignore_errors=True)
    (data_dir() / "files").mkdir(parents=True, exist_ok=True)
