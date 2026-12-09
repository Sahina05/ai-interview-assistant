from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel

from app.services.resume_parser import extract_resume_text
from app.services.resume_analyzer import analyze_resume


# Create API router
router = APIRouter(
    prefix="/api/resume",
    tags=["Resume Analyzer"]
)


# Response model for resume extraction
class ResumeResponse(BaseModel):

    filename: str
    character_count: int
    extracted_text: str
    message: str


# Request model for resume analysis
class ResumeAnalysisRequest(BaseModel):

    resume_text: str
    job_description: str


# API 1: Upload and extract resume
@router.post("/extract", response_model=ResumeResponse)
def upload_resume(file: UploadFile = File(...)):

    filename = file.filename or ""

    # Validate file extension
    if not filename.lower().endswith((".pdf", ".docx")):

        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported."
        )

    # Read uploaded file
    file_bytes = file.file.read()

    # Validate file size
    if len(file_bytes) > 5 * 1024 * 1024:

        raise HTTPException(
            status_code=413,
            detail="File size must be less than 5 MB."
        )

    if not file_bytes:

        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    try:

        extracted_text = extract_resume_text(
            file_bytes,
            filename
        )

        return ResumeResponse(
            filename=filename,
            character_count=len(extracted_text),
            extracted_text=extracted_text,
            message="Resume text extracted successfully."
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:

        raise HTTPException(
            status_code=500,
            detail="Unable to process the uploaded resume."
        )


# API 2: Analyze resume using Gemini
@router.post("/analyze")
def analyze_resume_endpoint(request: ResumeAnalysisRequest):

    # Validate resume text
    if not request.resume_text.strip():

        raise HTTPException(
            status_code=400,
            detail="Resume text cannot be empty."
        )

    # Validate job description
    if not request.job_description.strip():

        raise HTTPException(
            status_code=400,
            detail="Job description cannot be empty."
        )

    try:

        result = analyze_resume(
            request.resume_text,
            request.job_description
        )

        return result.model_dump()

    except Exception as error:

       import traceback
       traceback.print_exc()

       raise HTTPException(
         status_code=500,
         detail=f"Resume analysis failed: {str(error)}"
    )