# DocuMind — AI-Powered PDF Q&A

> Upload any PDF and chat with it using AI. Answers are grounded in your document — no hallucination.

---

## How it works (RAG Pipeline)

```
PDF Upload
  ├── Extract text (PyMuPDF)
  ├── Split into 1500-char overlapping chunks
  ├── Embed each chunk (sentence-transformers, runs locally)
  └── Store vectors in ChromaDB (in-memory)

User Question
  ├── Embed the question (same model)
  ├── Find top 5 most similar chunks (semantic search)
  ├── Send chunks + question to Gemini as context
  └── Gemini answers using ONLY your document
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Backend | FastAPI (Python) |
| PDF Parsing | PyMuPDF |
| Embeddings | sentence-transformers (`all-MiniLM-L6-v2`) — free, runs locally |
| Vector DB | ChromaDB (in-memory) |
| LLM | Google Gemini 2.0 Flash |

---

## Project Structure

```
documind/
├── backend/
│   ├── main.py              # FastAPI — full RAG pipeline
│   └── requirements.txt
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── styles.css
│       ├── main.jsx
│       ├── components/
│       │   ├── ChatInput.jsx
│       │   ├── ChatMessage.jsx
│       │   └── UploadZone.jsx
│       ├── hooks/
│       │   └── useChat.js
│       └── utils/
│           └── api.js
│
├── .gitignore
└── README.md
```

---

## Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- Free [Gemini API key](https://aistudio.google.com/apikey)

### 1. Clone
```bash
git clone https://github.com/sillyNik/AI-Powered-Document-Q-A.git
cd AI-Powered-Document-Q-A
```

### 2. Backend
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
export GEMINI_API_KEY="your-key-here"
uvicorn main:app --reload --port 8000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**, drop in a PDF, start chatting!

---

## Key concepts demonstrated

- **RAG** — Retrieval-Augmented Generation
- **Vector embeddings** — semantic meaning as numbers
- **Semantic search** — finding relevant text by meaning, not keywords
- **Custom React hooks** — separating logic from UI
- **FastAPI** — async Python REST API
- **Full-stack integration** — React ↔ Python backend
