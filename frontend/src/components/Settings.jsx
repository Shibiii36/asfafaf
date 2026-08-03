import React, { useState, useEffect } from 'react';
import { Mail, Key, Shield, Cpu, Save, CheckCircle2, AlertCircle, Send, ShieldAlert, Plus, Trash2, Clock, Sliders } from 'lucide-react';
import { fetchSettings, updateSettings, testGmailSMTP, fetchSuppression, addSuppression } from '../services/api.js';

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  // Gmail SMTP Testing
  const [testEmail, setTestEmail] = useState('');
  const [testLoading, setTestLoading] = useState(false);
  const [testStatus, setTestStatus] = useState(null);

  // Suppression List
  const [suppressionList, setSuppressionList] = useState([]);
  const [newSuppression, setNewSuppression] = useState('');
  const [suppressionReason, setSuppressionReason] = useState('');

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const res = await fetchSettings();
      if (res.success) setSettings(res.settings);

      const supRes = await fetchSuppression();
      if (supRes.success) setSuppressionList(supRes.list || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await updateSettings(settings);
      if (res.success) {
        setSettings(res.settings);
        setStatus({ type: 'success', text: '✓ System settings saved successfully!' });
      }
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Failed to save settings' });
    } finally {
      setLoading(false);
    }
  };

  const handleTestGmail = async (e) => {
    e.preventDefault();
    setTestLoading(true);
    setTestStatus(null);
    try {
      const res = await testGmailSMTP({
        smtpHost: settings.smtpHost || 'smtp.gmail.com',
        smtpPort: settings.smtpPort || 587,
        smtpSecure: settings.smtpSecure,
        smtpUser: settings.smtpUser,
        smtpPass: settings.smtpPass,
        senderEmail: settings.senderEmail,
        testRecipient: testEmail
      });

      if (res.success) {
        setTestStatus({ type: 'success', text: res.message || '✓ Gmail connected successfully!' });
      } else {
        setTestStatus({ type: 'error', text: res.error || 'Connection verification failed' });
      }
    } catch (err) {
      setTestStatus({ type: 'error', text: err.message || 'Error connecting to Gmail SMTP' });
    } finally {
      setTestLoading(false);
    }
  };

  const handleAddSuppression = async (e) => {
    e.preventDefault();
    if (!newSuppression) return;
    try {
      const res = await addSuppression(newSuppression, suppressionReason || 'Manually added to DNC');
      if (res.success) {
        setSuppressionList(res.list || []);
        setNewSuppression('');
        setSuppressionReason('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!settings) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading Configuration...</div>;

  return (
    <div className="animate-fade-in" style={{ padding: '32px 0', maxWidth: '1400px', margin: '0 auto' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>System Configuration & Gmail Setup</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
        Configure your Gmail account for outreach, select AI intelligence engines, and manage sending rate limits.
      </p>

      {status && (
        <div style={{
          padding: '16px 20px', borderRadius: '12px', marginBottom: '24px', fontSize: '1rem',
          background: status.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
          border: `1px solid ${status.type === 'success' ? '#10b981' : '#ef4444'}`,
          color: status.type === 'success' ? '#34d399' : '#f87171',
          display: 'flex', alignItems: 'center', gap: '12px'
        }}>
          {status.type === 'success' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
          <span>{status.text}</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
        
        {/* Card 1: Gmail SMTP & Outreach Configuration */}
        <div className="glass-panel" style={{ borderTop: '4px solid #ea4335' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(234, 67, 53, 0.15)', color: '#ea4335' }}>
              <Mail size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.4rem' }}>Gmail Account Connection</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Send automated technical emails through your Google Workspace / Gmail</span>
            </div>
          </div>

          <div style={{ background: 'rgba(234, 67, 53, 0.08)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(234, 67, 53, 0.2)', marginBottom: '20px', fontSize: '0.85rem' }}>
            <strong style={{ color: '#ff756b', display: 'block', marginBottom: '4px' }}>📌 How to connect your Gmail Account:</strong>
            <ol style={{ marginLeft: '20px', color: 'var(--text-secondary)' }}>
              <li>Enable <strong>2-Step Verification</strong> in your Google Account security settings.</li>
              <li>Go to <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-cyan)' }}>myaccount.google.com/apppasswords</a>.</li>
              <li>Create an App Password for <em>"Mail"</em> and copy the 16-character code.</li>
              <li>Paste your Gmail email address and 16-character App Password below!</li>
            </ol>
          </div>

          <form onSubmit={handleSaveSettings}>
            <div style={{ marginBottom: '16px' }}>
              <label className="form-label">Sending Mode</label>
              <select
                className="form-select"
                value={settings.sendingMode}
                onChange={e => setSettings({ ...settings, sendingMode: e.target.value })}
              >
                <option value="smtp">🔴 Live Gmail SMTP (Send actual emails)</option>
                <option value="mock">🟢 Mock / Sandbox Mode (Simulate sending in terminal for testing)</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label className="form-label">Sender Display Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={settings.senderName}
                  onChange={e => setSettings({ ...settings, senderName: e.target.value })}
                  placeholder="EmbedX Solutions Team"
                />
              </div>
              <div>
                <label className="form-label" style={{ color: 'var(--accent-cyan)' }}>📤 SENDER Email (Your Outbound Email Address)</label>
                <input
                  type="email"
                  className="form-input"
                  value={settings.senderEmail}
                  onChange={e => setSettings({ ...settings, senderEmail: e.target.value })}
                  placeholder="contact@embedxsolutions.in"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label className="form-label" style={{ color: '#34d399' }}>🔑 Email Login Address (SMTP Username)</label>
                <input
                  type="email"
                  className="form-input"
                  value={settings.smtpUser}
                  onChange={e => setSettings({ ...settings, smtpUser: e.target.value })}
                  placeholder="contact@embedxsolutions.in"
                />
              </div>
              <div>
                <label className="form-label">🔑 Email / SMTP Password (or App Password)</label>
                <input
                  type="password"
                  className="form-input"
                  value={settings.smtpPass}
                  onChange={e => setSettings({ ...settings, smtpPass: e.target.value })}
                  placeholder="Your webmail password or app password"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div>
                <label className="form-label">SMTP Host</label>
                <input
                  type="text"
                  className="form-input"
                  value={settings.smtpHost}
                  onChange={e => setSettings({ ...settings, smtpHost: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">SMTP Port</label>
                <input
                  type="number"
                  className="form-input"
                  value={settings.smtpPort}
                  onChange={e => setSettings({ ...settings, smtpPort: Number(e.target.value) })}
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', marginBottom: '20px' }}>
              <Save size={16} /> Save Gmail Configuration
            </button>
          </form>

          {/* Test SMTP Connection Box */}
          <div style={{ background: 'rgba(0, 0, 0, 0.4)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <h4 style={{ fontSize: '0.95rem', marginBottom: '12px', color: 'var(--text-primary)' }}>🧪 Verify & Test Gmail Connection</h4>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="email"
                className="form-input"
                style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                placeholder="Optional: Enter test recipient email..."
                value={testEmail}
                onChange={e => setTestEmail(e.target.value)}
              />
              <button
                onClick={handleTestGmail}
                disabled={testLoading || !settings.smtpUser || !settings.smtpPass}
                className="btn btn-secondary btn-sm"
                style={{ whiteSpace: 'nowrap' }}
              >
                {testLoading ? 'Verifying...' : 'Test Connection'} <Send size={14} />
              </button>
            </div>

            {testStatus && (
              <div style={{
                marginTop: '12px', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem',
                background: testStatus.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                color: testStatus.type === 'success' ? '#34d399' : '#f87171',
                border: `1px solid ${testStatus.type === 'success' ? '#10b981' : '#ef4444'}`
              }}>
                {testStatus.text}
              </div>
            )}
          </div>
        </div>

        {/* Card 2: AI Intelligence Engine & Safeguards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass-panel" style={{ borderTop: '4px solid var(--accent-cyan)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(0, 242, 254, 0.15)', color: 'var(--accent-cyan)' }}>
                <Cpu size={24} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.4rem' }}>AI Qualification & Email Engine</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Select intelligence provider for Stage 2 & Stage 5</span>
              </div>
            </div>

            <form onSubmit={handleSaveSettings}>
              <div style={{ marginBottom: '16px' }}>
                <label className="form-label">AI Provider</label>
                <select
                  className="form-select"
                  value={settings.aiProvider}
                  onChange={e => setSettings({ ...settings, aiProvider: e.target.value })}
                >
                  <option value="simulation">✨ Built-in Heuristic Simulator (Fast, zero cost, no API keys needed)</option>
                  <option value="gemini">🌐 Google Gemini API (@google/genai)</option>
                  <option value="openai">🤖 OpenAI API (GPT-4o)</option>
                  <option value="ollama">🦙 Local Ollama (Offline models)</option>
                </select>
              </div>

              {settings.aiProvider === 'gemini' && (
                <div style={{ marginBottom: '16px' }}>
                  <label className="form-label">Google Gemini API Key</label>
                  <input
                    type="password"
                    className="form-input"
                    value={settings.geminiApiKey}
                    onChange={e => setSettings({ ...settings, geminiApiKey: e.target.value })}
                    placeholder="AIzaSy..."
                  />
                  <div style={{ marginTop: '12px' }}>
                    <label className="form-label" style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)' }}>Select Gemini AI Model</label>
                    <select
                      className="form-select"
                      value={settings.geminiModel || 'gemini-1.5-pro'}
                      onChange={e => setSettings({ ...settings, geminiModel: e.target.value })}
                    >
                      <option value="gemini-1.5-pro">🚀 Gemini 1.5 Pro (Recommended Standard Pro)</option>
                      <option value="gemini-1.5-flash">⚡ Gemini 1.5 Flash (Ultra Fast & Low Latency)</option>
                      <option value="gemini-2.5-pro">🌟 Gemini 2.5 Pro (Next-Gen Advanced)</option>
                      <option value="gemini-2.0-flash">🔥 Gemini 2.0 Flash (Experimental Speed)</option>
                    </select>
                  </div>
                </div>
              )}

              {settings.aiProvider === 'openai' && (
                <div style={{ marginBottom: '16px' }}>
                  <label className="form-label">OpenAI API Key</label>
                  <input
                    type="password"
                    className="form-input"
                    value={settings.openaiApiKey}
                    onChange={e => setSettings({ ...settings, openaiApiKey: e.target.value })}
                    placeholder="sk-..."
                  />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Using model: {settings.openaiModel}</span>
                </div>
              )}

              {settings.aiProvider === 'ollama' && (
                <div style={{ marginBottom: '16px' }}>
                  <label className="form-label">Ollama Server URL</label>
                  <input
                    type="text"
                    className="form-input"
                    value={settings.ollamaUrl}
                    onChange={e => setSettings({ ...settings, ollamaUrl: e.target.value })}
                    placeholder="http://localhost:11434"
                  />
                </div>
              )}

              <button type="submit" disabled={loading} className="btn btn-secondary" style={{ width: '100%' }}>
                <Save size={16} /> Save AI Settings
              </button>
            </form>
          </div>

          {/* Rate Limits & Sending Safeguards */}
          <div className="glass-panel" style={{ borderTop: '4px solid #f59e0b' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ padding: '10px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
                <ShieldAlert size={24} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.4rem' }}>Sending Safeguards & Rate Limiter</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Protect domain reputation with delays & limits</span>
              </div>
            </div>

            <form onSubmit={handleSaveSettings}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label className="form-label">Daily Send Limit</label>
                  <input
                    type="number"
                    className="form-input"
                    value={settings.dailySendLimit}
                    onChange={e => setSettings({ ...settings, dailySendLimit: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="form-label">Send Delay (Seconds)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={settings.sendDelaySeconds}
                    onChange={e => setSettings({ ...settings, sendDelaySeconds: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '16px', background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={settings.autoApproveEmails}
                    onChange={e => setSettings({ ...settings, autoApproveEmails: e.target.checked })}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <span>Automatic Sending Mode (Bypass Manual Review Queue)</span>
                </label>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', marginLeft: '28px' }}>
                  If unchecked (Recommended), all generated emails sit in Stage 5/6 for manual sales review before dispatch.
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn btn-secondary" style={{ width: '100%' }}>
                <Save size={16} /> Save Safeguard Controls
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Suppression List (Do Not Contact) */}
      <div className="glass-panel" style={{ borderTop: '4px solid #ef4444' }}>
        <h3 style={{ fontSize: '1.4rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px', color: '#f87171' }}>
          <ShieldAlert size={22} /> Permanent Do-Not-Contact (DNC) Suppression Blocklist
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
          Emails or domains added here will be automatically blocked by the system during Stage 4 and Stage 6. Any reply indicating "unsubscribe" or "do not contact" is automatically added to this list.
        </p>

        <form onSubmit={handleAddSuppression} style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-input"
            style={{ flex: '1 1 250px' }}
            placeholder="email@example.com or domain.com"
            value={newSuppression}
            onChange={e => setNewSuppression(e.target.value)}
          />
          <input
            type="text"
            className="form-input"
            style={{ flex: '1 1 200px' }}
            placeholder="Reason (e.g. Requested DNC)"
            value={suppressionReason}
            onChange={e => setSuppressionReason(e.target.value)}
          />
          <button type="submit" className="btn btn-danger">
            <Plus size={16} /> Add to Blocklist
          </button>
        </form>

        <div className="table-container">
          <table className="custom-table" style={{ fontSize: '0.85rem' }}>
            <thead>
              <tr>
                <th>Blocked Email or Domain</th>
                <th>Reason</th>
                <th>Date Added</th>
              </tr>
            </thead>
            <tbody>
              {suppressionList.length === 0 ? (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>No suppressed addresses recorded.</td>
                </tr>
              ) : (
                suppressionList.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 700, color: '#f87171' }}>🚫 {s.email_or_domain}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{s.reason}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{new Date(s.added_at).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
