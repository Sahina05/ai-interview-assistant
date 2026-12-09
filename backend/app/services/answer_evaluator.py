from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate

from app.schemas.interview import AnswerEvaluationResponse


# Initialize Gemini
llm = ChatGoogleGenerativeAI(
    model="gemini-3.6-flash",
    temperature=0.3
)


# Configure structured output
structured_llm = llm.with_structured_output(
    AnswerEvaluationResponse,
    method="json_schema"
)


# Create evaluation prompt
prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        """
        You are an experienced technical interviewer
        and professional interview coach.

        Your task is to evaluate a candidate's interview answer.

        Follow these rules:

        1. Evaluate the answer based on the interview question.
        2. Compare the answer with the expected answer points.
        3. Give a fair score between 0 and 10.
        4. Identify what the candidate explained correctly.
        5. Identify missing or incorrectly explained concepts.
        6. Provide specific improvement suggestions.
        7. Write an improved sample answer.
        8. Keep feedback constructive and educational.

        Important:
        - Do not give high scores to incomplete answers.
        - Do not penalize candidates for using different
          wording when the technical meaning is correct.
        - Do not invent experience or achievements for the candidate.
        - Evaluate only the content of the submitted answer.
        """
    ),
    (
        "human",
        """
        Interview Question:

        {question}

        Expected Answer Points:

        {expected_answer_points}

        Candidate's Answer:

        {candidate_answer}

        Evaluate the candidate's answer now.
        """
    )
])


# Create LangChain pipeline
answer_evaluation_chain = prompt | structured_llm


# Function to evaluate candidate answer
def evaluate_interview_answer(
    question: str,
    expected_answer_points: list,
    candidate_answer: str
):

    response = answer_evaluation_chain.invoke({
        "question": question,
        "expected_answer_points": expected_answer_points,
        "candidate_answer": candidate_answer
    })

    return response