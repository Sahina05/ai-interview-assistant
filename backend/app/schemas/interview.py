from typing import List
from pydantic import BaseModel, Field


class InterviewQuestion(BaseModel):
    question: str = Field(
        description="The interview question to ask the candidate."
    )

    question_type: str = Field(
        description="Type of question: technical, resume_based, hr, or scenario."
    )

    difficulty: str = Field(
        description="Difficulty level: easy, medium, or hard."
    )

    expected_answer_points: List[str] = Field(
        description="Important points that a good candidate answer should cover."
    )

    why_asked: str = Field(
        description="Why the interviewer is asking this question."
    )


class QuestionGenerationResponse(BaseModel):
    questions: List[InterviewQuestion] = Field(
        description="List of generated interview questions."
    )
class AnswerEvaluationResponse(BaseModel):

    score: int = Field(
        ge=0,
        le=10,
        description="Answer score out of 10."
    )

    strengths: List[str] = Field(
        description="What the candidate explained correctly."
    )

    weaknesses: List[str] = Field(
        description="Important points missing or incorrectly explained."
    )

    improvement_suggestions: List[str] = Field(
        description="Specific suggestions to improve the answer."
    )

    improved_answer: str = Field(
        description="An example of a stronger interview answer."
    )

    feedback: str = Field(
        description="Overall evaluation of the candidate's answer."
    )


class AnswerEvaluationRequest(BaseModel):

    question: str

    expected_answer_points: List[str]

    candidate_answer: str  

from typing import List
from pydantic import BaseModel, Field


class KnowledgeGap(BaseModel):
    skill: str = Field(
        description="A missing or weak skill required for the target job."
    )

    importance: str = Field(
        description="Importance level: high, medium, or low."
    )

    reason: str = Field(
        description="Why this skill is important for the target job."
    )

    learning_topics: List[str] = Field(
        description="Specific concepts the candidate should learn."
    )


class LearningPlanResponse(BaseModel):
    knowledge_gaps: List[KnowledgeGap] = Field(
        description="Identified knowledge gaps."
    )

    recommended_projects: List[str] = Field(
        description="Practical projects to develop missing skills."
    )

    learning_roadmap: List[str] = Field(
        description="Step-by-step learning roadmap."
    )

    overall_recommendation: str = Field(
        description="Overall advice for improving job readiness."
    )