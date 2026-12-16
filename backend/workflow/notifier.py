"""Notification delivery.

Every email is recorded in the `outbox` table (the in-app "inbox" page reads from it).
With NOTIFIER=smtp it is additionally delivered over SMTP (e.g. to a local Mailpit).
"""
import logging
import os
import smtplib
from email.message import EmailMessage

from backend.workflow import db

log = logging.getLogger(__name__)
SENDER = "advisories@college.example"


def send(conn, advisory_id: int | None, to: str, subject: str, body_html: str) -> None:
    via = "outbox"
    if os.getenv("NOTIFIER", "outbox").lower() == "smtp":
        try:
            msg = EmailMessage()
            msg["From"], msg["To"], msg["Subject"] = SENDER, to, subject
            msg.set_content("This message requires an HTML-capable mail client.")
            msg.add_alternative(body_html, subtype="html")
            with smtplib.SMTP(os.getenv("SMTP_HOST", "localhost"), int(os.getenv("SMTP_PORT", "1025")), timeout=5) as s:
                s.send_message(msg)
            via = "smtp"
        except Exception:
            log.exception("SMTP delivery failed; message kept in outbox only")
    conn.execute(
        "INSERT INTO outbox (advisory_id, to_addr, subject, body_html, sent_at, via) VALUES (?,?,?,?,?,?)",
        (advisory_id, to, subject, body_html, db.now(), via),
    )
