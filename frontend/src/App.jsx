import { useState } from 'react';
import Dashboard from './pages/Dashboard.jsx';
import Upload from './pages/Upload.jsx';
import Copilot from './pages/Copilot.jsx';
import Patterns from './pages/Patterns.jsx';
import Compliance from './pages/Compliance.jsx';
import './App.css';

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'upload', label: 'Ingest' },
  { id: 'copilot', label: 'Copilot' },
  { id: 'patterns', label: 'Patterns' },
  { id: 'compliance', label: 'Compliance' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="app-root">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <svg width="20" height="20" viewBox="0 0 18 18" fill="none">
              <circle cx="9" cy="5" r="2.5" fill="white" />
              <circle cx="4" cy="13" r="2.5" fill="white" />
              <circle cx="14" cy="13" r="2.5" fill="white" />
              <line x1="9" y1="5" x2="4" y2="13" stroke="white" strokeWidth="1.2" />
              <line x1="9" y1="5" x2="14" y2="13" stroke="white" strokeWidth="1.2" />
              <line x1="4" y1="13" x2="14" y2="13" stroke="white" strokeWidth="1.2" />
            </svg>
          </div>
          <div>
            <div className="brand-name">KnowledgeBrain</div>
            <div className="brand-sub">Industrial Knowledge Intelligence</div>
          </div>
        </div>
        <nav className="tab-nav">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={activeTab === t.id ? 'tab active' : 'tab'}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="content">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'upload' && <Upload />}
        {activeTab === 'copilot' && <Copilot />}
        {activeTab === 'patterns' && <Patterns />}
        {activeTab === 'compliance' && <Compliance />}
      </main>
    </div>
  );
}
