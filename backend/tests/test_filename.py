import pytest
from backend.workflow.filename import parse_filename


def test_parse_flags_and_title():
    p = parse_filename("SAlert_101_powerOutageCampus.docx")
    assert (p.service_type, p.external, p.skip_approval, p.same_day) == ("Alert", True, False, True)
    assert p.title == "Power Outage Campus"


def test_rejects_bad_names():
    with pytest.raises(ValueError):
        parse_filename("random.docx")
