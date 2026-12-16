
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