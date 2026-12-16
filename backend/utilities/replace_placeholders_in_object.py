from backend.utilities.replace_placeholders import replace_placeholders

def replace_placeholders_in_object(obj):
    if isinstance(obj, dict):
        return {k: replace_placeholders_in_object(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [replace_placeholders_in_object(v) for v in obj]
    elif isinstance(obj, str):
        return replace_placeholders(obj)
    else:
        return obj