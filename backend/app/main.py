from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import auth, movies, reviews, chatbot

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Movie Review Platform",
    description="AI-powered movie review platform with chatbot",
    version="1.0.0"
)

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(movies.router)
app.include_router(reviews.router)
app.include_router(chatbot.router)


@app.get("/")
def root():
    return {"message": "Movie Review Platform API is running!"}