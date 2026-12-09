import os

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

print("Starting Gemini test...", flush=True)

# Load environment variables
load_dotenv()

print("Checking API key...", flush=True)

api_key = os.getenv("GOOGLE_API_KEY")

if not api_key:
    raise ValueError("Gemini API key not found!")

print("API key found!", flush=True)

# Initialize Gemini
llm = ChatGoogleGenerativeAI(
    model="gemini-3.8-flash",
    google_api_key=api_key,
    temperature=0.3,
    timeout=30
)

print("Sending request to Gemini...", flush=True)

# Generate response
response = llm.invoke(
    "Explain Generative AI in three simple sentences."
)

print("\n========== GEMINI RESPONSE ==========\n")

print(response.content)

print("\n========== TEST COMPLETED ==========")