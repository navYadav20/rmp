import re
import spacy
from pypdf import PdfReader
import io
from app.schemas.application import ParsedResume

# --- Load models once ---
nlp = spacy.load("en_core_web_sm")
EMAIL_REGEX = re.compile(r"[a-z0-9\.\-+_]+@[a-z0-9\.\-+_]+\.[a-z]+")
PHONE_REGEX = re.compile(r"(\(?\d{3}\)?[\s\.-]?\d{3}[\s\.-]?\d{4})")

def _extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        reader = PdfReader(io.BytesIO(file_bytes))
        text = "".join(page.extract_text() or "" for page in reader.pages)
        return text
    except Exception:
        return ""

def parse_resume_diy(text: str) -> ParsedResume:
    email = phone = name = None

    email_match = EMAIL_REGEX.search(text.lower())
    if email_match:
        email = email_match.group(0)

    phone_match = PHONE_REGEX.search(text)
    if phone_match:
        phone = phone_match.group(0)

    doc = nlp(text)
    for ent in doc.ents:
        if ent.label_ == "PERSON" and not name:
            name = ent.text
            break # Take the first person found

    return ParsedResume(email=email, phone=phone, name=name)

async def parse_resume_file(file: bytes) -> ParsedResume:
    # 1. Extract text (supports PDF only for now)
    # --- FIX ---
    text = _extract_text_from_pdf(file) # The variable is named `file`
    # --- END FIX ---
    if not text:
        return ParsedResume() # Return empty

    # 2. Run the DIY parser
    # (Later, you can add an `if` switch here to call Gemini)
    return parse_resume_diy(text)

