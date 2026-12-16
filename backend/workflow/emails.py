from datetime import datetime
from html import escape

from backend.workflow import config


def _when(iso: str | None) -> str:
    return datetime.fromisoformat(iso).strftime("%b %d, %Y %H:%M UTC") if iso else "n/a"


def _wrap(heading: str, body: str, advisory_id: int) -> str:
    link = f"{config.app_url()}/advisories/{advisory_id}"
    return (
        f"<div style='font-family:Arial,sans-serif;max-width:560px'>"
        f"<h2 style='color:#1f3a5f'>{escape(heading)}</h2>{body}"
        f"<p><a href='{link}'>Open advisory #{advisory_id}</a></p>"
        f"<p style='color:#888;font-size:12px'>College IT Services - demo notification</p></div>"
    )


def workflow_started(a, teams: list[str]) -> tuple[str, str]:
    names = ", ".join(config.TEAMS[t]["name"] for t in teams) or "none (fast path)"
    return (f"Workflow started: {a['title']}",
            _wrap("Your advisory is in the workflow", f"<p>Reviewing teams: <b>{escape(names)}</b>.</p>"
                  f"<p>Review due: {escape(_when(a['due_at']))}</p>", a["id"]))


def review_requested(a, team: str) -> tuple[str, str]:
    return (f"Review requested: {a['title']}",
            _wrap(f"{config.TEAMS[team]['name']}: please review",
                  f"<p>{escape(a['service_type'])} <b>{escape(a['title'])}</b> needs your review "
                  f"(use tracked changes / comments) by {escape(_when(a['due_at']))}.</p>", a["id"]))


def review_reminder(a, team: str) -> tuple[str, str]:
    return (f"Reminder - review overdue: {a['title']}",
            _wrap("Review is overdue", f"<p>{escape(config.TEAMS[team]['name'])} has not yet reviewed "
                  f"<b>{escape(a['title'])}</b>.</p>", a["id"]))


def final_check(a) -> tuple[str, str]:
    return (f"Final check: {a['title']}",
            _wrap("All teams have reviewed", "<p>Accept or reject the tracked changes, then approve or reject "
                  "the advisory.</p>", a["id"]))


def decision(a, approved: bool, comment: str | None) -> tuple[str, str]:
    word = "approved" if approved else "rejected"
    extra = f"<p>Comment: {escape(comment)}</p>" if comment else ""
    return (f"Advisory {word}: {a['title']}", _wrap(f"Advisory {word}", extra, a["id"]))


def publish_notice(a) -> tuple[str, str]:
    return (f"{a['service_type']}: {a['title']}",
            _wrap(f"{a['service_type']}: {a['title']}", "<p>This service notice has been approved for distribution.</p>",
                  a["id"]))
