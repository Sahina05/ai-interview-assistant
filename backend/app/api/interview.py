from app.services.knowledge_gap_analyzer import generate_learning_plan
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.question_generator import generate_interview_questions
from app.schemas.interview import AnswerEvaluationRequest
from app.schemas.resume import ResumeJobAnalysis
from app.services.answer_evaluator import evaluate_interview_answer

# Create API router
router = APIRouter()


# Define request structure
class QuestionGenerationRequest(BaseModel):
    resume_text: str = Field(
        min_length=1,
        description="Extracted text from the candidate's resume."
    )

    job_description: str = Field(
        min_length=1,
        description="Target job description."
    )

    number_of_questions: int = Field(
        default=12,
        ge=1,
        le=30,
        description="Number of questions to generate."
    )

    difficulty: str = Field(
        default="mixed",
        description="Question difficulty: easy, medium, hard, or mixed."
    )


# Create question generation endpoint
@router.post("/generate")
def generate_questions(request: QuestionGenerationRequest):

    try:
        result = generate_interview_questions(
            resume_text=request.resume_text,
            job_description=request.job_description,
            number_of_questions=request.number_of_questions,
            difficulty=request.difficulty
        )

        return result

    except Exception as error:
        import traceback
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail=f"Question generation failed: {str(error)}"
        )
# Answer evaluation endpoint
@router.post("/evaluate")
def evaluate_answer(request: AnswerEvaluationRequest):

    try:
        result = evaluate_interview_answer(
            question=request.question,
            expected_answer_points=request.expected_answer_points,
            candidate_answer=request.candidate_answer
        )

        return result

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Answer evaluation failed: {str(e)}"
        )

@router.post("/learning-plan")
def create_learning_plan(request: ResumeJobAnalysis):
    try:
        result = generate_learning_plan(
            candidate_skills=request.candidate_skills,
            required_job_skills=request.required_job_skills,
            matching_skills=request.matching_skills,
            missing_skills=request.missing_skills,
            improvement_areas=request.improvement_areas
        )

        return result

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Learning plan generation failed: {str(e)}"
        )