import React, { useState, useEffect } from 'react';
import { Search, Filter, Cpu, Mail, CheckCircle, XCircle, Clock, Send, MessageSquare, AlertTriangle, RefreshCw } from 'lucide-react';
import { fetchCompanies, triggerAIQualify, triggerContactDiscover, simulateReply } from '../services/api.js';

export default function CompanyTable({ onSelectCompanyForReview, refreshTrigger }) {
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState({});

  const loadCompanies = async (page = 1) => {
    setLoading(true);
    try {
      const res = await fetchCompanies({
        page,
        limit: pagination.limit,
        search,
        priority: priorityFilter,
        stage: stageFilter
      });
      if (res.success) {
        setCompanies(res.data || []);
        setPagination(res.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 });
      }
    } catch (error) {
      console.error('Failed to load companies:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies(1);
  }, [search, priorityFilter, stageFilter, refreshTrigger]);

  const handleQualifyRow = async (id) => {
    setActionLoading(prev => ({ ...prev, [id]: 'qualifying' }));
    await triggerAIQualify(id);
    await loadCompanies(pagination.page);
    setActionLoading(prev => ({ ...prev, [id]: null }));
  };

  const handleDiscoverRow = async (id) => {
    setActionLoading(prev => ({ ...prev, [id]: 'discovering' }));
    await triggerContactDiscover(id);
    await loadCompanies(pagination.page);
    setActionLoading(prev => ({ ...prev, [id]: null }));
  };

  const handleSimulateReplyRow = async (id, replyType) => {
    setActionLoading(prev => ({ ...prev, [id]: 'replying' }));
    await simulateReply(id, replyType);
    await loadCompanies(pagination.page);
    setActionLoading(prev => ({ ...prev, [id]: null }));
  };

  const getPriorityBadge = (p, score) => {
    if (p === 'HIGH') return <span className="badge badge-high">High ({score})</span>;
    if (p === 'MEDIUM') return <span className="badge badge-medium">Medium ({score})</span>;
    if (p === 'LOW') return <span className="badge badge-low">Low ({score})</span>;
    return <span className="badge" style={{ background: 'rgba(255,255,255,0.1)' }}>Pending</span>;
  };

  const getStageLabel = (stage) => {
    const stages = {
      1: '1. Filtered',
      2: '2. Pending AI',
      3: '3. Manual Review',
      4: '4. Contact Search',
      5: '5. Email Drafted',
      6: '6. Approved / Queued',
      7: '7. Sent / Closed'
    };
    return stages[stage] || `Stage ${stage}`;
  };

  const getStageBadge = (stage) => {
    if (stage === 1) return 'badge-low';
    if (stage === 2 || stage === 3 || stage === 4) return 'badge-medium';
    if (stage === 5 || stage === 6) return 'badge-high';
    if (stage === 7) return 'badge-low';
    return '';
  };

  return (
    <div className="animate-fade-in" style={{ padding: '32px 0', maxWidth: '1600px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '1.8rem' }}>EmbedX Lead Database & AI Pipeline</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Showing {pagination.total} total companies. Qualify leads, discover contact details, and review generated emails.
            </p>
          </div>
          <button onClick={() => loadCompanies(pagination.page)} className="btn btn-secondary">
            <RefreshCw size={16} /> Refresh Table
          </button>
        </div>

        {/* Filters and Search Bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', background: 'rgba(8,11,17,0.5)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ flex: '1 1 280px', position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '40px' }}
              placeholder="Search company name, industry, or description..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map(p => (
              <button
                key={p}
                onClick={() => setPriorityFilter(p)}
                className="btn btn-sm"
                style={{
                  background: priorityFilter === p ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.05)',
                  color: priorityFilter === p ? '#080b11' : 'var(--text-primary)',
                  fontWeight: 700
                }}
              >
                {p === 'ALL' ? 'All Priorities' : `${p} Priority`}
              </button>
            ))}
          </div>

          <div>
            <select
              className="form-select"
              style={{ padding: '8px 14px', width: 'auto', fontSize: '0.85rem' }}
              value={stageFilter}
              onChange={e => setStageFilter(e.target.value)}
            >
              <option value="ALL">All Pipeline Stages</option>
              <option value="1">Stage 1: Fast Filtered</option>
              <option value="2">Stage 2: Pending AI Qualification</option>
              <option value="3">Stage 3: Manual Review Queue</option>
              <option value="4">Stage 4: Contact Discovery</option>
              <option value="5">Stage 5: Email Draft Ready</option>
              <option value="6">Stage 6: Approved for Dispatch</option>
              <option value="7">Stage 7: Sent / Closed</option>
            </select>
          </div>
        </div>

        {/* Companies Table */}
        <div className="table-container" style={{ marginTop: '20px' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Company & Industry</th>
                <th>Relevance & Priority</th>
                <th>Pipeline Stage</th>
                <th>Recommended EmbedX Capability</th>
                <th>📥 Receiver (Client Email)</th>
                <th>Reply Status</th>
                <th style={{ textAlign: 'right' }}>Actions & Review</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    Loading lead records...
                  </td>
                </tr>
              ) : companies.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    No companies match your filters. Upload an Excel spreadsheet to populate the database.
                  </td>
                </tr>
              ) : (
                companies.map((c) => (
                  <tr key={c.id}>
                    <td style={{ maxWidth: '240px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{c.company_name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.industry || 'General Business'}</div>
                    </td>
                    <td>
                      <span className={`badge badge-${c.priority ? c.priority.toLowerCase() : 'low'}`} style={{ marginBottom: '4px' }}>
                        {c.priority || 'LOW'} PRIORITY
                      </span>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        Relevance: <strong style={{ color: 'var(--text-primary)' }}>{c.relevance_score || 0}/100</strong>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${getStageBadge(c.stage)}`}>{getStageLabel(c.stage)}</span>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', maxWidth: '200px' }}>
                        {c.qualification_reason ? `${c.qualification_reason.slice(0, 70)}...` : 'Awaiting processing'}
                      </div>
                    </td>
                    <td>
                      {c.recommended_embedx_service ? (
                        <span style={{ color: 'var(--accent-cyan)', fontWeight: 500, fontSize: '0.85rem' }}>
                          ⚡ {c.recommended_embedx_service}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Not evaluated</span>
                      )}
                    </td>
                    <td>
                      <div>
                        {c.contact_email ? (
                          <div>
                            <div style={{ color: '#34d399', fontWeight: 600, fontSize: '0.85rem' }}>📥 {c.contact_email}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>To: Client Receiver</div>
                          </div>
                        ) : (
                          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No email found</div>
                        )}
                        {c.email_status && (
                          <div style={{ fontSize: '0.75rem', marginTop: '2px', color: c.email_status === 'SENT' ? '#34d399' : c.email_status === 'APPROVED' ? '#60a5fa' : '#fbbf24' }}>
                            Email: {c.email_status}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      {c.reply_status && c.reply_status !== 'NONE' ? (
                        <span style={{
                          padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700,
                          background: c.reply_status === 'INTERESTED' ? 'rgba(233, 64, 87, 0.2)' : 'rgba(255,255,255,0.08)',
                          color: c.reply_status === 'INTERESTED' ? '#e94057' : '#fff',
                          border: `1px solid ${c.reply_status === 'INTERESTED' ? '#e94057' : 'rgba(255,255,255,0.2)'}`
                        }}>
                          {c.reply_status}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>—</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                        {/* Review / Edit Button */}
                        <button
                          onClick={() => onSelectCompanyForReview(c)}
                          className="btn btn-sm btn-primary"
                          title="Review AI qualification reasoning and edit email draft"
                        >
                          <Mail size={14} /> Review & Edit
                        </button>

                        {/* Manual Trigger Buttons */}
                        {c.stage <= 2 && (
                          <button
                            onClick={() => handleQualifyRow(c.id)}
                            disabled={actionLoading[c.id]}
                            className="btn btn-sm btn-secondary"
                            title="Run AI qualification now"
                          >
                            <Cpu size={14} /> {actionLoading[c.id] === 'qualifying' ? '...' : 'Qualify'}
                          </button>
                        )}

                        {c.stage === 4 && (
                          <button
                            onClick={() => handleDiscoverRow(c.id)}
                            disabled={actionLoading[c.id]}
                            className="btn btn-sm btn-secondary"
                            title="Discover contact email now"
                          >
                            <Search size={14} /> {actionLoading[c.id] === 'discovering' ? '...' : 'Find Email'}
                          </button>
                        )}

                        {/* Reply Simulation Dropdown for testing */}
                        {c.email_status === 'SENT' && (
                          <select
                            className="form-select"
                            style={{ padding: '4px 8px', width: 'auto', fontSize: '0.75rem', background: 'rgba(233, 64, 87, 0.15)', color: '#e94057', borderColor: '#e94057', borderRadius: '6px', cursor: 'pointer' }}
                            onChange={(e) => {
                              if (e.target.value) {
                                handleSimulateReplyRow(c.id, e.target.value);
                                e.target.value = '';
                              }
                            }}
                            defaultValue=""
                            title="Simulate customer reply to test classification engine"
                          >
                            <option value="" disabled>Test Reply...</option>
                            <option value="INTERESTED">🔥 Simulate: Interested (Hot Lead)</option>
                            <option value="REQUESTED_INFO">ℹ️ Simulate: Requested Specs/Pricing</option>
                            <option value="NOT_NOW">📅 Simulate: Not Now (Follow-up)</option>
                            <option value="NOT_INTERESTED">❌ Simulate: Not Interested</option>
                            <option value="DO_NOT_CONTACT">🚫 Simulate: Do Not Contact (DNC)</option>
                            <option value="BOUNCED">⚠️ Simulate: Bounced Email</option>
                          </select>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {pagination.totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} records)
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => loadCompanies(Math.max(1, pagination.page - 1))}
                disabled={pagination.page <= 1}
                className="btn btn-sm btn-secondary"
              >
                Previous
              </button>
              <button
                onClick={() => loadCompanies(Math.min(pagination.totalPages, pagination.page + 1))}
                disabled={pagination.page >= pagination.totalPages}
                className="btn btn-sm btn-secondary"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
