from pydantic import BaseModel

# model the data to be passed from the client
class DocumentContent(BaseModel):
    internal : bool
    external : bool
    emailToAllEmployees : bool
    ncConnect : bool
    story : bool
    advisory : bool
    dateRange : str
    internalTitle : str
    serviceType : str
    serviceImpacted : str
    clientsImpacted : str
    internalDescription : str
    startEndDateTime : str
    includeDate : bool
    includeServiceImpacted : bool
    includeClientsImpacted : bool
    includeInternalDescription : bool
    supportWebsite : bool
    directCommunicationStudents : bool
    email : bool
    socialMedia : bool
    externalDescription: str
    externalTitle: str
    filename: str
