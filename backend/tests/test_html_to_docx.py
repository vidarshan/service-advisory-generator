import docx

from backend.utilities.html_to_docx import html_to_docx
from backend.seed import TEMPLATE, make_doc


def texts(stream):
    d = docx.Document(stream)
    out = [p.text for p in d.paragraphs]
    for t in d.tables:
        for row in t.rows:
            for cell in row.cells:
                out += [p.text for p in cell.paragraphs]
    return "\n".join(out)


def test_placeholders_are_all_replaced():
    data = make_doc("Wi-Fi maintenance", "Alert", True, "Wi-Fi", "Details here.", "SAlert_100_x")
    import io
    text = texts(io.BytesIO(data))
    assert "{" not in text and "}" not in text
    assert "Service Alert - Wi-Fi maintenance" in text
    assert "Details here." in text


def test_template_has_no_internal_references():
    import zipfile
    with zipfile.ZipFile(TEMPLATE) as z:
        blob = b"".join(z.read(n) for n in z.namelist() if n.endswith((".xml", ".rels")))
    assert b"sharepoint" not in blob.lower()
    assert not any(n.startswith("customXml/") or n == "docProps/custom.xml" for n in zipfile.ZipFile(TEMPLATE).namelist())
