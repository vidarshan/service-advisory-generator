from docx.shared import Pt, RGBColor
# iterate through the document and find placeholders
# will return a list of paragraphs
# also iterates through tables to find placeholders
def find_paragraphs_with_placeholder(doc, placeholder):
    paragraphs = []

    def search_paragraphs_in_cell(cell):
        # Search paragraphs in the current cell
        for p in cell.paragraphs:
            if placeholder in p.text:
                paragraphs.append(p)
        # Recursively search nested tables
        for table in cell.tables:
            for row in table.rows:
                for nested_cell in row.cells:
                    search_paragraphs_in_cell(nested_cell)

    # Search in normal paragraphs
    for p in doc.paragraphs:
        if placeholder in p.text:
            paragraphs.append(p)

    # Search in tables (including nested ones)
    for table in doc.tables: # iterate through tables
        for row in table.rows: # iterate rows
            for cell in row.cells: # iterate cells
                search_paragraphs_in_cell(cell)

    return paragraphs


# using this to replace the placeholders with only text (no HTML content)
# used for internal communication table entries
def replace_placeholder_with_text_body(doc, placeholder, text, optionalText = ""):
    paragraphs = find_paragraphs_with_placeholder(doc, placeholder)
    
    for paragraph in paragraphs:
        paragraph.clear()
        #TODO: fix the doc padding in updated fields
        if optionalText != "":
            run = paragraph.add_run(optionalText)
            run.bold = True
            run.font.size = Pt(12)
        paragraph.add_run(text)


# using this to replace the placeholders with only text (no HTML content)
# used for checkbox labels
def replace_placeholder_with_text_header(doc, placeholder, text, optionalText = ""):
    paragraphs = find_paragraphs_with_placeholder(doc, placeholder)
    
    for paragraph in paragraphs:
        paragraph.clear()
        #TODO: fix the doc padding in updated fields
        if optionalText != "":
            run = paragraph.add_run(optionalText)
            run.font.size = Pt(10)
        run = paragraph.add_run(text)
        run.font.size = Pt(10)


def replace_placeholder_with_check(doc, placeholder, text):
    paragraphs = find_paragraphs_with_placeholder(doc, placeholder)
    for paragraph in paragraphs:
        paragraph.clear()
        run = paragraph.add_run("✅ " + text)
        run.font.size = Pt(10)

def replace_placeholder_with_empty_check(doc, placeholder, text):
    paragraphs = find_paragraphs_with_placeholder(doc, placeholder)
    for paragraph in paragraphs:
       
        paragraph.clear()
        run = paragraph.add_run("⬜ " + text)
        run.font.size = Pt(10)

def replace_placeholder_with_service_type(doc, placeholder, text):
    paragraphs = find_paragraphs_with_placeholder(doc, placeholder)
    
    for paragraph in paragraphs:
        paragraph.clear()
        run = paragraph.add_run("Service " + text )
        run.font.size = Pt(14)
        run.font.color.rgb = RGBColor(255, 255, 255)
        run.bold = True        


# Removes the whole row, placeholder must be in the leftmost column
def remove_field_from_template(doc, placeholder):
    for table in doc.tables:
        remove_rows(table, placeholder)

def remove_rows(table, placeholder):
    rows_to_remove = []

    for row in table.rows:
        for cell in row.cells:
            # Check for nested tables
            if cell.tables:
                for nested_table in cell.tables:
                    remove_rows(nested_table, placeholder)
             # Check for placeholder in cell text
            if placeholder in cell.text:
                rows_to_remove.append(row)
    # Remove rows after iteration to avoid modifying list during loop
    for row in rows_to_remove:
        tbl = row._tr.getparent()
        tbl.remove(row._tr)  

