import React from 'react';
import { Cpu, LayoutDashboard, Database, Upload, GitPullRequest, Settings, Play, Pause } from 'lucide-react';
import { toggleWorker } from '../services/api.js';

export default function Navbar({ activeTab, setActiveTab, workerRunning, setWorkerRunning, refreshData }) {
  const handleToggleWorker = async () => {
    const nextState = !workerRunning;
    const res = await toggleWorker(nextState);
    if (res.success) {
      setWorkerRunning(res.running);
      if (refreshData) refreshData();
    }
  };

  return (
    <header style={{
      background: 'rgba(15, 21, 34, 0.85)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border-color)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '12px 32px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '1600px', margin: '0 auto' }}>
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => setActiveTab('dashboard')}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '10px',
            background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 15px rgba(0, 242, 254, 0.4)'
          }}>
            <Cpu size={24} color="#080b11" />
          </div>
          <div>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.03em', display: 'block' }}>
              Embed<span className="gradient-text">X</span> Solutions
            </span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              AI B2B Lead Engine & Sales Automator
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav style={{ display: 'flex', gap: '6px', background: 'rgba(8, 11, 17, 0.6)', padding: '4px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <button
            onClick={() => setActiveTab('dashboard')}
            className="btn"
            style={{
              background: activeTab === 'dashboard' ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
              color: activeTab === 'dashboard' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              padding: '8px 16px', fontSize: '0.85rem'
            }}
          >
            <LayoutDashboard size={16} /> Dashboard
          </button>
          <button
            onClick={() => setActiveTab('pipeline')}
            className="btn"
            style={{
              background: activeTab === 'pipeline' ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
              color: activeTab === 'pipeline' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              padding: '8px 16px', fontSize: '0.85rem'
            }}
          >
            <Database size={16} /> Lead Database
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className="btn"
            style={{
              background: activeTab === 'upload' ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
              color: activeTab === 'upload' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              padding: '8px 16px', fontSize: '0.85rem'
            }}
          >
            <Upload size={16} /> Excel Ingestion
          </button>
          <button
            onClick={() => setActiveTab('stages')}
            className="btn"
            style={{
              background: activeTab === 'stages' ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
              color: activeTab === 'stages' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              padding: '8px 16px', fontSize: '0.85rem'
            }}
          >
            <GitPullRequest size={16} /> Pipeline Stages
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className="btn"
            style={{
              background: activeTab === 'settings' ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
              color: activeTab === 'settings' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
              padding: '8px 16px', fontSize: '0.85rem'
            }}
          >
            <Settings size={16} /> Settings & Gmail
          </button>
        </nav>

        {/* Worker Status Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '6px 14px', borderRadius: '20px',
            background: workerRunning ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
            border: `1px solid ${workerRunning ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
            fontSize: '0.8rem', fontWeight: 700,
            color: workerRunning ? '#34d399' : '#f87171'
          }}>
            <span style={{
              width: '8px', height: '8px', borderRadius: '50%',
              background: workerRunning ? '#34d399' : '#f87171',
              boxShadow: workerRunning ? '0 0 10px #34d399' : 'none'
            }} className={workerRunning ? 'animate-pulse' : ''} />
            Worker: {workerRunning ? 'ACTIVE' : 'PAUSED'}
          </div>

          <button
            onClick={handleToggleWorker}
            className={`btn btn-sm ${workerRunning ? 'btn-secondary' : 'btn-primary'}`}
            title={workerRunning ? 'Pause automated background pipeline processing' : 'Start background pipeline processing'}
          >
            {workerRunning ? <><Pause size={14} /> Pause</> : <><Play size={14} /> Start Engine</>}
          </button>
        </div>
      </div>
    </header>
  );
}
