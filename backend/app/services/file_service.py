import os
import uuid
from fastapi import UploadFile
from app.core.config import settings # <-- Use absolute import

def save_resume_local(file: UploadFile) -> str:
    # Ensure the upload directory exists
    os.makedirs(settings.RESUME_STORAGE_PATH, exist_ok=True)
    
    # Create a unique filename
    file_extension = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_extension}"
    
    # Create the full file path
    file_path = os.path.join(settings.RESUME_STORAGE_PATH, unique_filename)
    
    # Save the file
    with open(file_path, "wb") as buffer:
        buffer.write(file.file.read())
        
    return file_path