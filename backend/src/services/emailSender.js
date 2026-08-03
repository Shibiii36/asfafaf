import nodemailer from 'nodemailer';
import { updateEmailStatus, updateCompany, isSuppressed, logWorkerEvent, getSql } from '../database/queries.js';

let lastSendTimestamp = 0;

/**
 * Stage 6: Safeguarded Email Sender
 * Handles daily sending limits, mandatory delays, duplicate checks, and suppression verification.
 */
export async function sendApprovedEmail(emailRecord, settings) {
  const { id: emailId, company_id: companyId, subject, body, contact_email: recipientEmail, company_name: companyName } = emailRecord;

  await logWorkerEvent('INFO', `Preparing to send approved email to: ${companyName} (${recipientEmail})`);

  // 1. Check Suppression List (DNC Check)
  if (await isSuppressed(recipientEmail)) {
    await logWorkerEvent('WARN', `Recipient ${recipientEmail} is on Do-Not-Contact suppression list! Aborting send.`);
    await updateEmailStatus(companyId, 'BOUNCED', { reply_status: 'DO_NOT_CONTACT' });
    await updateCompany(companyId, { stage: 7, recommendation: 'REJECT' });
    return { success: false, reason: 'Recipient suppressed' };
  }

  // 2. Duplicate Prevention Check
  const alreadySent = await getSql(`
    SELECT id FROM emails WHERE company_id = ? AND status = 'SENT'
  `, [companyId]);
  if (alreadySent && alreadySent.length > 0) {
    await logWorkerEvent('WARN', `Duplicate prevention: Email already sent to company ID ${companyId}. Aborting.`);
    return { success: false, reason: 'Duplicate send prevented' };
  }

  // 3. Daily Sending Limit Check
  const todayStart = new Date().toISOString().split('T')[0];
  const sentTodayRow = await getSql(`
    SELECT COUNT(*) as count FROM emails WHERE status = 'SENT' AND sent_at >= ?
  `, [todayStart]);
  const sentTodayCount = sentTodayRow ? sentTodayRow.count : 0;

  if (sentTodayCount >= settings.dailySendLimit) {
    await logWorkerEvent('WARN', `Daily sending limit reached (${sentTodayCount}/${settings.dailySendLimit}). Postponing remaining sends until tomorrow.`);
    return { success: false, reason: 'Daily limit reached' };
  }

  // 4. Sending Delay Enforcement (Rate Limiting)
  const now = Date.now();
  const delayMs = (settings.sendDelaySeconds || 30) * 1000;
  const timeSinceLast = now - lastSendTimestamp;
  if (timeSinceLast < delayMs && lastSendTimestamp !== 0) {
    const waitMs = delayMs - timeSinceLast;
    await logWorkerEvent('INFO', `Enforcing rate limit: Waiting ${Math.round(waitMs / 1000)}s before next dispatch...`);
    await new Promise(resolve => setTimeout(resolve, waitMs));
  }

  // 5. Execute Send (Mock Sandbox or Real SMTP)
  try {
    if (settings.sendingMode === 'smtp' && settings.smtpUser && settings.smtpPass) {
      await sendViaSMTP(recipientEmail, subject, body, settings);
      await logWorkerEvent('INFO', `[LIVE SMTP] Email dispatched to ${recipientEmail} (${companyName})`);
    } else {
      // Mock / Sandbox Mode
      await sendViaMock(recipientEmail, subject, body, settings);
      await logWorkerEvent('INFO', `[MOCK SANDBOX] Simulated email dispatch to ${recipientEmail} (${companyName})`);
    }

    lastSendTimestamp = Date.now();

    // Mark as sent and advance company to Stage 6
    const sentDate = new Date().toISOString();
    await updateEmailStatus(companyId, 'SENT', { sent_at: sentDate, reply_status: 'NONE' });
    await updateCompany(companyId, { stage: 6, recommendation: 'SEND' });

    return { success: true, sent_at: sentDate, mode: settings.sendingMode };
  } catch (error) {
    await logWorkerEvent('ERROR', `Failed to send email to ${recipientEmail}`, error.message);
    await updateEmailStatus(companyId, 'BOUNCED', { reply_status: 'BOUNCED' });
    await updateCompany(companyId, { stage: 7 });
    return { success: false, error: error.message };
  }
}

async function sendViaSMTP(to, subject, body, settings) {
  const transporter = nodemailer.createTransport({
    host: settings.smtpHost || 'smtp.gmail.com',
    port: settings.smtpPort || 587,
    secure: settings.smtpSecure || false,
    auth: {
      user: settings.smtpUser,
      pass: String(settings.smtpPass || '').replace(/\s+/g, '')
    }
  });

  const mailOptions = {
    from: `"${settings.senderName || 'EmbedX Solutions'}" <${settings.senderEmail || settings.smtpUser}>`,
    to: to,
    subject: subject,
    text: body,
    bcc: settings.senderEmail || settings.smtpUser
  };

  await transporter.sendMail(mailOptions);
}

async function sendViaMock(to, subject, body, settings) {
  // Simulate network latency for email transmission
  await new Promise(resolve => setTimeout(resolve, 800));
  console.log(`\n=================== [MOCK EMAIL DISPATCHED] ===================`);
  console.log(`To: ${to}`);
  console.log(`From: "${settings.senderName}" <${settings.senderEmail}>`);
  console.log(`Subject: ${subject}`);
  console.log(`---------------------------------------------------------------`);
  console.log(body);
  console.log(`================================================---------------\n`);
}
