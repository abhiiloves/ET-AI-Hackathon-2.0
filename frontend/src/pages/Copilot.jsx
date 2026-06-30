import { useState, useRef, useEffect } from 'react';
import { api } from '../api.js';
import '../shared.css';

function getSessionId() {
  let id = sessionStorage.getItem('kb_session_id');
  if (!id) {
    id = 'session_' + Date.now();
    sessionStorage.setItem('kb_session_id', id);
  }
  return id;
}

export default function Copilot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const sessionId = useRef(getSessionId());
  const bottomRef = useRef(null);

  useEffect(() => {
    api.getChatHistory(sessionId.current).then((res) => {
      if (res.history?.length) {
        setMessages(res.history.map((h) => ({ role: h.role, content: h.content })));
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (question) => {
    const q = question || input.trim();
    if (!q || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: q }]);
    setLoading(true);
    try {
      const res = await api.chat(sessionId.current, q);
      setMessages((prev) => [...prev, {
        role: 'assistant',
        content: res.answer,
        sources: res.sources,
        confidence: res.confidence,
        related_pattern: res.related_pattern,
        recommendation: res.recommendation,
        follow_up_questions: res.follow_up_questions,
      }]);
    } catch (e) {
      setMessages((prev) => [...prev, { role: 'assistant', content: `Error: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel">
      <div className="panel-title">Expert Knowledge Copilot</div>
      <div style={{ minHeight: 320, maxHeight: 480, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 14 }}>
        {messages.length === 0 && (
          <div className="empty-state">Ask anything about your uploaded documents. Answers include source citations and confidence scores.</div>
        )}
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', gap: 8 }}>
            <div style={{
              width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 600,
              background: m.role === 'user' ? '#E0E7FF' : '#D1FAE5',
              color: m.role === 'user' ? '#3730A3' : '#065F46'
            }}>
              {m.role === 'user' ? 'You' : 'AI'}
            </div>
            <div style={{
              background: m.role === 'user' ? '#F3F4F6' : '#F9FAFB',
              borderRadius: 10, padding: '10px 14px', fontSize: 13, lineHeight: 1.5, flex: 1
            }}>
              <div>{m.content}</div>
              {m.sources?.length > 0 && (
                <div style={{ marginTop: 6, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {m.sources.map((s, j) => (
                    <span key={j} className="badge badge-info">{s}</span>
                  ))}
                </div>
              )}
              {m.confidence != null && (
                <div style={{ fontSize: 11, color: '#0F6E56', marginTop: 6 }}>Confidence: {m.confidence}%</div>
              )}
              {m.related_pattern && (
                <div style={{ fontSize: 12, color: '#92400E', marginTop: 6, background: '#FEF3C7', padding: '6px 10px', borderRadius: 6 }}>
                  ⚠️ {m.related_pattern}
                </div>
              )}
              {m.recommendation && (
                <div style={{ fontSize: 12, color: '#374151', marginTop: 6 }}>
                  <strong>Recommendation:</strong> {m.recommendation}
                </div>
              )}
              {m.follow_up_questions?.length > 0 && (
                <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {m.follow_up_questions.map((q, j) => (
                    <button
                      key={j}
                      onClick={() => send(q)}
                      style={{
                        textAlign: 'left', background: 'none', border: '1px solid #E5E7EB',
                        borderRadius: 6, padding: '6px 10px', fontSize: 12, color: '#1D9E75'
                      }}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && <div style={{ fontSize: 13, color: '#9CA3AF' }}>Thinking…</div>}
        <div ref={bottomRef} />
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Ask about equipment, procedures, compliance…"
          style={{
            flex: 1, padding: '10px 14px', borderRadius: 8,
            border: '1px solid #D1D5DB', fontSize: 13
          }}
        />
        <button className="btn-primary" onClick={() => send()} disabled={loading}>Ask</button>
      </div>
    </div>
  );
}
