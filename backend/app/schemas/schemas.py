from pydantic import BaseModel
from typing import Optional


# Auth Schemas
class UserCreate(BaseModel):
    username: str
    password: str

class UserOut(BaseModel):
    id: int
    username: str

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str


# Movie Schemas
class MovieOut(BaseModel):
    id: int
    movie_name: str
    number_of_reviews: int

    class Config:
        from_attributes = True


# Review Schemas
class ReviewCreate(BaseModel):
    movie_name: str
    review_text: str

class ReviewUpdate(BaseModel):
    review_text: str

class ReviewOut(BaseModel):
    id: int
    movie_id: int
    user_id: int
    review_text: str
    rating: int
    movie: MovieOut
    user: UserOut

    class Config:
        from_attributes = True


# Chatbot Schemas
class ChatbotQuery(BaseModel):
    question: str

class ChatbotResponse(BaseModel):
    answer: str