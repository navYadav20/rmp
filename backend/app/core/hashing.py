import bcrypt

def get_password_hash(password: bytes) -> str:
    """
    Hashes the password (which is already truncated and encoded).
    """
    return bcrypt.hashpw(password, bcrypt.gensalt()).decode('utf-8')

def verify_password(plain_password_bytes: bytes, hashed_password: str) -> bool:
    """
    Checks the provided password against the stored hash.
    """
    return bcrypt.checkpw(plain_password_bytes, hashed_password.encode('utf-8'))
