
import os
import time
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Literal
from google import genai

# Load environment variables
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY is missing")

# Initialize Gemini
client = genai.Client(api_key=GEMINI_API_KEY)

MODEL_NAME = "gemini-3.8-flash"

# Create FastAPI application
app = FastAPI(title="AI Chatbot API")

# CORS configuration
# Add your actual frontend production URL here after deployment.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://ai-chatbot-deployment.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# Request models
class Message(BaseModel):
    role: Literal["user", "assistant"]
    content: str

class ChatRequest(BaseModel):
    messages: list[Message]

# Home API
@app.get("/")
def home():
    return {
        "message": "AI Chatbot Backend is Running!"
    }

# Chat API
@app.post("/chat")
def chat(request: ChatRequest):

    if not request.messages:
        raise HTTPException(
            status_code=400,
            detail="Messages cannot be empty"
        )

    try:
        conversation = []

        for message in request.messages:
            gemini_role = (
                "user" if message.role == "user" else "model"
            )

            conversation.append({
                "role": gemini_role,
                "parts": [{"text": message.content}]
            })

        start_time = time.perf_counter()

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=conversation
        )

        response_time = time.perf_counter() - start_time

        ai_reply = response.text

        if not ai_reply:
            raise ValueError("Gemini returned an empty response")

        print(f"Gemini response time: {response_time:.2f} seconds")

        return {
            "reply": ai_reply,
            "response_time": round(response_time, 2)
        }

    except Exception as error:
        print("Gemini API Error:", repr(error))

        raise HTTPException(
            status_code=502,
            detail="Gemini service is temporarily unavailable. Please try again."
        )
