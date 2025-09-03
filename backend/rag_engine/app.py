from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from rag_engine.rag_query import answer_query

app = FastAPI()

# ✅ Enable CORS for frontend and backend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5000",
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ Define request schema with optional chat history context
class Message(BaseModel):
    role: str
    content: str

class QueryRequest(BaseModel):
    query: str
    context: list[Message] | None = None  # Accepts chat history if provided

# ✅ Health check route
@app.get("/")
def read_root():
    return {"message": "✅ Legal RAG server is running"}

# ✅ Main query route with context support
@app.post("/query")
def get_legal_answer(request: QueryRequest):
    answer, sources = answer_query(request.query, request.context)
    return {
        "answer": answer,
        "sources": sources
    }
