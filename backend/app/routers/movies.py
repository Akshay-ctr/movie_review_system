from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import Movie
from app.schemas.schemas import MovieOut
from typing import List

router = APIRouter(prefix="/movies", tags=["Movies"])


@router.get("/", response_model=List[MovieOut])
def get_all_movies(db: Session = Depends(get_db)):
    return db.query(Movie).all()


@router.get("/{movie_name}", response_model=MovieOut)
def get_movie(movie_name: str, db: Session = Depends(get_db)):
    from fastapi import HTTPException
    movie = db.query(Movie).filter(Movie.movie_name == movie_name).first()
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    return movie