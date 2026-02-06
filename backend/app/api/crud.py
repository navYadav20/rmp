from sqlmodel import Session, select
from app.db.models import User
from app.schemas.user import UserCreate
from app.core.hashing import get_password_hash

def get_user_by_email(session: Session, email: str) -> User | None:
    statement = select(User).where(User.email == email)
    return session.exec(statement).first()

def create_user(session: Session, user_create: UserCreate) -> User:
    # Truncate password to 72 bytes to prevent bcrypt error
    password_to_hash = user_create.password.encode('utf-8')[:72]
    
    # Use the imported function from hashing.py
    hashed_password = get_password_hash(password_to_hash)
    
    db_user = User(
        email=user_create.email,
        hashed_password=hashed_password
    )
    
    session.add(db_user)
    session.commit()
    session.refresh(db_user)
    return db_user

