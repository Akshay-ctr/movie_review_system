import os
from google import genai
from app.config import settings

os.environ["GOOGLE_API_KEY"] = settings.GEMINI_API_KEY


def get_client():
    return genai.Client(api_key=settings.GEMINI_API_KEY)


def generate_rating(review_text: str) -> int:
    client = get_client()
    prompt = f"""You are a movie review sentiment analyzer.
Based on the following movie review, generate a rating between 1 and 10.
1 means very negative, 10 means extremely positive.
Respond with ONLY a single integer between 1 and 10. Nothing else.

Review: "{review_text}"
"""
    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash-lite",
            contents=prompt
        )
        return max(1, min(10, int(response.text.strip())))
    except Exception as e:
        print(f"[RATING ERROR] {str(e)}")
        return 5


def answer_chatbot_query(question: str, context: str) -> str:
    client = get_client()
    prompt = f"""You are CineBot, a helpful assistant for a movie review platform called CineRate.
Use the database data below to answer the user's question accurately and helpfully.
If there are no reviews yet, say so clearly.

Database Data:
{context}

User Question: {question}

Give a clear, direct, friendly answer based only on the data above.
"""
    try:
        response = client.models.generate_content(
            model="gemini-2.0-flash-lite",
            contents=prompt
        )
        return response.text.strip()
    except Exception as e:
        print(f"[CHATBOT ERROR] {str(e)}")
        return f"Error: {str(e)}"