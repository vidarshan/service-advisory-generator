from datetime import datetime

def get_semester_year(season: str, now: datetime) -> str:
    year = now.year
    month = now.month

    if season.lower() == "winter":
        if month >= 9:
            year += 1
    elif season.lower() == "summer":
        if 1 <= month < 5:
            year = year
        else:
            year += 1
    elif season.lower() == "fall":
        if 1 <= month < 9:
            year = year
        else:
            year += 1

    return f"{season.capitalize()} {year}"

def get_next_semester(season: str, now: datetime) -> str:
    current = get_semester_year(season, now)
    parts = current.split()
    year = int(parts[1]) + 1
    return f"{season.capitalize()} {year}"

def get_previous_semester(season: str, now: datetime) -> str:
    current = get_semester_year(season, now)
    parts = current.split()
    year = int(parts[1]) - 1
    return f"{season.capitalize()} {year}"

def replace_placeholders(text: str) -> str:
    now = datetime.now()
    replacements = {
        "%currentDate%": now.strftime("%Y-%m-%d"),
        "%currentTime%": now.strftime("%I:%M %p").lstrip("0"),
        "%westbrook%": "Westbrook campus",
        "%eastbrook%": "Eastbrook campus",
        "%harbour%": "Harbour Office Tower",
        "%fall%": get_semester_year("fall", now),
        "%summer%": get_semester_year("summer", now),
        "%winter%": get_semester_year("winter", now),
        "%nextFall%": get_next_semester("fall", now),
        "%nextSummer%": get_next_semester("summer", now),
        "%nextWinter%": get_next_semester("winter", now),
        "%previousFall%": get_previous_semester("fall", now),
        "%previousSummer%": get_previous_semester("summer", now),
        "%previousWinter%": get_previous_semester("winter", now),
    }

    for placeholder, value in replacements.items():
        text = text.replace(placeholder, value)

    return text