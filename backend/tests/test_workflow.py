from backend.tests.conftest import make_docx
from backend.workflow import service


def submit(client, name="SAlert_000_wifiMaintenance.docx", data=None, author="author@college.example"):
    return client.post("/advisories", data={"author_email": author},
                       files={"file": (name, data or make_docx(), "application/octet-stream")})


def test_full_happy_path(client):
    r = submit(client, "SAdvisory_100_wifiMaintenance.docx")
    assert r.status_code == 201
    aid = r.json()["id"]
    d = client.get(f"/advisories/{aid}").json()
    assert d["status"] == "IN_REVIEW" and {x["team"] for x in d["reviews"]} == {"service_desk", "infosec", "comms"}
    # author got "started", each team got a review request
    assert len(client.get("/outbox", params={"to": "author@college.example"}).json()) == 1
    assert len(client.get("/outbox", params={"to": "comms@college.example"}).json()) == 1

    for team in ("service_desk", "infosec"):
        client.post(f"/advisories/{aid}/review", data={"team": team, "comment": "ok"})
    assert client.get(f"/advisories/{aid}").json()["status"] == "IN_REVIEW"
    r = client.post(f"/advisories/{aid}/review", data={"team": "comms"},
                    files={"file": ("edited.docx", make_docx(), "application/octet-stream")})
    d = r.json()
    assert d["status"] == "FINAL_CHECK" and len(d["versions"]) == 2

    assert client.post(f"/advisories/{aid}/approve", json={"actor": "someone@else.com"}).status_code == 403
    d = client.post(f"/advisories/{aid}/approve", json={"actor": "AUTHOR@college.example"}).json()
    assert d["status"] == "APPROVED"
    # external advisory goes to both distribution lists
    assert client.get("/outbox", params={"to": "all-students@college.example"}).json()
    assert client.get(f"/advisories/{aid}/download", params={"version": 2}).status_code == 200


def test_skip_approval_goes_to_final_check_and_reject(client):
    aid = submit(client, "SAlert_010_urgentOutage.docx").json()["id"]
    assert client.get(f"/advisories/{aid}").json()["status"] == "FINAL_CHECK"
    d = client.post(f"/advisories/{aid}/reject", json={"actor": "author@college.example", "comment": "no"}).json()
    assert d["status"] == "REJECTED"
    assert not client.get("/outbox", params={"to": "all-employees@college.example"}).json()


def test_review_guards(client):
    aid = submit(client).json()["id"]  # internal: comms not a reviewer
    assert client.post(f"/advisories/{aid}/review", data={"team": "comms"}).status_code == 403
    client.post(f"/advisories/{aid}/review", data={"team": "infosec"})
    assert client.post(f"/advisories/{aid}/review", data={"team": "infosec"}).status_code == 409
    assert client.post(f"/advisories/{aid}/approve", json={"actor": "author@college.example"}).status_code == 409


def test_upload_validation(client):
    assert submit(client, "notes.txt").status_code == 400
    assert submit(client, "SAlert_000_x.docx", data=b"not a zip").status_code == 400
    assert submit(client, "SAlert_000_x.docx", data=make_docx({"word/vbaProject.bin": "x"})).status_code == 400
    assert submit(client, "bad_name.docx").status_code == 400
    assert submit(client, author="nope").status_code == 400
    assert submit(client, data=make_docx({"word/big.bin": "x" * 2_000_000})).status_code == 413


def test_overdue_reminder_sent_once(client):
    aid = submit(client).json()["id"]
    from backend.workflow import db
    with db.connect() as c:
        c.execute("UPDATE advisories SET due_at='2000-01-01T00:00:00+00:00' WHERE id=?", (aid,))
    assert service.send_overdue_reminders() == 2
    assert service.send_overdue_reminders() == 0
