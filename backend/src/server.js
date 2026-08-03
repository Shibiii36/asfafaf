import express from 'express';
import cors from 'cors';
import multer from 'multer';
import nodemailer from 'nodemailer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import { getDb, runSql, getSql, allSql } from './database/db.js';
import {
  getCompanies, getCompanyById, updateCompany, saveEmailDraft,
  getEmailsByStatus, updateEmailStatus, getDashboardMetrics,
  addToSuppressionList, isSuppressed
} from './database/queries.js';
import { parseAndIngestExcel } from './services/excelParser.js';
import { qualifyAndGenerateEmail } from './services/aiEngine.js';
import { discoverContactInfo } from './services/contactFinder.js';
import { sendApprovedEmail } from './services/emailSender.js';
import { processAndClassifyReply, simulateIncomingReply } from './services/replyTracker.js';
import { startPipelineWorker, stopPipelineWorker } from './workers/pipelineWorker.js';
import { DEFAULT_SETTINGS } from './config/defaultSettings.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({ dest: uploadsDir });

// Global settings in memory (backed by database)
let currentSettings = { ...DEFAULT_SETTINGS };

// Load settings from DB on boot
async function loadSettings() {
  const db = await getDb();
  const rows = await allSql(`SELECT key, value FROM system_settings`);
  rows.forEach(r => {
    try {
      currentSettings[r.key] = JSON.parse(r.value);
    } catch {
      currentSettings[r.key] = r.value;
    }
  });
  // Start background worker automatically
  startPipelineWorker(currentSettings);
}
loadSettings();

