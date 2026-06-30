const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function handleResponse(res) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || "Request failed");
  }
  return res.json();
}

export const api = {
  uploadDocument: async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_URL}/api/upload`, {
      method: "POST",
      body: formData,
    });
    return handleResponse(res);
  },

  getDocuments: async (domain) => {
    const url = domain ? `${API_URL}/api/documents?domain=${domain}` : `${API_URL}/api/documents`;
    const res = await fetch(url);
    return handleResponse(res);
  },

  getPatterns: async (domain) => {
    const url = domain ? `${API_URL}/api/patterns?domain=${domain}` : `${API_URL}/api/patterns`;
    const res = await fetch(url);
    return handleResponse(res);
  },

  getCompliance: async () => {
    const res = await fetch(`${API_URL}/api/compliance`);
    return handleResponse(res);
  },

  chat: async (sessionId, question, domain) => {
    const res = await fetch(`${API_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId, question, domain }),
    });
    return handleResponse(res);
  },

  getChatHistory: async (sessionId) => {
    const res = await fetch(`${API_URL}/api/chat/history/${sessionId}`);
    return handleResponse(res);
  },

  getDashboard: async () => {
    const res = await fetch(`${API_URL}/api/dashboard`);
    return handleResponse(res);
  },
};
