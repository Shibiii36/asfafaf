import React, { useState } from 'react';
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, ArrowRight, Filter } from 'lucide-react';
import { uploadExcelFile } from '../services/api.js';

export default function ExcelUpload({ onUploadSuccess, setActiveTab }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  
  // Custom column mapping
  const [mapping, setMapping] = useState({
    company_name: 'Company Name',
    address: 'Company Address',
    industry: 'Industry',
    description: 'Company Description',
    website: 'Website'
  });

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
      setResult(null);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select an Excel (.xlsx) or CSV file first.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await uploadExcelFile(file, mapping);
      if (res.success) {
        setResult(res.stats);
        if (onUploadSuccess) onUploadSuccess();
      } else {
        setError(res.error || 'Upload failed');
      }
    } catch (err) {
      setError(err.message || 'An error occurred during upload.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ padding: '32px 0', maxWidth: '1200px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <FileSpreadsheet size={28} className="gradient-text" />
          <h2 style={{ fontSize: '1.8rem' }}>Large-Scale Excel & CSV Ingestion</h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '800px' }}>
          Upload databases containing hundreds or thousands of companies. Our streaming engine processes records in batches of 1,000 and immediately applies the <strong>Stage 1 Fast Filter</strong> to eliminate non-technical B2C businesses (e.g., restaurants, retail, salons) before AI qualification.
        </p>

        {/* Drag and Drop Uploader */}
        <div style={{
          border: '2px dashed rgba(0, 242, 254, 0.4)',
          borderRadius: '16px',
          padding: '48px 24px',
          textAlign: 'center',
          background: file ? 'rgba(0, 242, 254, 0.05)' : 'rgba(8, 11, 17, 0.4)',
          marginTop: '24px',
          cursor: 'pointer',
          transition: 'all 0.25s ease'
        }} onClick={() => document.getElementById('file-input').click()}>
          <input
            id="file-input"
            type="file"
            accept=".xlsx, .xls, .csv"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <Upload size={48} style={{ color: 'var(--accent-cyan)', margin: '0 auto 16px', opacity: 0.8 }} />
          {file ? (
            <div>
              <h3 style={{ color: '#34d399', fontSize: '1.25rem' }}>✓ Selected: {file.name}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
                Size: {(file.size / 1024 / 1024).toFixed(2)} MB | Click to select a different file
              </p>
            </div>
          ) : (
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '6px' }}>Drag & drop your Excel or CSV file here</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Supports large spreadsheets (.xlsx, .xls, .csv) with automatic column recognition
              </p>
            </div>
          )}
        </div>

        {/* Column Mapping Wizard */}
        <div style={{ marginTop: '32px', background: 'rgba(8, 11, 17, 0.5)', padding: '24px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
            <Filter size={18} color="var(--accent-cyan)" /> Optional Column Mapping Wizard
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>
            If your spreadsheet headers differ from default names, enter your custom column names below so the parser maps them correctly:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div>
              <label className="form-label">Company Name Column</label>
              <input
                type="text"
                className="form-input"
                value={mapping.company_name}
                onChange={e => setMapping({ ...mapping, company_name: e.target.value })}
                placeholder="e.g. Company Name / Name"
              />
            </div>
            <div>
              <label className="form-label">Industry Column</label>
              <input
                type="text"
                className="form-input"
                value={mapping.industry}
                onChange={e => setMapping({ ...mapping, industry: e.target.value })}
                placeholder="e.g. Industry / Sector"
              />
            </div>
            <div>
              <label className="form-label">Description Column</label>
              <input
                type="text"
                className="form-input"
                value={mapping.description}
                onChange={e => setMapping({ ...mapping, description: e.target.value })}
                placeholder="e.g. Description / About / Overview"
              />
            </div>
            <div>
              <label className="form-label">Website / URL Column</label>
              <input
                type="text"
                className="form-input"
                value={mapping.website}
                onChange={e => setMapping({ ...mapping, website: e.target.value })}
                placeholder="e.g. Website / URL"
              />
            </div>
            <div>
              <label className="form-label">Address Column</label>
              <input
                type="text"
                className="form-input"
                value={mapping.address}
                onChange={e => setMapping({ ...mapping, address: e.target.value })}
                placeholder="e.g. Address / Location"
              />
            </div>
          </div>
        </div>

        {/* Action Button & Status */}
        <div style={{ marginTop: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="btn btn-primary"
            style={{ padding: '14px 32px', fontSize: '1.05rem', opacity: (!file || loading) ? 0.6 : 1 }}
          >
            {loading ? 'Ingesting & Filtering in Background...' : 'Start Ingestion & Stage 1 Filter'}
          </button>
          {loading && (
            <span style={{ color: 'var(--accent-cyan)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="animate-pulse">●</span> Processing batch chunks...
            </span>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div style={{ marginTop: '20px', padding: '16px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#f87171', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <AlertCircle size={24} /> <div><strong>Upload Error:</strong> {error}</div>
          </div>
        )}

        {/* Success Results Banner */}
        {result && (
          <div className="animate-fade-in" style={{
            marginTop: '24px', padding: '24px', borderRadius: '16px',
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(5, 150, 105, 0.2))',
            border: '1px solid #10b981', color: '#fff'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <CheckCircle2 size={32} color="#34d399" />
              <div>
                <h3 style={{ fontSize: '1.4rem', color: '#34d399' }}>Ingestion & Stage 1 Fast Filter Complete!</h3>
                <p style={{ fontSize: '0.9rem', opacity: 0.9 }}>Your companies have been stored in the SQLite database and filtered for industrial relevance.</p>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', background: 'rgba(0,0,0,0.3)', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
              <div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{result.total}</div>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase' }}>Total Processed</div>
              </div>
              <div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#34d399' }}>{result.passed}</div>
                <div style={{ fontSize: '0.8rem', color: '#34d399', textTransform: 'uppercase' }}>Passed Stage 1 (Ready for AI)</div>
              </div>
              <div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f87171' }}>{result.rejected}</div>
                <div style={{ fontSize: '0.8rem', color: '#f87171', textTransform: 'uppercase' }}>Excluded (Non-technical / B2C)</div>
              </div>
            </div>
            <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setActiveTab('pipeline')} className="btn btn-success">
                Go to Lead Database & AI Qualification <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
