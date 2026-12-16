import os

# Reviewing teams. Which ones must sign off depends on the audience (see required_teams).
TEAMS = {
    "service_desk": {"name": "IT Service Desk", "email": "servicedesk@college.example"},
    "infosec": {"name": "Information Security", "email": "infosec@college.example"},
    "comms": {"name": "Communications", "email": "comms@college.example"},
}

EMPLOYEE_LIST = "all-employees@college.example"
STUDENT_LIST = "all-students@college.example"

# Review windows, taken from the "review period" flag encoded in the file name.
SAME_DAY_HOURS = 4
NEXT_DAY_HOURS = 24

MAX_UPLOAD_BYTES = 1_000_000


def app_url() -> str:
    return os.getenv("APP_URL", "http://localhost:8000/servicealerts").rstrip("/")


def required_teams(external: bool) -> list[str]:
    """Student-facing advisories also need Communications to review."""
    teams = ["service_desk", "infosec"]
    if external:
        teams.append("comms")
    return teams