// --- DASHBOARD & METRICS ---
app.get('/api/dashboard', async (req, res) => {
  try {
    const metrics = await getDashboardMetrics();
    res.json({ success: true, metrics, settings: currentSettings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- COMPANY & LEAD ENDPOINTS ---
app.get('/api/companies', async (req, res) => {
  try {
    const { page = 1, limit = 50, search = '', priority = 'ALL', stage = 'ALL', recommendation = 'ALL' } = req.query;
    const result = await getCompanies({ page, limit, search, priority, stage, recommendation });
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/companies/:id', async (req, res) => {
  try {
    const company = await getCompanyById(req.params.id);
    if (!company) return res.status(404).json({ success: false, error: 'Company not found' });
    res.json({ success: true, company });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/companies/:id', async (req, res) => {
  try {
    const updated = await updateCompany(req.params.id, req.body);
    res.json({ success: true, company: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- EXCEL UPLOAD ---
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No Excel/CSV file uploaded' });
    }
    const columnMapping = req.body.mapping ? JSON.parse(req.body.mapping) : {};
    const result = await parseAndIngestExcel(req.file.path, columnMapping);
    res.json({ success: true, message: 'Excel file ingested successfully', stats: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- AI QUALIFICATION & CONTACT RESEARCH ACTIONS ---
app.post('/api/companies/:id/qualify', async (req, res) => {
  try {
    const company = await getCompanyById(req.params.id);
    if (!company) return res.status(404).json({ success: false, error: 'Company not found' });
    
    const aiResult = await qualifyAndGenerateEmail(company, currentSettings);
    const updated = await getCompanyById(company.id);
    res.json({ success: true, aiResult, company: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/companies/:id/discover-contact', async (req, res) => {
  try {
    const company = await getCompanyById(req.params.id);
    if (!company) return res.status(404).json({ success: false, error: 'Company not found' });
    
    const contactResult = await discoverContactInfo(company);
    const updated = await getCompanyById(company.id);
    res.json({ success: true, contactResult, company: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- EMAIL APPROVAL & SENDING QUEUE ---
app.put('/api/emails/:companyId', async (req, res) => {
  try {
    const { subject, body, status } = req.body;
    const updated = await saveEmailDraft(req.params.companyId, { subject, body, status });
    res.json({ success: true, company: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/emails/:companyId/approve', async (req, res) => {
  try {
    await runSql(`UPDATE emails SET status = 'APPROVED' WHERE company_id = ?`, [req.params.companyId]);
    await runSql(`UPDATE companies SET recommendation = 'SEND', stage = 6 WHERE id = ?`, [req.params.companyId]);
    const updated = await getCompanyById(req.params.companyId);
    res.json({ success: true, company: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/emails/:companyId/send-now', async (req, res) => {
  try {
    const emailRow = await getSql(`
      SELECT e.*, c.company_name, c.contact_email, c.contact_name
      FROM emails e JOIN companies c ON e.company_id = c.id
      WHERE e.company_id = ?
    `, [req.params.companyId]);

    if (!emailRow) return res.status(404).json({ success: false, error: 'Email draft not found' });

    const sendResult = await sendApprovedEmail(emailRow, currentSettings);
    const updated = await getCompanyById(req.params.companyId);
    res.json({ success: true, sendResult, company: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- REPLY SIMULATION & CLASSIFICATION ---
app.post('/api/replies/simulate', async (req, res) => {
  try {
    const { companyId, replyType } = req.body;
    const classification = await simulateIncomingReply(companyId, replyType || 'INTERESTED');
    const updated = await getCompanyById(companyId);
    res.json({ success: true, classification, company: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- SETTINGS MANAGEMENT ---
app.get('/api/settings', (req, res) => {
  res.json({ success: true, settings: currentSettings });
});

app.put('/api/settings', async (req, res) => {
  try {
    const updates = req.body;
    currentSettings = { ...currentSettings, ...updates };

    for (const [key, value] of Object.entries(updates)) {
      const valStr = typeof value === 'object' ? JSON.stringify(value) : String(value);
      await runSql(`INSERT OR REPLACE INTO system_settings (key, value) VALUES (?, ?)`, [key, valStr]);
    }

    // Restart worker with new interval or settings if needed
    stopPipelineWorker();
    startPipelineWorker(currentSettings);

    res.json({ success: true, settings: currentSettings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/settings/test-smtp', async (req, res) => {
  try {
    const { smtpHost, smtpPort, smtpSecure, smtpUser, smtpPass, senderEmail, testRecipient } = req.body;
    
    if (!smtpUser || !smtpPass) {
      return res.status(400).json({ success: false, error: 'Gmail Email and App Password are required' });
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost || 'smtp.gmail.com',
      port: Number(smtpPort) || 587,
      secure: smtpSecure === true || String(smtpPort) === '465',
      auth: { user: smtpUser, pass: String(smtpPass || '').replace(/\s+/g, '') }
    });

    // Verify connection configuration
    await transporter.verify();

    // Optionally send a verification email if testRecipient is provided
    if (testRecipient) {
      await transporter.sendMail({
        from: `"${currentSettings.senderName || 'EmbedX Solutions'}" <${senderEmail || smtpUser}>`,
        to: testRecipient,
        subject: '✨ [EmbedX Lead Engine] Gmail SMTP Connection Verified!',
        text: 'Congratulations! Your Gmail account has been successfully connected to the EmbedX Solutions B2B Lead Engine. You are ready to send automated, personalized technical sales emails!'
      });
    }

    res.json({ success: true, message: 'Gmail SMTP connection verified successfully!' });
  } catch (error) {
    console.error('[SMTP Test Error]:', error);
    res.status(500).json({ success: false, error: error.message || 'SMTP Authentication failed. Ensure you are using a 16-character Google App Password.' });
  }
});

app.post('/api/worker/toggle', (req, res) => {
  const { running } = req.body;
  if (running) {
    startPipelineWorker(currentSettings);
  } else {
    stopPipelineWorker();
  }
  res.json({ success: true, running });
});

// --- SUPPRESSION LIST ---
app.get('/api/suppression', async (req, res) => {
  const list = await allSql(`SELECT * FROM suppression_list ORDER BY id DESC`);
  res.json({ success: true, list });
});

app.post('/api/suppression', async (req, res) => {
  const { emailOrDomain, reason } = req.body;
  await addToSuppressionList(emailOrDomain, reason || 'Manually added');
  const list = await allSql(`SELECT * FROM suppression_list ORDER BY id DESC`);
  res.json({ success: true, list });
});

app.listen(PORT, () => {
  console.log(`\n🚀 [EmbedX Lead Engine API] Server running on http://localhost:${PORT}`);
  console.log(`✨ SQLite WebAssembly database active. Worker orchestrator ready.\n`);
});
