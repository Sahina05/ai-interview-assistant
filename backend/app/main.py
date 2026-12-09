import webbrowser
from threading import Timer
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.resume import router as resume_router
from app.api.interview import router as interview_router


# Initialize FastAPI application
app = FastAPI(
    title="AI Interview Preparation Assistant",
    description="AI-powered interview preparation platform",
    version="1.0.0"
)
# Automatically open Swagger in the browser
@app.on_event("startup")
def open_browser():
    Timer(
        1.5,
        lambda: webbrowser.open("http://127.0.0.1:8000/docs")
    ).start()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Register Resume API
app.include_router(resume_router)


# Register Interview API
app.include_router(
    interview_router,
    prefix="/api/interview",
    tags=["Interview"]
)


# Home endpoint
@app.get("/")
def home():
    return {
        "message": "Welcome to AI Interview Assistant API"
    }


# Health endpoint
@app.get("/health")
def health():
    return {
        "status": "healthy"
    }