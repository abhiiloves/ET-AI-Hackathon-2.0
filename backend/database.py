import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

supabase: Client = create_client(
    os.environ.get("SUPABASE_URL"),
    os.environ.get("SUPABASE_ANON_KEY")
)

def save_document(filename, domain, doc_type, content_text, entities, embedding):
    data = {
        "filename": filename,
        "domain": domain,
        "doc_type": doc_type,
        "content_text": content_text,
        "entities": entities,
        "embedding": embedding
    }
    result = supabase.table("documents").insert(data).execute()
    return result.data[0] if result.data else None

def get_all_documents(domain=None):
    query = supabase.table("documents").select("*")
    if domain:
        query = query.eq("domain", domain)
    result = query.order("upload_date", desc=False).execute()
    return result.data or []

def save_pattern(domain, pattern_type, severity, document_ids, description):
    # Check if pattern already exists
    existing = supabase.table("patterns")\
        .select("*")\
        .eq("domain", domain)\
        .eq("pattern_type", pattern_type)\
        .execute()

    if existing.data:
        pattern = existing.data[0]
        doc_ids = list(set(pattern["document_ids"] + document_ids))
        updated = supabase.table("patterns").update({
            "document_ids": doc_ids,
            "occurrence_count": len(doc_ids),
            "severity": severity,
            "description": description,
            "last_detected": "now()"
        }).eq("id", pattern["id"]).execute()
        return updated.data[0] if updated.data else None
    else:
        data = {
            "domain": domain,
            "pattern_type": pattern_type,
            "severity": severity,
            "document_ids": document_ids,
            "occurrence_count": len(document_ids),
            "description": description
        }
        result = supabase.table("patterns").insert(data).execute()
        return result.data[0] if result.data else None

def get_patterns(domain=None):
    query = supabase.table("patterns").select("*")
    if domain:
        query = query.eq("domain", domain)
    result = query.order("occurrence_count", desc=True).execute()
    return result.data or []

def save_chat_message(session_id, role, content, documents_referenced=None):
    data = {
        "session_id": session_id,
        "role": role,
        "content": content,
        "documents_referenced": documents_referenced or []
    }
    result = supabase.table("chat_history").insert(data).execute()
    return result.data[0] if result.data else None

def get_chat_history(session_id):
    result = supabase.table("chat_history")\
        .select("*")\
        .eq("session_id", session_id)\
        .order("timestamp", desc=False)\
        .execute()
    return result.data or []

def save_compliance(document_id, standard_name, clause_reference, status, gap_description):
    data = {
        "document_id": document_id,
        "standard_name": standard_name,
        "clause_reference": clause_reference,
        "status": status,
        "gap_description": gap_description
    }
    result = supabase.table("compliance_mappings").insert(data).execute()
    return result.data[0] if result.data else None

def get_compliance_summary():
    result = supabase.table("compliance_mappings").select("*").execute()
    data = result.data or []
    summary = {}
    for item in data:
        std = item["standard_name"]
        if std not in summary:
            summary[std] = {"total": 0, "compliant": 0, "gaps": []}
        summary[std]["total"] += 1
        if item["status"] == "compliant":
            summary[std]["compliant"] += 1
        else:
            summary[std]["gaps"].append({
                "clause": item["clause_reference"],
                "description": item["gap_description"]
            })
    for std in summary:
        total = summary[std]["total"]
        compliant = summary[std]["compliant"]
        summary[std]["percentage"] = round((compliant / total) * 100) if total > 0 else 0
    return summary
