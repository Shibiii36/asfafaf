import React, { useState, useEffect } from 'react';
import { X, Mail, CheckCircle, Send, Save, AlertCircle, Sparkles, Building2, HelpCircle } from 'lucide-react';
import { updateEmailDraft, approveEmail, sendEmailNow, fetchCompanyById } from '../services/api.js';

export default function ReviewModal({ company, onClose, onUpdateSuccess }) {
  const [subject, setSubject] = useState(company?.subject || '');
  const [body, setBody] = useState(company?.body || '');
  const [loading, setLoading] = useState(false);
  const [actionStatus, setActionStatus] = useState(null);

  useEffect(() => {
    if (company) {
      setSubject(company.subject || '');
      setBody(company.body || '');
      setActionStatus(null);
    }
  }, [company]);

  if (!company) return null;

  const handleSaveDraft = async () => {
    setLoading(true);
    try {
      const res = await updateEmailDraft(company.id, { subject, body, status: 'DRAFT' });
      if (res.success) {
        setActionStatus({ type: 'success', text: 'Email draft saved successfully!' });
        if (onUpdateSuccess) onUpdateSuccess();
      }
    } catch (err) {
      setActionStatus({ type: 'error', text: err.message || 'Failed to save draft' });
    } finally {
      setLoading(false);
    }
  };

  const handleApproveQueue = async () => {
    setLoading(true);
    try {
      await updateEmailDraft(company.id, { subject, body, status: 'APPROVED' });
      const res = await approveEmail(company.id);
      if (res.success) {
        setActionStatus({ type: 'success', text: '✓ Email APPROVED and added to sending queue!' });
        if (onUpdateSuccess) onUpdateSuccess();
        setTimeout(() => onClose(), 1500);
      }
    } catch (err) {
      setActionStatus({ type: 'error', text: err.message || 'Failed to approve email' });
    } finally {
      setLoading(false);
    }
  };

  const handleSendNow = async () => {
    setLoading(true);
    try {
      await updateEmailDraft(company.id, { subject, body, status: 'APPROVED' });
      const res = await sendEmailNow(company.id);
      if (res.success) {
        setActionStatus({ type: 'success', text: `🚀 Email dispatched to ${company.contact_email} via ${res.sendResult.mode.toUpperCase()}!` });
        if (onUpdateSuccess) onUpdateSuccess();
        setTimeout(() => onClose(), 2000);
      } else {
        setActionStatus({ type: 'error', text: res.error || res.sendResult?.reason || 'Send failed' });
      }
    } catch (err) {
      setActionStatus({ type: 'error', text: err.message || 'Error dispatching email' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content animate-fade-in">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(0, 242, 254, 0.15)', color: 'var(--accent-cyan)' }}>
              <Mail size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '2px' }}>AI Lead Review & Email Editor</h2>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Verify AI qualification reasoning and customize email before sending to <strong>{company.company_name}</strong>
              </span>
            </div>
          </div>
          <button onClick={onClose} className="btn" style={{ padding: '8px', background: 'transparent', color: 'var(--text-muted)' }}>
            <X size={24} />
          </button>
        </div>

        {/* 2-Column Grid: AI Reasoning vs Email Editor */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '24px', marginBottom: '24px' }}>
          
          {/* Left Column: Company Profile & AI Intelligence */}
          <div style={{ background: 'rgba(8, 11, 17, 0.6)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Target Company</span>
              <h3 style={{ fontSize: '1.3rem', color: 'var(--text-primary)', marginTop: '2px' }}>{company.company_name}</h3>
              <div style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>{company.industry || 'General Industry'}</div>
              {company.website && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>🌐 {company.website}</div>}
              {company.address && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>📍 {company.address}</div>}
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Original Description</span>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px', fontStyle: 'italic', background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px' }}>
                "{company.description || 'No description provided in spreadsheet.'}"
              </p>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <Sparkles size={16} color="#d8b4fe" />
                <span style={{ fontSize: '0.8rem', color: '#d8b4fe', fontWeight: 700, textTransform: 'uppercase' }}>AI Qualification Score: {company.relevance_score}/100</span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', background: 'rgba(138, 35, 135, 0.15)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(138, 35, 135, 0.3)' }}>
                <strong>Why Selected:</strong> {company.qualification_reason || 'Matched technical criteria.'}
              </p>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
              <span style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 700, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <HelpCircle size={14} /> Identified Technical Problem
              </span>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: '4px' }}>
                {company.possible_technical_need || 'Requiring industrial telemetry and automated control.'}
              </p>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 700, textTransform: 'uppercase' }}>Recommended EmbedX Capability</span>
              <div style={{ marginTop: '6px' }}>
                <span className="badge badge-cyan" style={{ fontSize: '0.85rem', padding: '6px 12px', textTransform: 'none' }}>
                  ⚡ {company.recommended_embedx_service || 'Industrial IoT / Smartzly'}
                </span>
              </div>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Recipient Contact Info</span>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#34d399', marginTop: '2px' }}>
                ✉️ {company.contact_email || 'No email found publicly'}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Source: {company.email_source || 'Unverified'} | Contact Status: {company.contact_status}
              </div>
            </div>
          </div>

          {/* Right Column: Editable Personalized Email Form */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: 'rgba(52, 211, 153, 0.05)', border: '1px solid rgba(52, 211, 153, 0.2)', borderRadius: '8px', padding: '12px 14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '6px' }}>
                <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>📤 FROM (Sender):</span>
                <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>EmbedX Solutions &lt;contact@embedxsolutions.in&gt;</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>📥 TO (Receiver):</span>
                <span style={{ color: '#34d399', fontWeight: 700 }}>{company.contact_name || 'Technical Team'} &lt;{company.contact_email || 'No email found'}&gt;</span>
              </div>
            </div>

            <div>
              <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Email Subject Line</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Specific & technical (No spam words)</span>
              </label>
              <input
                type="text"
                className="form-input"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="e.g. IoT monitoring for industrial equipment at..."
              />
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Personalized Email Body</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tailored to company business</span>
              </label>
              <textarea
                className="form-textarea"
                style={{ flex: 1, minHeight: '340px' }}
                value={body}
                onChange={e => setBody(e.target.value)}
                placeholder="Write or edit email body..."
              />
            </div>

            {/* Action Status Notification */}
            {actionStatus && (
              <div style={{
                padding: '12px 16px', borderRadius: '10px', fontSize: '0.9rem',
                background: actionStatus.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                border: `1px solid ${actionStatus.type === 'success' ? '#10b981' : '#ef4444'}`,
                color: actionStatus.type === 'success' ? '#34d399' : '#f87171',
                display: 'flex', alignItems: 'center', gap: '10px'
              }}>
                {actionStatus.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                <span>{actionStatus.text}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '16px', borderTop: '1px solid var(--border-color)', flexWrap: 'wrap', gap: '12px' }}>
          <button onClick={onClose} className="btn btn-secondary">
            Cancel / Close
          </button>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={handleSaveDraft}
              disabled={loading}
              className="btn btn-secondary"
              title="Save draft edits without sending"
            >
              <Save size={16} /> Save Draft
            </button>

            <button
              onClick={handleApproveQueue}
              disabled={loading || !company.contact_email}
              className="btn btn-primary"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', color: '#fff' }}
              title="Approve email and place in sending queue (worker sends observing rate limit)"
            >
              <CheckCircle size={16} /> Approve & Queue
            </button>

            <button
              onClick={handleSendNow}
              disabled={loading || !company.contact_email}
              className="btn btn-success"
              title="Send email immediately via Gmail SMTP"
            >
              <Send size={16} /> Send Now via Gmail
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
