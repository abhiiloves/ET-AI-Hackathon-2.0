import { useState, useRef } from 'react';
import { api } from '../api.js';
import '../shared.css';

export default function Upload() {
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.uploadDocument(file);
      setResult(res);
      setHistory((prev) => [res, ...prev]);
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  return (
    <div>
      <div className="panel">
        <div className="panel-title">Document Ingestion Pipeline</div>
        <div
          onDrop={onDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: '1.5px dashed #D1D5DB', borderRadius: 10, padding: 28,
            textAlign: 'center', cursor: 'pointer', marginBottom: 16,
            background: uploading ? '#F9FAFB' : 'transparent'
          }}
        >
          <div style={{ fontSize: 14, color: '#6B7280', marginBottom: 6 }}>
            {uploading ? 'Processing document — extracting entities…' : 'Click or drop a file here'}
          </div>
          <div style={{ fontSize: 11, color: '#9CA3AF' }}>PDF supported. Any domain — system auto-detects.</div>
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: 'none' }}
            accept=".pdf,.txt,.md"
            onChange={(e) => handleFile(e.target.files[0])}
          />
        </div>

        {error && <div className="error-box">{error}</div>}

        {result && (
          <div style={{ background: '#F0FDF9', border: '1px solid #A7D9C7', borderRadius: 10, padding: 16 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>
              ✓ {result.document.filename}
            </div>
            <div style={{ fontSize: 12, color: '#374151', marginBottom: 8 }}>
              <strong>Domain:</strong> {result.analysis.domain} · <strong>Type:</strong> {result.analysis.doc_type}
            </div>
            <div style={{ fontSize: 12, color: '#374151', marginBottom: 8 }}>
              {result.analysis.summary}
            </div>
            <div style={{ fontSize: 12, color: '#6B7280' }}>
              Extracted: {result.analysis.entities?.equipment_tags?.length || 0} equipment tags ·{' '}
              {result.analysis.entities?.regulatory_references?.length || 0} regulatory refs ·{' '}
              {result.analysis.entities?.violations?.length || 0} violations
            </div>

            {result.patterns_detected?.length > 0 && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #A7D9C7' }}>
                {result.patterns_detected.map((p) => (
                  <div key={p.id} style={{ marginBottom: 8 }}>
                    <span className={`badge badge-${p.severity.toLowerCase()}`}>{p.severity} PATTERN</span>
                    <div style={{ fontSize: 13, fontWeight: 500, marginTop: 4 }}>{p.pattern_type}</div>
                    <div style={{ fontSize: 12, color: '#6B7280' }}>{p.description}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {history.length > 1 && (
        <div className="panel">
          <div className="panel-title">This Session's Uploads</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {history.map((h, i) => (
              <div key={i} style={{ fontSize: 13, padding: '8px 12px', background: '#F9FAFB', borderRadius: 8 }}>
                {h.document.filename} — {h.analysis.domain}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
