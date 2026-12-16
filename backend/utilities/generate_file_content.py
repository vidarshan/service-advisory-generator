import ast
import re
# This function is used to generate the content of the file
# It will be used to generate the content of the file in the uploads directory
def generate_file_content(name: str, dir):
    try:
        file_path = dir / name
        with open(file_path, "r") as f:
            content = f.read()

        sections = content.strip().split("\n\n")
        result = {}

        for section in sections:
            lines = section.strip().split("\n")
            if not lines:
                continue
            field_match = re.match(r"\{(.+?)\}", lines[0].strip())
            if field_match:
                key = field_match.group(1)
                value = "\n".join(lines[1:]).strip()
                result[key] = parse_fields(key, value);
        return result
    except Exception as e:
        print(f"Error reading file {name}: {e}")
        return {"error": str(e)}
    
def parse_fields(key: str, text: str):
    try: 
        comma_seperated_fields = {"clientsImpacted"}
        date_fields = {"dateRange", "startEndDateTime"}
        boolean_fields = {"internal", "external", "emailToAllEmployees", "ncConnect", "supportWebsite", "directCommunicationStudents", "email", "socialMedia", "includeServiceImpacted", "includeClientsImpacted", "includeInternalDescription", "includeDate"}
        if key in comma_seperated_fields:
            return [item.strip() for item in text.split(",") if item.strip()]
        if key in date_fields:
            return ast.literal_eval(text)
        if key in boolean_fields:
            if text.strip().lower() in ["true", "yes", "1", "on"]:
                return True
            elif text.lower() in ["false", "no", "0", "off"]:
                return False
        return text
    except Exception as e:
        print(f"Error parsing field {key}: {e}")
        return text.strip()