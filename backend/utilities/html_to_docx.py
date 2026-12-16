from docx import Document
from io import BytesIO

from backend.utilities.document_content import DocumentContent
from backend.utilities.placeholder_manager import replace_placeholder_with_check
from backend.utilities.placeholder_manager import replace_placeholder_with_empty_check
from backend.utilities.placeholder_manager import replace_placeholder_with_text_header
from backend.utilities.placeholder_manager import replace_placeholder_with_text_body
from backend.utilities.placeholder_manager import replace_placeholder_with_service_type
from backend.utilities.placeholder_manager import remove_field_from_template
from backend.utilities.replace_placeholders import replace_placeholders
from backend.utilities.rich_text_manager import add_rich_text
# using this to convert HTML into a DOCX content
# replace placeholders with HTML content
# handle any tag like <p>, <ul>, <ol>, <strong>, <i>, <br> etc. in this function
def html_to_docx(templatePath: str, content: DocumentContent) -> BytesIO:
    
    doc = Document(templatePath)
    
    if content.internal:
        if content.emailToAllEmployees:
            replace_placeholder_with_check(doc, "{emailToAllEmployees}", "Email to All College Employees")
        else:
            replace_placeholder_with_empty_check(doc, "{emailToAllEmployees}", "Email to All College Employees")

        if content.ncConnect:
            replace_placeholder_with_check(doc, "{ncConnect}", "NC Connect")
            if content.story:
                replace_placeholder_with_check(doc, "{story}", "Story (contact Communications Officer to create)")
            else:
                replace_placeholder_with_empty_check(doc, "{story}", "Story (contact Communications Officer to create)")

            if content.advisory:
                replace_placeholder_with_check(doc, "{advisory}", "Today’s Advisory ")
                replace_placeholder_with_text_header(doc, "{dateRange}", content.dateRange, "Date range to post: ")
            else:
                replace_placeholder_with_empty_check(doc, "{advisory}", "Today’s Advisory ")
                replace_placeholder_with_text_header(doc, "{dateRange}", "")
        else:
            replace_placeholder_with_empty_check(doc, "{ncConnect}", "NC Connect")
            replace_placeholder_with_text_header(doc, "{story}", "")
            replace_placeholder_with_text_header(doc, "{advisory}", "")
            replace_placeholder_with_text_header(doc, "{dateRange}", "")

        processed_internal_title = replace_placeholders(content.internalTitle)
        replace_placeholder_with_text_body(doc, "{internalTitle}", processed_internal_title, "Title/subject: ")
        replace_placeholder_with_service_type(doc, "{serviceType}", content.serviceType)
        if content.includeServiceImpacted:
            replace_placeholder_with_text_body(doc, "{Application / Service Impacted}", "Application / Service Impacted")
            replace_placeholder_with_text_body(doc, "{serviceImpacted}", content.serviceImpacted)
        else:
            remove_field_from_template(doc, "{Application / Service Impacted}")
        if content.includeClientsImpacted:
            replace_placeholder_with_text_body(doc, "{Clients Impacted}", "Clients Impacted")
            replace_placeholder_with_text_body(doc, "{clientsImpacted}", content.clientsImpacted)
        else:
            remove_field_from_template(doc, "{Clients Impacted}")
        if content.includeDate:
            replace_placeholder_with_text_body(doc, "{Start / End Date and Time}", "Start / End Date and Time")
            replace_placeholder_with_text_body(doc, "{startEndDateTime}", content.startEndDateTime)
        else:
            remove_field_from_template(doc, "{Start / End Date and Time}")

        if content.includeInternalDescription:
            replace_placeholder_with_text_body(doc, "{Description}", "Description")
            processed_internal_desc = replace_placeholders(content.internalDescription)
            add_rich_text(doc, processed_internal_desc, "{internalDescription}")
            
        else: 
            remove_field_from_template(doc, "{Description}") 
    
    if not content.internal:
        # if internal communication is not selected, add empty checkboxes and replace placeholders
    
        replace_placeholder_with_empty_check(doc, "{emailToAllEmployees}", "Email to All College Employees")
        replace_placeholder_with_empty_check(doc, "{ncConnect}", "NC Connect")
        replace_placeholder_with_text_header(doc, "{story}", "")
        replace_placeholder_with_text_header(doc, "{advisory}", "")
        replace_placeholder_with_text_header(doc, "{dateRange}", "")

        replace_placeholder_with_text_body(doc, "{internalTitle}", "Title/subject:")
        replace_placeholder_with_text_body(doc, "{Application / Service Impacted}", "Application / Service Impacted")
        replace_placeholder_with_text_body(doc, "{serviceImpacted}", "")
        replace_placeholder_with_text_body(doc, "{Clients Impacted}", "Clients Impacted")
        replace_placeholder_with_text_body(doc, "{clientsImpacted}", "")
        replace_placeholder_with_text_body(doc, "{Description}", "Description")
        replace_placeholder_with_text_body(doc, "{internalDescription}", "")
        replace_placeholder_with_text_body(doc, "{Start / End Date and Time}", "Start / End Date and Time")
        replace_placeholder_with_text_body(doc, "{startEndDateTime}", "")
    

    if content.external:

        if content.supportWebsite:
            replace_placeholder_with_check(doc, "{supportWebsite}", "College website")
        else:
            replace_placeholder_with_empty_check(doc, "{supportWebsite}", "College website")
        
        if content.directCommunicationStudents:
            replace_placeholder_with_check(doc, "{directCommunicationStudents}", "Direct communication to students")
        else:
            replace_placeholder_with_empty_check(doc, "{directCommunicationStudents}", "Direct communication to students")
        
        if content.email:
            replace_placeholder_with_check(doc, "{email}", "Email")
        else:
            replace_placeholder_with_empty_check(doc, "{email}", "Email")
        
        if content.socialMedia:
            replace_placeholder_with_check(doc, "{socialMedia}", "Social Media")
        else:
            replace_placeholder_with_empty_check(doc, "{socialMedia}", "Social Media")
        
        processed_external_title = replace_placeholders(content.externalTitle)
        replace_placeholder_with_text_body(doc, "{externalTitle}", processed_external_title, "Title/subject: ")
        processed_external_desc = replace_placeholders(content.externalDescription)
        add_rich_text(doc, processed_external_desc, "{externalDescription}")
        
    else: 
        replace_placeholder_with_empty_check(doc, "{supportWebsite}", "College website")  
        replace_placeholder_with_empty_check(doc, "{directCommunicationStudents}", "Direct communication to students")
        replace_placeholder_with_empty_check(doc, "{email}", "Email")    
        replace_placeholder_with_empty_check(doc, "{socialMedia}", "Social Media")
        replace_placeholder_with_text_body(doc, "{externalTitle}", "Title/subject:")
        replace_placeholder_with_text_body(doc, "{externalDescription}", "")
    # return the stream of the DOCX content
    stream = BytesIO()
    doc.save(stream)
    stream.seek(0)
    return stream