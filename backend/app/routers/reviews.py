from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import Review, Movie, User
from app.schemas.schemas import ReviewCreate, ReviewUpdate, ReviewOut
from app.services.ai_service import generate_rating
from jose import jwt, JWTError
from app.config import settings
from fastapi.security import OAuth2PasswordBearer
from typing import List

router = APIRouter(prefix="/reviews", tags=["Reviews"])

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id = int(payload.get("sub"))
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired. Please log in again.")
    except Exception as e:
        print(f"Token decoding failed: {e}")
        print(f"Token: {token}")
        print(f"Secret: {settings.SECRET_KEY}")
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


@router.post("/", response_model=ReviewOut)
def create_review(review: ReviewCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Get or create movie
    movie = db.query(Movie).filter(Movie.movie_name == review.movie_name).first()
    if not movie:
        movie = Movie(movie_name=review.movie_name, number_of_reviews=0)
        db.add(movie)
        db.commit()
        db.refresh(movie)

    # Check if user already reviewed this movie
    existing = db.query(Review).filter(
        Review.movie_id == movie.id,
        Review.user_id == current_user.id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="You have already reviewed this movie")

    # Generate AI rating
    rating = generate_rating(review.review_text)

    # Create review
    new_review = Review(
        movie_id=movie.id,
        user_id=current_user.id,
        review_text=review.review_text,
        rating=rating
    )
    db.add(new_review)

    # Update movie review count
    movie.number_of_reviews += 1
    db.commit()
    db.refresh(new_review)
    return new_review


@router.put("/{review_id}", response_model=ReviewOut)
def update_review(review_id: int, review: ReviewUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    existing = db.query(Review).filter(
        Review.id == review_id,
        Review.user_id == current_user.id
    ).first()
    if not existing:
        raise HTTPException(status_code=404, detail="Review not found or not yours")

    # Regenerate AI rating based on new text
    existing.review_text = review.review_text
    existing.rating = generate_rating(review.review_text)
    db.commit()
    db.refresh(existing)
    return existing


@router.delete("/{review_id}")
def delete_review(review_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    review = db.query(Review).filter(
        Review.id == review_id,
        Review.user_id == current_user.id
    ).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found or not yours")

    # Decrement movie review count
    movie = db.query(Movie).filter(Movie.id == review.movie_id).first()
    if movie and movie.number_of_reviews > 0:
        movie.number_of_reviews -= 1

    db.delete(review)
    db.commit()
    return {"message": "Review deleted successfully"}


@router.get("/", response_model=List[ReviewOut])
def get_all_reviews(db: Session = Depends(get_db)):
    return db.query(Review).all()


@router.get("/movie/{movie_name}", response_model=List[ReviewOut])
def get_reviews_by_movie(movie_name: str, db: Session = Depends(get_db)):
    movie = db.query(Movie).filter(Movie.movie_name == movie_name).first()
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    return db.query(Review).filter(Review.movie_id == movie.id).all()