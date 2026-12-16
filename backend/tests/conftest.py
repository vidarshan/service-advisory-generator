import io
import zipfile

import pytest
from fastapi.testclient import TestClient


@pytest.fixture(autouse=True)
def _fresh_limits():
    from backend.workflow.limits import reset_limits
    reset_limits()


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("SAPP_DATA_DIR", str(tmp_path))
    monkeypatch.setenv("NOTIFIER", "outbox")
    from backend.main import app
    with TestClient(app) as c:
        yield c


def make_docx(extra: dict | None = None) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:
        z.writestr("word/document.xml", "<w:document/>")
        for name, content in (extra or {}).items():
            z.writestr(name, content)
    return buf.getvalue()
