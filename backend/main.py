import os
import io
import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="AI-Powered Multi-Tool API")

# Enable CORS so your React frontend can communicate with the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your React app's domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

HF_TOKEN = os.getenv("HF_TOKEN")
HEADERS = {"Authorization": f"Bearer {HF_TOKEN}"}

# Hugging Face Model Endpoints
SUMMARIZE_MODEL = "https://api-inference.huggingface.co/models/facebook/bart-large-cnn"
IMAGE_MODEL = "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-xl-base-1.0"

# Pydantic Schemas for Request Validation
class SummarizeRequest(BaseModel):
    text: str

class ImageRequest(BaseModel):
    prompt: str

@app.post("/api/summarize")
async def summarize_text(payload: SummarizeRequest):
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="Text payload cannot be empty.")
        
    response = requests.post(SUMMARIZE_MODEL, headers=HEADERS, json={"inputs": payload.text})
    
    if response.status_code != 200:
        raise HTTPException(status_code=response.status_code, detail="Hugging Face API Error")
        
    result = response.json()
    # BART model returns a list containing a dict: [{'summary_text': '...'}]
    return {"summary": result[0]["summary_text"]}

@app.post("/api/generate-image")
async def generate_image(payload: ImageRequest):
    if not payload.prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt cannot be empty.")
        
    response = requests.post(IMAGE_MODEL, headers=HEADERS, json={"inputs": payload.prompt})
    
    if response.status_code != 200:
        raise HTTPException(status_code=response.status_code, detail="Failed to generate image")
        
    # Stable Diffusion returns raw binary image bytes (JPEG/PNG)
    return Response(content=response.content, media_type="image/jpeg")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
