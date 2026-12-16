import re
from dataclasses import dataclass

# e.g. SAlert_010_PowerOutage  ->  type=Alert, external=0, skip=1, same_day=0
# Produced by frontend/src/utilities/generateFileName.js
_PATTERN = re.compile(r"^S(Alert|Advisory)_([01])([01])([01])_(.*)$")


@dataclass
class ParsedName:
    service_type: str
    external: bool
    skip_approval: bool
    same_day: bool
    title: str


def parse_filename(filename: str) -> ParsedName:
    stem = filename.rsplit("/", 1)[-1]
    if stem.lower().endswith(".docx"):
        stem = stem[:-5]
    m = _PATTERN.match(stem)
    if not m:
        raise ValueError("File name must follow the pattern S<Alert|Advisory>_<ext><skip><sameDay>_<Title>.docx")
    kind, ext, skip, same_day, title = m.groups()
    # camelCase title -> words
    pretty = re.sub(r"(?<=[a-z0-9])(?=[A-Z])", " ", title).strip() or "Untitled"
    return ParsedName(kind, ext == "1", skip == "1", same_day == "1", pretty[:1].upper() + pretty[1:])
