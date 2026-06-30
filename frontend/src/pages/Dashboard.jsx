import { useEffect, useState } from 'react';
import { api } from '../api.js';
import '../shared.css';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getDashboard()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-text">Loading dashboard…</div>;
  if (error) return <div className="error-box">{error}</div>;
  if (!data) return null;

  return (
    <div>
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-label">Documents Indexed</div>
          <div className="metric-value">{data.total_documents}</div>
          <div className="metric-sub">{data.domains.length} domain(s) detected</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Patterns Detected</div>
          <div className="metric-value">{data.total_patterns}</div>
          <div className="metric-sub">across document corpus</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Critical Alerts</div>
          <div className="metric-value" style={{ color: data.critical_alerts > 0 ? '#B42318' : '#1A1A1A' }}>
            {data.critical_alerts}
          </div>
          <div className="metric-sub">3+ recurring incidents</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Compliance Standards</div>
          <div className="metric-value">{Object.keys(data.compliance_summary).length}</div>
          <div className="metric-sub">mapped automatically</div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">Recent Documents</div>
        {data.recent_documents.length === 0 ? (
          <div className="empty-state">No documents uploaded yet. Go to Ingest to get started.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {data.recent_documents.map((d) => (
              <div key={d.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 12px', background: '#F9FAFB', borderRadius: 8
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{d.filename}</div>
                  <div style={{ fontSize: 11, color: '#9CA3AF' }}>{d.domain} · {d.doc_type}</div>
                </div>
                <span className="badge badge-info">{d.domain}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="panel">
        <div className="panel-title">Top Patterns</div>
        {data.top_patterns.length === 0 ? (
          <div className="empty-state">No patterns detected yet. Upload 2+ related documents to see cross-document intelligence.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {data.top_patterns.map((p) => (
              <div key={p.id} style={{
                padding: '10px 12px', background: '#F9FAFB', borderRadius: 8,
                borderLeft: `3px solid ${p.severity === 'CRITICAL' ? '#E24B4A' : p.severity === 'MEDIUM' ? '#BA7517' : '#1D9E75'}`
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{p.pattern_type}</span>
                  <span className={`badge badge-${p.severity.toLowerCase()}`}>{p.severity}</span>
                </div>
                <div style={{ fontSize: 12, color: '#6B7280' }}>{p.description}</div>
                <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>
                  Found in {p.occurrence_count} document(s)
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
