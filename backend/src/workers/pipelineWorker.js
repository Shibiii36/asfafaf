import { allSql, getSql, logWorkerEvent, getEmailsByStatus } from '../database/queries.js';
import { qualifyAndGenerateEmail } from '../services/aiEngine.js';
import { discoverContactInfo } from '../services/contactFinder.js';
import { sendApprovedEmail } from '../services/emailSender.js';

let isWorkerRunning = false;
let workerIntervalId = null;

/**
 * Start background pipeline worker loop
 */
export function startPipelineWorker(settings) {
  if (workerIntervalId) return;

  const intervalMs = settings.workerIntervalMs || 2000;
  console.log(`[Worker] Starting background pipeline orchestrator (Interval: ${intervalMs}ms)...`);
  logWorkerEvent('INFO', `Pipeline worker started with interval ${intervalMs}ms`);

  workerIntervalId = setInterval(async () => {
    if (isWorkerRunning) return;
    isWorkerRunning = true;

    try {
      await runPipelineIteration(settings);
    } catch (err) {
      console.error('[Worker Error]:', err);
      logWorkerEvent('ERROR', 'Worker loop iteration error', err.message);
    } finally {
      isWorkerRunning = false;
    }
  }, intervalMs);
}

/**
 * Stop worker loop
 */
export function stopPipelineWorker() {
  if (workerIntervalId) {
    clearInterval(workerIntervalId);
    workerIntervalId = null;
    console.log('[Worker] Stopped background pipeline orchestrator.');
    logWorkerEvent('INFO', 'Pipeline worker stopped');
  }
}

/**
 * Execute one cycle of the 7-stage processing pipeline
 */
async function runPipelineIteration(settings) {
  // 1. Process Stage 2: AI Qualification (Companies waiting for qualification)
  const stage2Companies = await allSql(`
    SELECT * FROM companies WHERE stage = 2 LIMIT 50
  `);

  if (stage2Companies.length > 0) {
    for (const comp of stage2Companies) {
      await qualifyAndGenerateEmail(comp, settings);
      await new Promise(r => setTimeout(r, 10)); // Yield to event loop for instant API response
    }
    return; // Yield to next iteration
  }

  // 2. Process Stage 4: Contact Discovery (High priority companies waiting for email discovery)
  const stage4Companies = await allSql(`
    SELECT * FROM companies WHERE stage = 4 AND (contact_email IS NULL OR contact_email = '') LIMIT 30
  `);

  if (stage4Companies.length > 0) {
    for (const comp of stage4Companies) {
      await discoverContactInfo(comp);
      await new Promise(r => setTimeout(r, 10));
    }
    return;
  }

  // 3. Process Stage 6: Email Sending Queue (Emails approved for dispatch)
  const approvedEmails = await getEmailsByStatus('APPROVED', 5);

  if (approvedEmails.length > 0) {
    for (const email of approvedEmails) {
      const result = await sendApprovedEmail(email, settings);
      if (!result.success && result.reason === 'Daily limit reached') {
        break; // Stop trying to send today
      }
    }
  }

  // 4. Automatic Dispatch for HIGH Priority (High Need / Strong Fit) Leads
  // High priority companies automatically have their Gmail outreach dispatched!
  // Medium priority (moderate fit / less needed) companies remain safely in DRAFT status for manual check & approval in the UI.
  if (settings.autoApproveEmails !== false) {
    const autoDrafts = await allSql(`
      SELECT e.*, c.company_name, c.contact_email, c.contact_name
      FROM emails e
      JOIN companies c ON e.company_id = c.id
      WHERE e.status = 'DRAFT' AND c.priority = 'HIGH' AND c.contact_email IS NOT NULL AND c.contact_email != ''
      LIMIT 5
    `);

    for (const draft of autoDrafts) {
      await sendApprovedEmail(draft, settings);
    }
  }
}
