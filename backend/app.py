import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel,Field
from fake_detector import analyze_news
from fastapi import HTTPException

app = FastAPI()

allowed_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://127.0.0.1:5500,http://localhost:5500"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
class NewsInput(BaseModel):
    text: str = Field(
        ...,
        min_length=10,
        max_length=10000
    )

@app.get("/")
def home():
    return {"message": "Authentix AI backend is running"}

@app.post("/analyze")
def analyze(input_data: NewsInput):
    try:
        result = analyze_news(input_data.text)
        return result
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred while analyzing the claim. Please try again."
        )