from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate

from app.schemas.interview import LearningPlanResponse


# Initialize Gemini
llm = ChatGoogleGenerativeAI(
    model="gemini-3.6-flash",
    temperature=0.3
)


# Configure structured output
structured_llm = llm.with_structured_output(
    LearningPlanResponse,
    method="json_schema"
)


# Create prompt template
prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        """
        You are an expert technical career advisor
        and personalized learning coach.

        Your task is to identify a candidate's knowledge gaps
        and create a practical learning plan for a target job.

        Follow these instructions:

        1. Analyze the candidate's existing skills.
        2. Compare them with the required job skills.
        3. Identify missing or weak skills.
        4. Prioritize knowledge gaps by importance.
        5. Suggest specific topics to learn for each gap.
        6. Recommend practical projects.
        7. Create a step-by-step learning roadmap.
        8. Provide an overall recommendation.

        Important rules:

        - Use the supplied skill analysis as your evidence.
        - Do not claim the candidate has a skill without evidence.
        - Do not assume missing skills are completely unknown;
          describe them as skills not demonstrated in the resume.
        - Make recommendations relevant to the target job.
        - Keep the learning plan practical and achievable.
        """
    ),
    (
        "human",
        """
        Analyze the following candidate profile.

        CANDIDATE SKILLS:
        {candidate_skills}

        REQUIRED JOB SKILLS:
        {required_job_skills}

        MATCHING SKILLS:
        {matching_skills}

        MISSING SKILLS:
        {missing_skills}

        EXISTING IMPROVEMENT AREAS:
        {improvement_areas}

        Generate a personalized knowledge-gap analysis
        and learning plan.
        """
    )
])


# Create analysis chain
knowledge_gap_chain = prompt | structured_llm


def generate_learning_plan(
    candidate_skills: list,
    required_job_skills: list,
    matching_skills: list,
    missing_skills: list,
    improvement_areas: list
):
    result = knowledge_gap_chain.invoke({
        "candidate_skills": candidate_skills,
        "required_job_skills": required_job_skills,
        "matching_skills": matching_skills,
        "missing_skills": missing_skills,
        "improvement_areas": improvement_areas
    })

    return result