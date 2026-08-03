import React from 'react';
import { Users, Award, Send, MessageSquare, ArrowRight, ShieldCheck, Zap, Activity } from 'lucide-react';

export default function Dashboard({ metrics, setActiveTab }) {
  if (!metrics) {
    return (
      <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <Activity className="animate-pulse" size={40} style={{ margin: '0 auto 16px', color: 'var(--accent-cyan)' }} />
        <h2>Loading system analytics...</h2>
      </div>
    );
  }

  const { totalCompanies = 0, priority = {}, emails = {}, replies = {}, stageCounts = {}, recentLogs = [] } = metrics;

  return (
    <div className="animate-fade-in" style={{ padding: '32px 0', maxWidth: '1600px', margin: '0 auto' }}>
      {/* Hero Banner */}
      <div className="glass-panel" style={{
        marginBottom: '32px',
        background: 'linear-gradient(135deg, rgba(15, 21, 34, 0.9), rgba(19, 27, 43, 0.8))',
        border: '1px solid rgba(0, 242, 254, 0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '24px'
      }}>
        <div>
          <span className="badge badge-cyan" style={{ marginBottom: '12px', display: 'inline-flex' }}>
            <Zap size={12} /> Live AI Sales Automator
          </span>
          <h1 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>
            Welcome to <span className="gradient-text">EmbedX Lead Engine</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '700px', fontSize: '1rem' }}>
            Your automated B2B sales engineer. Ingests Excel databases, qualifies leads against EmbedX Solutions' actual technical portfolio (AKVARATAN, PMC Robot, BVM, Smart Energy Gateways), discovers verified contacts, and sends custom emails via Gmail.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => setActiveTab('upload')} className="btn btn-primary">
            Upload Excel Leads <ArrowRight size={16} />
          </button>
          <button onClick={() => setActiveTab('pipeline')} className="btn btn-secondary">
            View Lead Database
          </button>
        </div>
      </div>

      {/* Primary KPI Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div className="glass-panel" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Total Companies</span>
              <h2 style={{ fontSize: '2.4rem', color: 'var(--text-primary)', marginTop: '4px' }}>{totalCompanies}</h2>
            </div>
            <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(0, 242, 254, 0.1)', color: 'var(--accent-cyan)' }}>
              <Users size={24} />
            </div>
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Imported from spreadsheets & verified sources
          </div>
        </div>

        <div className="glass-panel" style={{ position: 'relative', overflow: 'hidden', borderColor: 'rgba(16, 185, 129, 0.2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: '#34d399', fontWeight: 600, textTransform: 'uppercase' }}>High Priority (Qualified)</span>
              <h2 style={{ fontSize: '2.4rem', color: '#34d399', marginTop: '4px' }}>{priority.high || 0}</h2>
            </div>
            <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#34d399' }}>
              <Award size={24} />
            </div>
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Score 75–100: Strong potential technical fit
          </div>
        </div>

        <div className="glass-panel" style={{ position: 'relative', overflow: 'hidden', borderColor: 'rgba(79, 172, 254, 0.2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--accent-blue)', fontWeight: 600, textTransform: 'uppercase' }}>Emails Dispatched</span>
              <h2 style={{ fontSize: '2.4rem', color: 'var(--accent-blue)', marginTop: '4px' }}>{emails.sent || 0}</h2>
            </div>
            <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(79, 172, 254, 0.1)', color: 'var(--accent-blue)' }}>
              <Send size={24} />
            </div>
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {emails.drafted || 0} drafts awaiting review/approval
          </div>
        </div>

        <div className="glass-panel" style={{ position: 'relative', overflow: 'hidden', borderColor: 'rgba(233, 64, 87, 0.2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--accent-pink)', fontWeight: 600, textTransform: 'uppercase' }}>Hot Leads (Interested)</span>
              <h2 style={{ fontSize: '2.4rem', color: 'var(--accent-pink)', marginTop: '4px' }}>{replies.interested || 0}</h2>
            </div>
            <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(233, 64, 87, 0.1)', color: 'var(--accent-pink)' }}>
              <MessageSquare size={24} />
            </div>
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {replies.requestedInfo || 0} requested further technical specs
          </div>
        </div>
      </div>

      {/* 7-Stage Pipeline Progression Bar */}
      <div className="glass-panel" style={{ marginBottom: '32px' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={20} className="gradient-text" /> 7-Stage Processing Pipeline Overview
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '12px', textAlign: 'center' }}>
          {[
            { id: 1, label: '1. Fast Filter', count: stageCounts[1] || 0, color: '#64748b' },
            { id: 2, label: '2. AI Qualification', count: stageCounts[2] || 0, color: 'var(--accent-cyan)' },
            { id: 3, label: '3. Manual Review', count: stageCounts[3] || 0, color: '#fbbf24' },
            { id: 4, label: '4. Contact Discovery', count: stageCounts[4] || 0, color: '#a855f7' },
            { id: 5, label: '5. Email Gen', count: stageCounts[5] || 0, color: '#ec4899' },
            { id: 6, label: '6. Approved / Queue', count: stageCounts[6] || 0, color: '#3b82f6' },
            { id: 7, label: '7. Sent / Reply Track', count: stageCounts[7] || 0, color: '#10b981' },
          ].map(stage => (
            <div key={stage.id} style={{
              background: 'rgba(8, 11, 17, 0.6)', padding: '16px 12px', borderRadius: '12px',
              borderTop: `3px solid ${stage.color}`,
              boxShadow: `0 4px 12px rgba(0,0,0,0.3)`
            }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: stage.color }}>{stage.count}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, marginTop: '4px' }}>{stage.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Real-time Worker Activity Log */}
      <div className="glass-panel">
        <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Activity size={20} color="#34d399" /> Real-time Background Worker & System Logs
        </h3>
        <div style={{
          background: '#06080c', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px',
          padding: '16px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', maxHeight: '300px', overflowY: 'auto'
        }}>
          {recentLogs && recentLogs.length > 0 ? (
            recentLogs.map((log) => (
              <div key={log.id} style={{ padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.03)', display: 'flex', gap: '12px' }}>
                <span style={{ color: 'var(--text-muted)', minWidth: '160px' }}>
                  [{new Date(log.timestamp).toLocaleTimeString()}]
                </span>
                <span style={{
                  fontWeight: 700,
                  color: log.level === 'ERROR' ? '#f87171' : log.level === 'WARN' ? '#fbbf24' : '#34d399',
                  minWidth: '60px'
                }}>
                  [{log.level}]
                </span>
                <span style={{ color: 'var(--text-primary)', flex: 1 }}>{log.message}</span>
                {log.details && (
                  <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                    {typeof log.details === 'string' && log.details.length > 80 ? `${log.details.slice(0, 80)}...` : log.details}
                  </span>
                )}
              </div>
            ))
          ) : (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
              No system logs recorded yet. Start the worker or upload an Excel file to see activity!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
