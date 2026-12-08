
import os
import json

from dotenv import load_dotenv
from google import genai

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY was not found in the .env file.")

client = genai.Client(api_key=API_KEY)

MODEL_NAME = "gemini-3.5-flash-lite"


def generate_concern_analysis(concern):
    prompt = f"""
You are an AI assistant for NEMSU Cantilan.

Analyze the student's concern.

Concern:
{concern}

Choose exactly one category from:
Registrar, CITE, Cashier, OSAS.

SUMMARY RULES:
- Write a short summary using important details.
- Use one clear sentence.
- Keep the summary around 10 to 20 words.
- Do not simply copy the student's original concern.
- Do not invent or add information.

Return only valid JSON using this format:
{{
    "summary": "Short summary here",
    "category": "One category here"
}}
"""

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt,
        config={"response_mime_type": "application/json"}
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response.")

    result = json.loads(response.text)

    allowed_categories = ["Registrar", "CITE", "Cashier", "OSAS"]

    if result.get("category") not in allowed_categories:
        raise ValueError("Gemini returned an invalid office category.")

    if not result.get("summary"):
        raise ValueError("Gemini did not return a summary.")

    return {
        "summary": result["summary"],
        "category": result["category"]
    }
