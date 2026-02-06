import os
import sys

# Get the absolute path of the directory containing this file (app/main.py)
project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if project_root not in sys.path:
    sys.path.insert(0, project_root)

from fastapi.staticfiles import StaticFiles
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.endpoints import applications, auth, admin
from app.db.session import create_db_and_tables

app = FastAPI(title="Job Application API")

# Set up uploads directory
upload_dir = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),  # /app
    "..",  # /backend
    "uploads"  # /backend/uploads
)
app.mount("/uploads", StaticFiles(directory=upload_dir), name="uploads")

# ✅ Combine startup tasks here
@app.on_event("startup")
def on_startup():
    create_db_and_tables()  # Run DB setup on startup

# ✅ Add CORS middleware (outside any function)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router, prefix="", tags=["Auth (Admin)"])
app.include_router(applications.router, prefix="/api/v1", tags=["Applications (Public)"])
app.include_router(admin.router, prefix="/api/v1", tags=["Admin (Protected)"])

@app.get("/")
def read_root():
    return {"message": "Welcome to the Job Application API"}
