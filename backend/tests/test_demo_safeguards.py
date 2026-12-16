from backend.tests.conftest import make_docx
from backend.tests.test_workflow import submit
from backend import seed
from backend.workflow import db


def test_healthz(client):
    assert client.get("/healthz").json() == {"status": "ok"}


def test_rate_limit_returns_429(client, monkeypatch):
    monkeypatch.setenv("RATE_LIMIT_PER_MIN", "3")
    codes = [submit(client).status_code for _ in range(5)]
    assert codes[:3] == [201, 201, 201] and codes[3:] == [429, 429]


def test_advisory_cap_purges_oldest(client, monkeypatch):
    monkeypatch.setenv("MAX_ADVISORIES", "3")
    ids = [submit(client).json()["id"] for _ in range(5)]
    remaining = [a["id"] for a in client.get("/advisories").json()]
    assert remaining == ids[:1:-1]  # newest three, newest first
    assert not (db.data_dir() / "files" / str(ids[0])).exists()
    assert client.get(f"/advisories/{ids[0]}").status_code == 404


def test_reset_and_seed_restores_known_state(client):
    submit(client)
    seed.reset_and_seed()
    advisories = client.get("/advisories").json()
    assert len(advisories) == 5
    assert {a["status"] for a in advisories} == {"IN_REVIEW", "FINAL_CHECK", "APPROVED", "REJECTED"}
