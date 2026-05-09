from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import Review, Movie, User
from app.schemas.schemas import ChatbotQuery, ChatbotResponse
from app.services.ai_service import answer_chatbot_query

router = APIRouter(prefix="/chatbot", tags=["Chatbot"])


def build_context(db: Session) -> str:
    reviews = db.query(Review).all()
    movies = db.query(Movie).all()
    users = db.query(User).all()

    if not reviews:
        return "No reviews have been submitted on CineRate yet."

    context = "=== MOVIES ===\n"
    for movie in movies:
        movie_reviews = [r for r in reviews if r.movie_id == movie.id]
        avg = sum(r.rating for r in movie_reviews) / len(movie_reviews) if movie_reviews else 0
        context += f"- {movie.movie_name} | Total Reviews: {movie.number_of_reviews} | Avg Rating: {avg:.1f}/10\n"

    context += "\n=== ALL REVIEWS ===\n"
    for review in reviews:
        context += (
            f"- Movie: {review.movie.movie_name} | "
            f"User: {review.user.username} | "
            f"Rating: {review.rating}/10 | "
            f"Review: {review.review_text}\n"
        )

    context += "\n=== USERS ===\n"
    for user in users:
        count = len([r for r in reviews if r.user_id == user.id])
        context += f"- {user.username} | Reviews written: {count}\n"

    return context


@router.post("/", response_model=ChatbotResponse)
def chatbot(query: ChatbotQuery, db: Session = Depends(get_db)):
    try:
        context = build_context(db)
        print(f"[CHATBOT] Question: {query.question}")
        print(f"[CHATBOT] Context preview: {context[:300]}")
        answer = answer_chatbot_query(query.question, context)
        print(f"[CHATBOT] Answer: {answer[:200]}")
        return {"answer": answer}
    except Exception as e:
        print(f"[CHATBOT ERROR] {str(e)}")
        return {"answer": f"Sorry, something went wrong: {str(e)}"}