from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List

from app.db.session import get_session
from app.db.models import Application, User
from app.core.security import get_current_user

router = APIRouter()

@router.get("/admin/applications", response_model=List[Application])
def get_all_applications(
    session: Session = Depends(get_session),
    current_admin_user: User = Depends(get_current_user) # PROTECTED
):
    """
    Protected endpoint for admins to retrieve all applications.
    """
    applications = session.exec(select(Application)).all()
    return applications


@router.get("/admin/me", response_model=User)
def read_users_me(
    current_admin_user: User = Depends(get_current_user) # PROTECTED
):
    """
    Protected endpoint to test if the admin token is valid.
    """
    return current_admin_user
