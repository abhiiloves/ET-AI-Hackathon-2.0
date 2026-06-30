import { useEffect, useState } from 'react';
import { api } from '../api.js';
import '../shared.css';

export default function Compliance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getCompliance()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-text">Loading compliance data…</div>;
  if (error) return <div className="error-box">{error}</div>;

  const standards = Object.entries(data || {});

  return (
    <div className="panel">
      <div className="panel-title">Regulatory Compliance Intelligence</div>
      {standards.length === 0 ? (
        <div className="empty-state">No compliance data yet. Upload documents to see automatic regulatory mapping.</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {standards.map(([name, info]) => {
            const color = info.percentage >= 85 ? '#1D9E75' : info.percentage >= 60 ? '#BA7517' : '#E24B4A';
            return (
              <div key={name} style={{ background: '#F9FAFB', borderRadius: 10, padding: 14 }}>
                <div style={{ fontSize: 12, color: '#6B7280', marginBottom: 6 }}>{name}</div>
                <div style={{ height: 6, background: '#E5E7EB', borderRadius: 4, overflow: 'hidden', marginBottom: 6 }}>
                  <div style={{ width: `${info.percentage}%`, height: '100%', background: color, borderRadius: 4 }} />
                </div>
                <div style={{ fontSize: 16, fontWeight: 600, color }}>{info.percentage}%</div>
                {info.gaps.length > 0 && (
                  <div style={{ marginTop: 8, fontSize: 11, color: '#9CA3AF' }}>
                    {info.gaps.length} gap(s): {info.gaps[0]?.clause}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
