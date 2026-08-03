import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import Dashboard from './components/Dashboard.jsx';
import ExcelUpload from './components/ExcelUpload.jsx';
import CompanyTable from './components/CompanyTable.jsx';
import PipelineView from './components/PipelineView.jsx';
import Settings from './components/Settings.jsx';
import ReviewModal from './components/ReviewModal.jsx';
import { fetchDashboard } from './services/api.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [workerRunning, setWorkerRunning] = useState(true);
  const [metrics, setMetrics] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const loadData = async () => {
    try {
      const res = await fetchDashboard();
      if (res.success) {
        setMetrics(res.metrics);
        if (res.settings && res.settings.workerRunning !== undefined) {
          setWorkerRunning(res.settings.workerRunning);
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard metrics:', error);
    }
  };

  useEffect(() => {
    loadData();
    // Poll dashboard stats every 4 seconds to show live background worker activity
    const interval = setInterval(loadData, 4000);
    return () => clearInterval(interval);
  }, [refreshTrigger]);

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
    loadData();
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        workerRunning={workerRunning}
        setWorkerRunning={setWorkerRunning}
        refreshData={handleRefresh}
      />

      <main style={{ flex: 1, padding: '0 32px' }}>
        {activeTab === 'dashboard' && (
          <Dashboard metrics={metrics} setActiveTab={setActiveTab} />
        )}
        {activeTab === 'pipeline' && (
          <CompanyTable
            onSelectCompanyForReview={comp => setSelectedCompany(comp)}
            refreshTrigger={refreshTrigger}
          />
        )}
        {activeTab === 'upload' && (
          <ExcelUpload
            onUploadSuccess={() => {
              handleRefresh();
            }}
            setActiveTab={setActiveTab}
          />
        )}
        {activeTab === 'stages' && (
          <PipelineView metrics={metrics} setActiveTab={setActiveTab} />
        )}
        {activeTab === 'settings' && (
          <Settings />
        )}
      </main>

      {/* Footer */}
      <footer style={{
        textAlign: 'center', padding: '24px', borderTop: '1px solid var(--border-color)',
        color: 'var(--text-muted)', fontSize: '0.85rem', background: 'rgba(8,11,17,0.8)'
      }}>
        <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
          EmbedX Solutions — Advanced B2B Lead Engine & Automated Outreach
        </div>
        <div>
          Powered by Wasm SQLite, Heuristic AI Simulation & Live Gemini/OpenAI Engines. Designed for high-reliability industrial outreach.
        </div>
      </footer>

      {/* Review Modal */}
      {selectedCompany && (
        <ReviewModal
          company={selectedCompany}
          onClose={() => setSelectedCompany(null)}
          onUpdateSuccess={() => {
            handleRefresh();
          }}
        />
      )}
    </div>
  );
}
