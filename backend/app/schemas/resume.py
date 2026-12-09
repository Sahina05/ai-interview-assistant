from pydantic import BaseModel, Field


class ResumeJobAnalysis(BaseModel):

    resume_summary: str = Field(
        description="A short summary of the candidate's profile"
    )

    candidate_skills: list[str] = Field(
        description="Skills identified in the resume"
    )

    required_job_skills: list[str] = Field(
        description="Skills required by the job description"
    )

    matching_skills: list[str] = Field(
        description="Required skills supported by resume evidence"
    )

    missing_skills: list[str] = Field(
        description="Required skills not demonstrated in the resume"
    )

    strengths: list[str] = Field(
        description="Candidate's strengths based on resume evidence"
    )

    improvement_areas: list[str] = Field(
        description="Areas where the candidate could improve"
    )

    alignment_score: int = Field(
        ge=0,
        le=100,
        description="Estimated resume alignment score from 0 to 100"
    )

    score_explanation: str = Field(
        description="Explanation of how the alignment score was determined"
    )