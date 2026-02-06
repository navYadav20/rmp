from pydantic import BaseModel
from typing import Optional

# Pydantic schema for data validation from the API
class ApplicationCreate(BaseModel): 
    first_name: str
    last_name: str
    email: str
    phone: Optional[str] = None
    address: Optional[str] = None
    work_experience_years: Optional[int] = None
    skills: Optional[str] = None
    gender: Optional[str] = None


class ParsedResume(BaseModel):
    email: Optional[str] = None
    phone: Optional[str] = None
    name: Optional[str] = None # spaCy is less reliable for this