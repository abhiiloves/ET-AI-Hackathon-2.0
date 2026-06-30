import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))

generation_model = genai.GenerativeModel("gemini-1.5-pro")


def analyze_document(text):
    """Step 1: AI figures out domain, doc type, and what entities to extract."""
    prompt = f"""You are an industrial document analyst. Read the document below and respond with ONLY valid JSON (no markdown, no preamble).

Document text (truncated if long):
{text[:8000]}

Return JSON in this exact structure:
{{
  "domain": "Oil & Gas" | "IT" | "Healthcare" | "Construction" | "Manufacturing" | "Other",
  "doc_type": "Incident Report" | "Maintenance Record" | "Compliance Document" | "Inspection Report" | "Manual" | "Other",
  "title": "short descriptive title of the document",
  "summary": "2-3 sentence summary",
  "entities": {{
    "equipment_tags": ["list of equipment/asset identifiers mentioned"],
    "regulatory_references": ["list of standards/clauses/regulations cited, e.g. OISD-STD-105 Cl 6.3.1"],
    "personnel_roles": ["roles mentioned, not names, e.g. panel operator, shift-in-charge"],
    "dates": ["important dates mentioned"],
    "root_causes": ["root cause(s) identified in the document"],
    "violations": ["specific violations or non-compliances described"],
    "recommendations": ["recommendations or corrective actions listed"]
  }}
}}"""
    response = generation_model.generate_content(prompt)
    raw = response.text.strip()
    raw = raw.replace("```json", "").replace("```", "").strip()
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return {
            "domain": "Other",
            "doc_type": "Other",
            "title": "Untitled Document",
            "summary": "",
            "entities": {
                "equipment_tags": [], "regulatory_references": [],
                "personnel_roles": [], "dates": [], "root_causes": [],
                "violations": [], "recommendations": []
            }
        }


def get_embedding(text):
    """Generate a 768-dim embedding vector for semantic search."""
    result = genai.embed_content(
        model="models/text-embedding-004",
        content=text[:8000],
        task_type="retrieval_document"
    )
    return result["embedding"]


def get_query_embedding(text):
    result = genai.embed_content(
        model="models/text-embedding-004",
        content=text,
        task_type="retrieval_query"
    )
    return result["embedding"]


def detect_cross_document_pattern(new_doc_entities, new_doc_id, new_doc_filename, previous_docs):
    """Compare new document against ALL previous documents in the same domain
    to detect recurring violations / root causes."""
    if not previous_docs:
        return []

    context = json.dumps([
        {
            "id": d["id"],
            "filename": d["filename"],
            "entities": d["entities"]
        } for d in previous_docs
    ], indent=2)

    prompt = f"""You are a pattern-detection agent for industrial incident intelligence.

NEW DOCUMENT just uploaded:
filename: {new_doc_filename}
entities: {json.dumps(new_doc_entities, indent=2)}

PREVIOUSLY UPLOADED DOCUMENTS (same domain):
{context}

Task: Identify any recurring patterns (same violation type, same root cause category, same regulatory clause violated, same equipment failure mode) between the NEW document and the PREVIOUS documents.

Respond with ONLY valid JSON, an array of pattern objects (empty array if no pattern found):
[
  {{
    "pattern_type": "short name for the recurring issue, e.g. 'Work Permit System Violation'",
    "matching_document_ids": ["ids of previous documents that share this pattern"],
    "description": "1-2 sentence explanation of the pattern and why it matters",
    "severity": "LOW" | "MEDIUM" | "CRITICAL"
  }}
]

Severity rule: 1 prior match = LOW, 2 prior matches = MEDIUM, 3+ prior matches = CRITICAL."""

    response = generation_model.generate_content(prompt)
    raw = response.text.strip().replace("```json", "").replace("```", "").strip()
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return []


def answer_query(user_question, relevant_documents, chat_history, detected_patterns):
    """RAG-powered answer with citations, confidence, and pattern awareness."""
    doc_context = "\n\n".join([
        f"--- Document: {d['filename']} (Domain: {d['domain']}) ---\n"
        f"Summary: {d.get('entities', {}).get('summary', '')}\n"
        f"Content excerpt: {d['content_text'][:2000]}"
        for d in relevant_documents
    ])

    history_context = "\n".join([
        f"{h['role'].upper()}: {h['content']}" for h in chat_history[-10:]
    ])

    pattern_context = "\n".join([
        f"- {p['pattern_type']} (severity: {p['severity']}, seen in {p['occurrence_count']} documents): {p['description']}"
        for p in detected_patterns
    ]) or "No cross-document patterns detected yet."

    prompt = f"""You are KnowledgeBrain, an industrial knowledge intelligence copilot.

CONVERSATION HISTORY:
{history_context}

RELEVANT DOCUMENTS:
{doc_context}

DETECTED PATTERNS ACROSS ALL DOCUMENTS:
{pattern_context}

USER QUESTION:
{user_question}

Instructions:
- Answer using ONLY the document content provided above.
- Always cite the specific source document(s) by filename.
- If a detected pattern is relevant to this question, mention it.
- Give a confidence score (0-100%) based on how directly the documents support your answer.
- Suggest 2 relevant follow-up questions.

Respond with ONLY valid JSON:
{{
  "answer": "your direct answer",
  "sources": ["filename1", "filename2"],
  "confidence": 92,
  "related_pattern": "mention if relevant, else null",
  "recommendation": "actionable next step, else null",
  "follow_up_questions": ["question 1", "question 2"]
}}"""

    response = generation_model.generate_content(prompt)
    raw = response.text.strip().replace("```json", "").replace("```", "").strip()
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return {
            "answer": response.text,
            "sources": [d["filename"] for d in relevant_documents],
            "confidence": 70,
            "related_pattern": None,
            "recommendation": None,
            "follow_up_questions": []
        }


def map_compliance(entities, domain):
    """Generate compliance mapping suggestions for a document."""
    prompt = f"""Given these extracted entities from a {domain} document:
{json.dumps(entities, indent=2)}

Identify compliance status against relevant standards (OISD, Factory Act, PESO for Oil & Gas; ISO 27001/ITIL for IT; HIPAA for Healthcare; relevant local standards otherwise).

Respond with ONLY valid JSON, an array:
[
  {{
    "standard_name": "e.g. OISD-STD-105",
    "clause_reference": "e.g. Cl 6.3.1",
    "status": "compliant" | "gap",
    "gap_description": "description if status is gap, else empty string"
  }}
]"""
    response = generation_model.generate_content(prompt)
    raw = response.text.strip().replace("```json", "").replace("```", "").strip()
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return []
