
import os
import time
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Literal

from google import genai


# 1. Load environment variables
load_dotenv()

# 2. Get Gemini API key
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY is missing in .env file")

# 3. Create Gemini client
client = genai.Client(api_key=GEMINI_API_KEY)

# Choose Gemini model
MODEL_NAME = "gemini-3.8-flash"


# 4. Create FastAPI application
app = FastAPI()


# 5. Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
         "https://ai-chatbot-deployment.vercel.app",
           "https://ai-chatbot-deployment-c5osuop4b-shivanisalwe77s-projects.vercel.app",
         
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 6. Define message structure
class Message(BaseModel):
    role: Literal["user", "assistant"]
    content: str


# 7. Define chat request structure
class ChatRequest(BaseModel):
    messages: list[Message]


# 8. Home API
@app.get("/")
def home():
    return {
        "message": "AI Chatbot Backend is Running!"
    }


# 9. Chat API
@app.post("/chat")
def chat(request: ChatRequest):

    try:
        # Convert frontend messages into Gemini format
        conversation = []

        for message in request.messages:
            gemini_role = (
                "user" if message.role == "user" else "model"
            )

            conversation.append({
                "role": gemini_role,
                "parts": [
                    {"text": message.content}
                ]
            })

        # Start measuring Gemini response time
        start_time = time.perf_counter()

        # Send conversation to Gemini
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=conversation
        )

        # Stop measuring time
        end_time = time.perf_counter()

        # Calculate total time
        response_time = end_time - start_time

        print(f"Gemini response time: {response_time:.2f} seconds")

        # Get generated AI response
        ai_reply = response.text

        if not ai_reply:
            raise ValueError("Gemini returned an empty response")

        # Return response to React
        return {
            "reply": ai_reply,
            "response_time": round(response_time, 2)
        }

    except Exception as error:
        print("Gemini API Error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to generate AI response. Check your API key, model availability, or API quota."
        )
