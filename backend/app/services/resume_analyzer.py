import os

from dotenv import load_dotenv

from langchain_google_genai import ChatGoogleGenerativeAI

from langchain_core.prompts import ChatPromptTemplate

from app.schemas.resume import ResumeJobAnalysis


# Load environment variables
load_dotenv()


# Initialize Gemini
llm = ChatGoogleGenerativeAI(
    model="gemini-3.6-flash",
    google_api_key=os.getenv("GOOGLE_API_KEY")
)


# Configure structured output
structured_llm = llm.with_structured_output(
    ResumeJobAnalysis,
    method="json_schema"
)


# Create prompt template
prompt = ChatPromptTemplate.from_messages([

    (
        "system",
        """
        You are an expert AI resume analyst and career advisor.

        Your task is to analyze a candidate's resume
        against a target job description.

        Instructions:

        1. Extract skills from the resume.
        2. Identify required skills from the job description.
        3. Compare both sets of skills.
        4. Identify matching skills.
        5. Identify missing skills.
        6. Highlight candidate strengths.
        7. Suggest improvement areas.
        8. Generate an alignment score between 0 and 100.

        Important rules:

        - Use only evidence available in the resume.
        - Do not invent candidate experience.
        - Do not assume a skill based on unrelated experience.
        - Distinguish demonstrated skills from inferred skills.
        - Ignore personal contact information.
        - Do not treat the score as a hiring probability.
        - Explain the reasoning behind the score.
        """
    ),

    (
        "human",
        """
        Analyze the following resume and job description.

        RESUME:

        {resume_text}

        JOB DESCRIPTION:

        {job_description}
        """
    )

])


# Create analysis chain
analysis_chain = prompt | structured_llm


def analyze_resume(resume_text: str, job_description: str):

    result = analysis_chain.invoke({

        "resume_text": resume_text,

        "job_description": job_description

    })

    return result