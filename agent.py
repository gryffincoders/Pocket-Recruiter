from typing import TypedDict
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser, JsonOutputParser
import requests
from bs4 import BeautifulSoup
from langgraph.graph import StateGraph, END
import json



# Shared Model Instance
llm = ChatGoogleGenerativeAI(
    model="gemini-flash-latest",
    google_api_key=GOOGLE_API_KEY,
    temperature=0.7
)

# --- SHARED TOOLS ---
def scrape_job_logic(url: str):
    """Helper function to scrape job text"""
    print(f"--- SCRAPING: {url} ---")
    try:
        headers = {"User-Agent": "Mozilla/5.0"}
        response = requests.get(url, headers=headers, timeout=10)
        soup = BeautifulSoup(response.content, 'html.parser')
        text = soup.get_text(strip=True)[:5000] # Limit tokens
        return text
    except Exception as e:
        print(f"Scraping Error: {e}")
        return "Could not load job description."

# ==========================================
#  TASK 1: COVER LETTER AGENT (LangGraph)
# ==========================================

# ⚠️ 'total=False' allows us to start with missing data (like job_description)
class AgentState(TypedDict, total=False):
    resume_text: str
    job_url: str
    job_description: str
    final_cover_letter: str

def research_node(state: AgentState):
    # Uses the shared scraper logic
    description = scrape_job_logic(state['job_url'])
    return {"job_description": description}

def writer_node(state: AgentState):
    print("--- WRITING COVER LETTER ---")
    prompt = ChatPromptTemplate.from_template(
        """
        You are an expert career coach.
        RESUME: {resume_text}
        JOB DESCRIPTION: {job_description}
        TASK: Write a concise, high-impact cover letter (under 200 words).
        """
    )
    chain = prompt | llm | StrOutputParser()
    try:
        result = chain.invoke({
            "resume_text": state["resume_text"],
            "job_description": state.get("job_description", "No Job Description")
        })
        return {"final_cover_letter": result}
    except Exception as e:
        return {"final_cover_letter": f"AI Error: {str(e)}"}

# Build the Graph
workflow = StateGraph(AgentState)
workflow.add_node("researcher", research_node)
workflow.add_node("writer", writer_node)
workflow.set_entry_point("researcher")
workflow.add_edge("researcher", "writer")
workflow.add_edge("writer", END)
app_graph = workflow.compile()


# ==========================================
#  TASK 2: INTERVIEW COACH
# ==========================================
def generate_interview_questions(job_url: str):
    """Scrapes the job and returns questions"""
    job_text = scrape_job_logic(job_url)
    
    prompt = ChatPromptTemplate.from_template(
        """
        Based on this job description, list 3 Technical Questions and 2 Behavioral Questions.
        JOB DESCRIPTION: {job_text}
        """
    )
    chain = prompt | llm | StrOutputParser()
    return chain.invoke({"job_text": job_text})


# ==========================================
#  TASK 3: RESUME ROASTER
# ==========================================
def roast_my_resume(resume_text: str, job_url: str):
    """Compares resume to job and returns JSON"""
    job_text = scrape_job_logic(job_url)
    
    prompt = ChatPromptTemplate.from_template(
        """
        You are a brutal tech recruiter. Compare this resume to the job description.
        Return a valid JSON object with these exact keys:
        - "score" (integer 0-100)
        - "red_flags" (list of strings)
        - "missing_keywords" (list of strings)
        - "advice" (string)

        RESUME: {resume_text}
        JOB: {job_text}
        """
    )
    # Using JsonOutputParser to ensure strict JSON format
    chain = prompt | llm | JsonOutputParser()
    return chain.invoke({"resume_text": resume_text, "job_text": job_text})


# ==========================================
#  TASK 4: CAREER COACH CHAT
# ==========================================
def ask_career_coach(question: str):
    """Simple chat response"""
    prompt = ChatPromptTemplate.from_template(
        "You are a helpful career mentor. Answer this question concisely: {question}"
    )
    chain = prompt | llm | StrOutputParser()
    return chain.invoke({"question": question})