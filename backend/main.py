"""
PDF Q&A Backend — FastAPI
=========================
HOW IT WORKS:
1. User uploads a PDF via POST /upload
2. We extract text from every page using PyMuPDF
3. We split the text into overlapping chunks (e.g. 1500 chars each)
4. Each chunk is converted into a vector embedding using Hugging Face Inference API (free)
5. All embeddings are stored in ChromaDB (an in-memory vector database)
6. When the user asks a question via POST /ask:
   a. We embed the question too
   b. We search ChromaDB for the top-N most similar chunks (semantic search)
   c. We send those chunks + the question to Claude as context
   d. Claude answers using only that context — this is RAG!
"""

import os
import uuid
import fitz  # PyMuPDF — reads PDF files
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import chromadb
import anthropic

# Configure Anthropic
client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])

# Local embeddings (lightweight, no API key needed)
from fastembed import TextEmbedding
embed_model = TextEmbedding("BAAI/bge-small-en-v1.5")  # fast, ~50MB download on first run

# ─────────────────────────────────────────
# App Setup
# ─────────────────────────────────────────

app = FastAPI(title="PDF Q&A API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ChromaDB — ephemeral (in-memory) vector store
chroma_client = chromadb.EphemeralClient()

# ─────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────

def extract_text_from_pdf(file_bytes: bytes) -> str:
    doc = fitz.open(stream=file_bytes, filetype="pdf")
    full_text = ""
    for page in doc:
        full_text += page.get_text()
    return full_text


def chunk_text(text: str, chunk_size: int = 1500, overlap: int = 100) -> list[str]:
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end])
        start += chunk_size - overlap
    return chunks


def embed_texts(texts: list[str]) -> list[list[float]]:
    """Generate embeddings locally using fastembed (fast, no API needed)."""
    return [embedding.tolist() for embedding in embed_model.embed(texts)]


# ─────────────────────────────────────────
# Routes
# ─────────────────────────────────────────

@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    file_bytes = await file.read()
    text = extract_text_from_pdf(file_bytes)

    if not text.strip():
        raise HTTPException(status_code=422, detail="PDF appears to have no extractable text.")

    chunks = chunk_text(text)
    embeddings = embed_texts(chunks)

    doc_id = str(uuid.uuid4())
    collection = chroma_client.create_collection(name=doc_id)
    collection.add(
        ids=[f"chunk_{i}" for i in range(len(chunks))],
        embeddings=embeddings,
        documents=chunks,
    )

    return {
        "document_id": doc_id,
        "filename": file.filename,
        "chunks_indexed": len(chunks),
        "message": "PDF processed successfully."
    }


class QuestionRequest(BaseModel):
    document_id: str
    question: str


@app.post("/ask")
async def ask_question(body: QuestionRequest):
    try:
        collection = chroma_client.get_collection(name=body.document_id)
    except Exception:
        raise HTTPException(status_code=404, detail="Document not found. Please re-upload.")

    question_embedding = embed_texts([body.question])[0]

    results = collection.query(
        query_embeddings=[question_embedding],
        n_results=min(5, collection.count()),
    )
    relevant_chunks = results["documents"][0]
    context = "\n\n---\n\n".join(relevant_chunks)

    prompt = f"""You are a helpful assistant that answers questions based ONLY on the provided document context.
If the answer is not found in the context, say "I couldn't find that information in the document."

DOCUMENT CONTEXT:
{context}

USER QUESTION:
{body.question}

Answer concisely and accurately based on the context above."""

    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1024,
        messages=[{"role": "user", "content": prompt}],
    )
    answer = response.content[0].text

    return {
        "answer": answer,
        "sources": relevant_chunks,
    }


@app.get("/health")
def health():
    return {"status": "ok"}