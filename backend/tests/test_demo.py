from backend.workflow import demo


def test_disabled_outside_demo_mode(client, monkeypatch):
    monkeypatch.setenv("ENV", "production")
    monkeypatch.delenv("DEMO_MODE", raising=False)
    assert client.get("/demo/config").json() == {"enabled": False}
    assert client.post("/demo/reset").status_code == 404
    assert client.post("/demo/scenario", json={"author_email": "a@college.example"}).status_code == 404


def test_scenario_creates_advisory_needing_three_reviews(client, monkeypatch):
    monkeypatch.setenv("DEMO_MODE", "1")
    r = client.post("/demo/scenario", json={"author_email": "a@college.example"})
    assert r.status_code == 201
    d = client.get(f"/advisories/{r.json()['id']}").json()
    assert d["status"] == "IN_REVIEW" and len(d["reviews"]) == 3


def test_reset_restores_seed_and_has_cooldown(client, monkeypatch):
    monkeypatch.setenv("DEMO_MODE", "1")
    monkeypatch.setattr(demo, "_last_reset", 0.0)
    client.post("/demo/scenario", json={"author_email": "a@college.example"})
    assert client.post("/demo/reset").status_code == 200
    assert len(client.get("/advisories").json()) == 5
    assert client.post("/demo/reset").status_code == 429
