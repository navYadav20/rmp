
## A. Setup & Installation
1. Create Virtual Environment:

```
cd backend
python -m venv venv  # create virtual environment
source venv/bin/activate  # On Windows: .\venv\Scripts\activate
```

2. Install Packages:

    ```
    pip install -r requirements.txt
    ```

3. Download spaCy Model:
   
    ``` 
    python -m spacy download en_core_web_sm 
    ```











## B. add in the backend file name- ".env"

```
#  Database
DATABASE_URL="postgresql://postgres:2301560044@localhost:5432/job_app_db"

# Use absolute paths or a path relative to where you run `uvicorn`
RESUME_STORAGE_PATH="./uploads/resumes" 

#Security 
SECRET_KEY="a_very_long_and_random_secret_string_for_jwts"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=30

```
