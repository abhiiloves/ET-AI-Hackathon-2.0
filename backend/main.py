import os
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

from ingestion import extract_text
from ai_engine import (
    analyze_document, get_embedding, get_query_embedding,
    detect_cross_document_pattern, answer_query, map_compliance
)
from database import (
    save_document, get_all_documents, save_pattern, get_patterns,
    save_chat_message, get_chat_history, save_compliance, get_compliance_summary
)

app = FastAPI(title="KnowledgeBrain API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    session_id: str
    question: str
    domain: Optional[str] = None


@app.get("/")
def root():
    return {"status": "KnowledgeBrain API is live", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/upload")
async def upload_document(file: UploadFile = File(...)):
    try:
        file_bytes = await file.read()
        text = extract_text(file.filename, file_bytes)

        if not text or len(text) < 20:
            raise HTTPException(status_code=400, detail="Could not extract readable text from this file.")

        # Step 1: AI analyzes document — domain, type, entities (auto-detected)
        analysis = analyze_document(text)
        domain = analysis.get("domain", "Other")
        doc_type = analysis.get("doc_type", "Other")
        entities = analysis.get("entities", {})
        entities["summary"] = analysis.get("summary", "")
        entities["title"] = analysis.get("title", file.filename)

        # Step 2: Generate embedding for semantic search
        embedding = get_embedding(text)

        # Step 3: Store permanently
        saved_doc = save_document(file.filename, domain, doc_type, text, entities, embedding)

        # Step 4: Compare against ALL previous documents in same domain
        previous_docs = [d for d in get_all_documents(domain=domain) if d["id"] != saved_doc["id"]]
        patterns_found = detect_cross_document_pattern(
            entities, saved_doc["id"], file.filename, previous_docs
        )

        saved_patterns = []
        for p in patterns_found:
            matching_ids = p.get("matching_document_ids", []) + [saved_doc["id"]]
            saved_p = save_pattern(
                domain=domain,
                pattern_type=p["pattern_type"],
                severity=p["severity"],
                document_ids=matching_ids,
                description=p["description"]
            )
            if saved_p:
                saved_patterns.append(saved_p)

        # Step 5: Compliance mapping
        compliance_items = map_compliance(entities, domain)
        for c in compliance_items:
            save_compliance(
                document_id=saved_doc["id"],
                standard_name=c["standard_name"],
                clause_reference=c.get("clause_reference", ""),
                status=c["status"],
                gap_description=c.get("gap_description", "")
            )

        return {
            "document": saved_doc,
            "analysis": analysis,
            "patterns_detected": saved_patterns,
            "compliance_mapped": compliance_items
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/documents")
def list_documents(domain: Optional[str] = None):
    docs = get_all_documents(domain=domain)
    # Strip embeddings from response payload (large + not needed by frontend)
    for d in docs:
        d.pop("embedding", None)
    return {"documents": docs, "count": len(docs)}


@app.get("/api/patterns")
def list_patterns(domain: Optional[str] = None):
    patterns = get_patterns(domain=domain)
    return {"patterns": patterns, "count": len(patterns)}


@app.get("/api/compliance")
def compliance_summary():
    return get_compliance_summary()


@app.post("/api/chat")
def chat(req: ChatRequest):
    try:
        all_docs = get_all_documents(domain=req.domain)
        for d in all_docs:
            d.pop("embedding", None)

        history = get_chat_history(req.session_id)
        patterns = get_patterns(domain=req.domain)

        # Simple relevance: use all docs if corpus is small (hackathon scale);
        # production version would do vector similarity search via pgvector.
        relevant_docs = all_docs[-8:] if all_docs else []

        result = answer_query(req.question, relevant_docs, history, patterns)

        save_chat_message(req.session_id, "user", req.question)
        save_chat_message(
            req.session_id, "assistant", result["answer"],
            documents_referenced=result.get("sources", [])
        )

        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/chat/history/{session_id}")
def chat_history(session_id: str):
    return {"history": get_chat_history(session_id)}


@app.get("/api/dashboard")
def dashboard_metrics():
    docs = get_all_documents()
    patterns = get_patterns()
    compliance = get_compliance_summary()

    critical_patterns = [p for p in patterns if p["severity"] == "CRITICAL"]

    return {
        "total_documents": len(docs),
        "total_patterns": len(patterns),
        "critical_alerts": len(critical_patterns),
        "domains": list(set(d["domain"] for d in docs)),
        "compliance_summary": compliance,
        "recent_documents": sorted(docs, key=lambda x: x["upload_date"], reverse=True)[:5],
        "top_patterns": sorted(patterns, key=lambda x: x["occurrence_count"], reverse=True)[:5]
    }


if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
