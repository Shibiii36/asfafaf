import { updateEmailStatus, addToSuppressionList, logWorkerEvent, getSql } from '../database/queries.js';

/**
 * Stage 7: Reply Tracking & Classification Engine
 * Evaluates reply text into the 6 standard categories:
 * INTERESTED, REQUESTED_INFO, NOT_NOW, NOT_INTERESTED, DO_NOT_CONTACT, BOUNCED
 */
export async function processAndClassifyReply(companyId, replyText, senderEmail = '') {
  await logWorkerEvent('INFO', `Classifying reply for Company ID ${companyId}...`);

  const classification = classifyReplyText(replyText);
  const replyDate = new Date().toISOString();

  // Handle specific actions based on classification
  switch (classification.status) {
    case 'INTERESTED':
      await logWorkerEvent('INFO', `[HOT LEAD] Company ID ${companyId} replied: INTERESTED! Action: Marked as Hot Lead.`);
      break;

    case 'REQUESTED_INFO':
      await logWorkerEvent('INFO', `[INFO REQUESTED] Company ID ${companyId} wants more details.`);
      break;

    case 'NOT_NOW':
      await logWorkerEvent('INFO', `[NOT NOW] Company ID ${companyId} requested follow-up in the future.`);
      break;

    case 'NOT_INTERESTED':
      await logWorkerEvent('INFO', `[CLOSED] Company ID ${companyId} is not interested.`);
      break;

    case 'DO_NOT_CONTACT':
      await logWorkerEvent('WARN', `[DNC TRIGGERED] Company ID ${companyId} requested DO NOT CONTACT. Adding to permanent suppression list.`);
      if (senderEmail) {
        await addToSuppressionList(senderEmail, 'Reply requested Do Not Contact');
      } else {
        const companyRow = await getSql(`SELECT contact_email FROM companies WHERE id = ?`, [companyId]);
        if (companyRow?.contact_email) {
          await addToSuppressionList(companyRow.contact_email, 'Reply requested Do Not Contact');
        }
      }
      break;

    case 'BOUNCED':
      await logWorkerEvent('ERROR', `[BOUNCED] Email delivery failed for Company ID ${companyId}. Marking address invalid.`);
      break;

    default:
      break;
  }

  await updateEmailStatus(companyId, classification.status, {
    reply_status: classification.status,
    reply_date: replyDate
  });

  return classification;
}

/**
 * Classify reply text using keyword heuristics and NLP patterns
 */
function classifyReplyText(text) {
  const lower = String(text || '').toLowerCase();

  // 1. Check Do Not Contact / Unsubscribe first
  if (lower.includes('unsubscribe') || lower.includes('remove me') || lower.includes('do not contact') || lower.includes('stop emailing') || lower.includes('take us off') || lower.includes('spam')) {
    return { status: 'DO_NOT_CONTACT', confidence: 0.95, explanation: 'Explicit unsubscribe / do-not-contact request detected.' };
  }

  // 2. Check Bounced / Delivery Failure
  if (lower.includes('undeliverable') || lower.includes('delivery status notification') || lower.includes('address rejected') || lower.includes('user unknown') || lower.includes('mailbox unavailable') || lower.includes('bounced')) {
    return { status: 'BOUNCED', confidence: 0.95, explanation: 'Mail server bounce notification detected.' };
  }

  // 3. Check Interested / Meeting request
  if (lower.includes('call') || lower.includes('meeting') || lower.includes('discuss') || lower.includes('interested') || lower.includes('available next week') || lower.includes('let\'s connect') || lower.includes('schedule a time') || lower.includes('sounds good')) {
    return { status: 'INTERESTED', confidence: 0.90, explanation: 'Positive engagement and meeting interest detected.' };
  }

  // 4. Check Requested Information
  if (lower.includes('send more info') || lower.includes('brochure') || lower.includes('case study') || lower.includes('pricing') || lower.includes('what are your rates') || lower.includes('documentation') || lower.includes('more details') || lower.includes('portfolio link')) {
    return { status: 'REQUESTED_INFO', confidence: 0.85, explanation: 'Inquiry requesting further technical specifications or pricing.' };
  }

  // 5. Check Not Now / Future timing
  if (lower.includes('not right now') || lower.includes('next quarter') || lower.includes('check back in') || lower.includes('reach out later') || lower.includes('next year') || lower.includes('bad timing') || lower.includes('currently tied up')) {
    return { status: 'NOT_NOW', confidence: 0.85, explanation: 'Prospect indicated potential future interest but current timing is poor.' };
  }

  // 6. Check Not Interested
  if (lower.includes('not interested') || lower.includes('no thank you') || lower.includes('we don\'t need') || lower.includes('not a good fit') || lower.includes('we already have a vendor') || lower.includes('pass on this')) {
    return { status: 'NOT_INTERESTED', confidence: 0.90, explanation: 'Prospect declined the opportunity.' };
  }

  // Default fallback if ambiguous
  return { status: 'REQUESTED_INFO', confidence: 0.60, explanation: 'General reply received; marked for review.' };
}

/**
 * Simulate receiving a customer reply for interactive UI testing and demos
 */
export async function simulateIncomingReply(companyId, replyType) {
  const sampleReplies = {
    INTERESTED: "Hello EmbedX team, this sounds very relevant to our plant operations. We have been having issues with pump automation and dry-run failures. Let's schedule a 15-minute call on Tuesday at 3 PM IST.",
    REQUESTED_INFO: "Hi there, could you please send us more technical documentation and pricing structure for the BVM forklift battery monitoring system? We operate a fleet of 45 forklifts.",
    NOT_NOW: "Thank you for reaching out. We are currently in the middle of our annual plant maintenance shut down. Please reach back out to us in Q3 next quarter.",
    NOT_INTERESTED: "Hello, thank you for your email but we already have an in-house embedded automation team handling our SCADA telemetry. Not looking for external vendors at this time.",
    DO_NOT_CONTACT: "Please remove contact@ourcompany.com from your distribution list immediately and do not contact us again.",
    BOUNCED: "Delivery Status Notification (Failure): Delivery to the following recipient failed permanently: automation.eng@company.com - User unknown in virtual mailbox table."
  };

  const text = sampleReplies[replyType] || sampleReplies.INTERESTED;
  return await processAndClassifyReply(companyId, text);
}
