# KnowledgeBrain 🧠

**Universal Industrial Knowledge Intelligence Platform** — Built for Economic Times Hackathon 2026

> KnowledgeBrain doesn't just search your documents — it connects the dots between them. Upload incident reports, maintenance records, and compliance documents over time, and watch the system automatically detect recurring failure patterns that no single engineer could spot alone.

---

## 🎯 The Problem

Industrial organizations generate thousands of documents — maintenance records, safety procedures, inspection reports, incident investigations — across structured and unstructured formats. These documents sit in silos. Critical patterns (a recurring violation, a repeated root cause) stay invisible because no one has time to manually cross-reference every report ever filed.

**Real example:** Three separate OISD-published incident investigations — a furnace explosion, a fatal accident, and a fatal fire — spanning 9 months, all trace back to the same root cause: **Work Permit System violations**. No individual review caught this. KnowledgeBrain does, automatically.

## ✨ What It Does

| Feature | Description |
|---|---|
| **Universal Document Ingestion** | Upload any PDF — system auto-detects domain (Oil & Gas, IT, Healthcare, etc.) and document type, no manual tagging required |
| **AI Entity Extraction** | Equipment tags, regulatory references, root causes, violations, and recommendations extracted automatically via Gemini |
| **Cross-Document Pattern Detection** | Every new document is compared against all previously uploaded documents in the same domain. Recurring issues trigger automatic severity-scored alerts (LOW / MEDIUM / CRITICAL) |
| **Expert Knowledge Copilot** | RAG-powered chat that answers questions across your full document corpus, with source citations and confidence scores |
| **Compliance Intelligence** | Automatic mapping against regulatory standards (OISD, Factory Act, PESO, ISO, HIPAA) with gap detection |
| **Persistent Knowledge Base** | Nothing resets. Knowledge compounds with every document uploaded — exactly how it works in the real world |

## 🏗️ Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────────┐
│   Frontend   │ ──── │   Backend    │ ──── │    Database      │
│   (Vercel)   │ API  │  (Railway)   │      │   (Supabase)     │
│   React+Vite │ ───▶ │   FastAPI    │ ───▶ │  PostgreSQL +     │
└─────────────┘      └──────┬───────┘      │  pgvector         │
                             │              └─────────────────┘
                             ▼
                      ┌──────────────┐
                      │  Gemini API   │
                      │ (Analysis +   │
                      │  Embeddings + │
                      │  RAG Chat)    │
                      └──────────────┘
```

**Pipeline on every upload:**
1. Extract text from PDF
2. Gemini analyzes document → auto-detects domain, type, and extracts structured entities
3. Generate 768-dim embedding for semantic search
4. Store permanently in Supabase (PostgreSQL + pgvector)
5. Compare against all prior documents in the same domain → detect recurring patterns
6. Auto-map against relevant compliance standards
7. Surface alerts and insights on the dashboard

## 🛠️ Tech Stack

- **AI/LLM:** Google Gemini 1.5 Pro (analysis, RAG) + text-embedding-004 (vector search)
- **Backend:** FastAPI (Python)
- **Database:** Supabase (PostgreSQL + pgvector extension)
- **Frontend:** React + Vite
- **Deployment:** Railway (backend) + Vercel (frontend)

## 🚀 Setup Instructions

### 1. Database (Supabase)
1. Create a free project at [supabase.com](https://supabase.com)
2. Open SQL Editor → run the contents of [`supabase_schema.sql`](./supabase_schema.sql)
3. Copy your Project URL and Anon Key from Settings → API

### 2. Backend (Railway)
```bash
cd backend
cp .env.example .env
# Fill in SUPABASE_URL, SUPABASE_ANON_KEY, GEMINI_API_KEY in .env
pip install -r requirements.txt
uvicorn main:app --reload
```
For deployment: push to GitHub, connect repo to [Railway](https://railway.app), set the same environment variables in Railway's dashboard, set root directory to `/backend`.

### 3. Frontend (Vercel)
```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL to your deployed Railway backend URL
npm install
npm run dev
```
For deployment: connect repo to [Vercel](https://vercel.com), set root directory to `/frontend`, add `VITE_API_URL` environment variable pointing to your live Railway backend.

## 📊 Demo Flow

1. **Upload** a real industrial incident report (PDF) → watch entities get extracted live
2. **Upload** a second related report → system detects a recurring pattern automatically
3. **Upload** a third → pattern escalates to **CRITICAL**, with full cross-document evidence
4. **Ask the Copilot**: *"What is the most common root cause across all incidents?"* → cited, confidence-scored answer
5. **View Compliance Dashboard** → see automatic regulatory gap mapping

## 🏆 Why This Matters

Built against the Economic Times Hackathon 2026 "Lessons Learned & Failure Intelligence Engine" track — KnowledgeBrain analyzes incident reports, near-miss records, and audit findings to identify systemic patterns invisible to individual review, and proactively surfaces warnings before similar conditions recur.

| Judging Criteria | How KnowledgeBrain Addresses It |
|---|---|
| **Innovation (25%)** | Cross-time, cross-document pattern detection — not single-document Q&A |
| **Business Impact (25%)** | Demonstrated on real OISD incident data; directly maps to prevented fatalities and equipment loss |
| **Technical Excellence (20%)** | RAG + persistent vector memory + automated domain detection |
| **Scalability (15%)** | Domain-agnostic — works for Oil & Gas, IT, Healthcare, Construction, or any industry |
| **User Experience (15%)** | Mobile-responsive, zero-configuration, proactive alerts |

## 📁 Project Structure

```
KnowledgeBrain/
├── backend/
│   ├── main.py            # FastAPI app + all API routes
│   ├── ai_engine.py        # Gemini integration: analysis, embeddings, RAG, patterns
│   ├── database.py         # Supabase operations
│   ├── ingestion.py        # PDF text extraction
│   ├── requirements.txt
│   ├── railway.toml
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Tab navigation shell
│   │   ├── api.js           # Backend API client
│   │   └── pages/
│   │       ├── Dashboard.jsx
│   │       ├── Upload.jsx
│   │       ├── Copilot.jsx
│   │       ├── Patterns.jsx
│   │       └── Compliance.jsx
│   ├── package.json
│   └── vercel.json
├── supabase_schema.sql      # Run this in Supabase SQL Editor
└── README.md
```

## 🔗 Live Demo

- **Frontend:** _add Vercel URL after deployment_
- **Backend API:** _add Railway URL after deployment_

---

Built for ET Hackathon 2026 · Deadline: July 22
