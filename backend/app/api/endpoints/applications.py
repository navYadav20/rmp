from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlmodel import Session
from app.db.session import get_session
from app.schemas.application import ApplicationCreate, ParsedResume
from app.services import file_service, parser_service
from app.db.models import Application

router = APIRouter()

@router.post("/parse-resume", response_model=ParsedResume)
async def api_parse_resume(
    file: UploadFile = File(...)
):
    #Receives a resume file, parses it, and returns extracted fields.
    contents = await file.read()
    parsed_data = await parser_service.parse_resume_file(contents)
    return parsed_data

@router.post("/submit-application")
async def api_submit_application(
    session: Session = Depends(get_session),
    file: UploadFile = File(...),
    first_name: str = Form(...),
    last_name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(None),
    address: str = Form(None),
    work_experience_years: int = Form(None),
    skills: str = Form(None),
    gender: str = Form(None)
):
    """
    Receives the final form data AND the file, saves both.
    """
    try:
        #  save the file to local storage
        saved_file_path = file_service.save_resume_local(file)
        
        #  Create data model
        app_data = ApplicationCreate(
            first_name=first_name,
            last_name=last_name,
            email=email,
            phone=phone,
            address=address,
            work_experience_years=work_experience_years,
            skills=skills,
            gender=gender
        )
        
        #  save application data to PostgreSQL
        db_application = Application(
            **app_data.model_dump(),
            resume_file_path=saved_file_path
        )
        
        session.add(db_application)
        session.commit()
        session.refresh(db_application)
        
        return {"message": "Application submitted successfully!", "data": db_application}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"An error occurred: {e}")

