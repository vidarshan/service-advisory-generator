"""Populate the demo database with advisories in different workflow states.

Usage (from repo root):  python3 -m backend.seed [--reset]
"""
import sys
from pathlib import Path

from backend.utilities.document_content import DocumentContent
from backend.utilities.html_to_docx import html_to_docx
from backend.workflow import db, service

TEMPLATE = Path(__file__).resolve().parent / "docx_file" / "service_advisory_template.docx"
AUTHOR = "alex.morgan@college.example"


def make_doc(title: str, service_type: str, external: bool, impacted: str, body: str, filename: str) -> bytes:
    content = DocumentContent(
        internal=True, external=external, emailToAllEmployees=True, ncConnect=False, story=False, advisory=False,
        dateRange="", internalTitle=f"Service {service_type} - {title}", serviceType=service_type,
        serviceImpacted=impacted, clientsImpacted="Employees, Students", internalDescription=f"<p>{body}</p>",
        startEndDateTime="Saturday 8:00 PM to Sunday 2:00 AM", includeDate=True, includeServiceImpacted=True,
        includeClientsImpacted=True, includeInternalDescription=True, supportWebsite=external,
        directCommunicationStudents=False, email=external, socialMedia=False,
        externalDescription=f"<p>{body}</p>", externalTitle=title, filename=filename)
    return html_to_docx(str(TEMPLATE), content).getvalue()


def seed() -> None:
    db.init_db()
    items = [  # (file name, title, type, external, impacted, body, steps)
        ("SAlert_000_wifiOutageEastbrook", "Wi-Fi outage Eastbrook", "Alert", False, "Wi-Fi", "Wi-Fi is down in Building B.", []),
        ("SAdvisory_100_learnHubUpgrade", "LearnHub upgrade", "Advisory", True, "LearnHub", "LearnHub will be upgraded.",
         ["service_desk", "infosec"]),
        ("SAlert_101_studentPortalOutage", "StudentPortal outage", "Alert", True, "StudentPortal", "Portal unavailable.",
         ["service_desk", "infosec", "comms"]),
        ("SAdvisory_000_vpnMaintenance", "VPN maintenance", "Advisory", False, "VPN", "VPN maintenance window.",
         ["service_desk", "infosec", "approve"]),
        ("SAlert_010_urgentPowerShutdown", "Urgent power shutdown", "Alert", False, "Desktops", "Urgent shutdown.",
         ["reject"]),
    ]
    for fname, title, stype, ext, impacted, body, steps in items:
        aid = service.submit(f"{fname}.docx", make_doc(title, stype, ext, impacted, body, fname), AUTHOR)
        for s in steps:
            if s == "approve":
                service.decide(aid, True, AUTHOR, "Looks good")
            elif s == "reject":
                service.decide(aid, False, AUTHOR, "Maintenance cancelled")
            else:
                service.review(aid, s, "Reviewed, no concerns", None, None)
    print(f"Seeded {len(items)} advisories")


def reset_and_seed() -> None:
    db.wipe()
    seed()


if __name__ == "__main__":
    if "--reset" in sys.argv:
        db.wipe()
    seed()
