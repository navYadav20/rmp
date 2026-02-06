from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session

from app.db.session import get_session
from app.schemas.token import Token
from app.schemas.user import UserCreate, UserRead
from app.core import security
from app.api import crud
from app.core.hashing import verify_password


router = APIRouter()

@router.post("/register", response_model=UserRead)
def register_user(
    user_create: UserCreate, 
    session: Session = Depends(get_session)
):
    """
    Register a new ADMIN user.
    """
    db_user = crud.get_user_by_email(session=session, email=user_create.email)
    if db_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )
    return crud.create_user(session=session, user_create=user_create)


@router.post("/token", response_model=Token)
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    session: Session = Depends(get_session)
):
    """
    Login endpoint for ADMINS.
    """
    user = crud.get_user_by_email(session, email=form_data.username)
    
    # Check if user exists and password is correct
    if not user or not verify_password(
        form_data.password.encode('utf-8')[:72], # Truncate and encode
        user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    # Create and return a JWT token
    access_token = security.create_access_token(
        data={"sub": user.email}
    )
    return {"access_token": access_token, "token_type": "bearer"}

