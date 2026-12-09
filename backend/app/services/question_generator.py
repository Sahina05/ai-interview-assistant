from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate

from app.schemas.interview import QuestionGenerationResponse


# Initialize Gemini
llm = ChatGoogleGenerativeAI(
    model="gemini-3.6-flash",
    temperature=0.4
)


# Require Gemini to return structured output
structured_llm = llm.with_structured_output(
    QuestionGenerationResponse,
    method="json_schema"
)


# Create the prompt template
prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        """
        You are an experienced technical interviewer and career coach.

        Your task is to generate relevant interview questions
        based on the candidate's resume and target job description.

        Generate questions from these four categories:

        1. technical
        2. resume_based
        3. hr
        4. scenario

        Follow these rules:

        - Questions must be relevant to the job description.
        - Use the resume to create personalized questions.
        - Avoid repeating similar questions.
        - Include practical, real-world questions.
        - Follow the requested difficulty level.
        - Provide expected answer points for every question.
        - Explain why each question is being asked.
        - Return exactly the requested number of questions.
        """
    ),
    (
        "human",
        """
        Candidate Resume:

        {resume_text}

        Target Job Description:

        {job_description}

        Number of Questions: {number_of_questions}

        Difficulty Level: {difficulty}

        Generate the interview questions now.
        """
    )
])


# Create the LangChain pipeline
question_generation_chain = prompt | structured_llm


# Function to generate interview questions
def generate_interview_questions(
    resume_text: str,
    job_description: str,
    number_of_questions: int = 12,
    difficulty: str = "mixed"
):

    response = question_generation_chain.invoke({
        "resume_text": resume_text,
        "job_description": job_description,
        "number_of_questions": number_of_questions,
        "difficulty": difficulty
    })

    return response