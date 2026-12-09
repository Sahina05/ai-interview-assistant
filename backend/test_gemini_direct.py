import os

from dotenv import load_dotenv
from google import genai
from google.genai import types

print("Starting direct Gemini test...", flush=True)

# Load environment variables
load_dotenv()

# Get API key
api_key = os.getenv("GOOGLE_API_KEY")

if not api_key:
    raise ValueError("API key not found!")

print("API key found!", flush=True)

# Initialize Google Gemini client
client = genai.Client(
    api_key=api_key,
    http_options=types.HttpOptions(
        timeout=120000
    )
)

print("Connecting to Gemini...", flush=True)

try:

    response = client.models.generate_content(
    model="gemini-3.6-flash",
    contents="What is AI? Answer in one sentence.",
    config=types.GenerateContentConfig(
        max_output_tokens=100,
        thinking_config=types.ThinkingConfig(
            thinking_level="LOW"
        )
    )
)

    print("\n========== GEMINI RESPONSE ==========\n")

    print(response.text)

    print("\n========== TEST SUCCESSFUL ==========")

except Exception as error:

    print("\n========== GEMINI ERROR ==========\n")

    print(type(error).__name__)
    print(str(error))

    print("\n========== TEST FAILED ==========")