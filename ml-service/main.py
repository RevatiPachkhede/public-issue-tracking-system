from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import re

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeRequest(BaseModel):
    text: str

class AnalyzeResponse(BaseModel):
    category: str
    priority: str

@app.post("/analyze", response_model=AnalyzeResponse)
def analyze_text(request: AnalyzeRequest):
    text = request.text.lower()
    
    # Simple Rule-based Category Logic
    category = "other"
    if re.search(r'road|pothole|street|sidewalk|asphalt|traffic', text):
        category = "road"
    elif re.search(r'water|leak|pipe|plumbing|flood|drain', text):
        category = "water"
    elif re.search(r'electricity|light|power|wire|spark|transformer', text):
        category = "electricity"
    elif re.search(r'sanitation|garbage|trash|waste|bin|dump', text):
        category = "sanitation"
        
    # Simple Rule-based Priority Logic
    priority = "Medium"
    if re.search(r'urgent|emergency|danger|hazard|flood|fire|spark|immediate', text):
        priority = "High"
    elif re.search(r'minor|small|slight', text):
        priority = "Low"
        
    return AnalyzeResponse(category=category, priority=priority)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
