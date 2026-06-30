import { useEffect, useState } from 'react';
import { api } from '../api.js';
import '../shared.css';

export default function Patterns() {
  const [patterns, setPatterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getPatterns()
      .then((res) => setPatterns(res.patterns))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-text">Loading patterns…</div>;
  if (error) return <div className="error-box">{error}</div>;

  return (
    <div className="panel">
      <div className="panel-title">Cross-Document Pattern Intelligence</div>
      {patterns.length === 0 ? (
        <div className="empty-state">
          No patterns detected yet. Upload 2 or more related documents (same domain) —
          KnowledgeBrain will automatically detect recurring issues across them.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {patterns.map((p) => (
            <div key={p.id} style={{
              padding: 16, borderRadius: 10, background: '#F9FAFB',
              borderLeft: `4px solid ${p.severity === 'CRITICAL' ? '#E24B4A' : p.severity === 'MEDIUM' ? '#BA7517' : '#1D9E75'}`
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 15, fontWeight: 600 }}>{p.pattern_type}</span>
                <span className={`badge badge-${p.severity.toLowerCase()}`}>{p.severity}</span>
              </div>
              <div style={{ fontSize: 13, color: '#374151', marginBottom: 8 }}>{p.description}</div>
              <div style={{ fontSize: 12, color: '#9CA3AF' }}>
                Domain: {p.domain} · Found in {p.occurrence_count} document(s) ·
                Last detected: {new Date(p.last_detected).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
