from sqlmodel import SQLModel, Field, Relationship
from typing import Optional

# admin user
class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    hashed_password: str
    
#job application submitted by a public useer
class Application(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    first_name: str
    last_name: str
    email: str
    phone: Optional[str] = None
    address: Optional[str] = None
    work_experience_years: Optional[int] = None
    skills: Optional[str] = None
    gender: Optional[str] = None
    resume_file_path: str  # Path on the local server
