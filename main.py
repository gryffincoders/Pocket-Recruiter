from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from agent import app_graph, generate_interview_questions, roast_my_resume, ask_career_coach
import io
from pypdf import PdfReader

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- HELPER: PDF TO TEXT ---
def extract_text_from_pdf(file_bytes):
    try:
        pdf = PdfReader(io.BytesIO(file_bytes))
        text = ""
        for page in pdf.pages:
            text += page.extract_text() or ""
        return text
    except Exception as e:
        print(f"PDF Error: {e}")
        return ""

# --- ENDPOINTS ---

# 1. GENERATE APPLICATION (Modified to accept File Upload)
@app.post("/generate-application")
async def generate_application(
    file: UploadFile = File(...), 
    job_url: str = Form(...)
):
    print(f"--- RECEIVED FILE: {file.filename} ---")
    
    # Read and parse the PDF here on the server
    content = await file.read()
    resume_text = extract_text_from_pdf(content)
    
    if not resume_text:
        raise HTTPException(status_code=400, detail="Could not read text from PDF")

    # Now pass the text to your AI Agent
    result = app_graph.invoke({
        "resume_text": resume_text,
        "job_url": job_url
    })
    
    return {"cover_letter": result["final_cover_letter"], "parsed_resume": resume_text}

# 2. INTERVIEW PREP (Keep as JSON)
class InterviewRequest(BaseModel):
    job_url: str

@app.post("/generate-interview")
async def run_interview(req: InterviewRequest):
    result = generate_interview_questions(req.job_url)
    return {"questions": result}

# 3. RESUME ROAST (Keep as JSON - expects text from the phone's memory)
class RoastRequest(BaseModel):
    resume_text: str
    job_url: str

@app.post("/roast-resume")
async def run_roast(req: RoastRequest):
    result = roast_my_resume(req.resume_text, req.job_url)
    return result

# 4. CAREER COACH (Keep as JSON)
class CoachRequest(BaseModel):
    question: str

@app.post("/chat-coach")
async def run_coach(req: CoachRequest):
    result = ask_career_coach(req.question)
    return {"answer": result}