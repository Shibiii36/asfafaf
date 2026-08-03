import { getDb, runSql, getSql, allSql, batchRunSql, saveDb } from './db.js';
export { getDb, runSql, getSql, allSql, batchRunSql, saveDb };

/**
 * Batch insert companies into database from Excel upload
 */
export async function insertCompaniesBatch(companies) {
  const statements = companies.map(c => ({
    sql: `INSERT INTO companies (company_name, address, industry, description, website, stage, priority, recommendation)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    params: [
      c.company_name || 'Unknown Company',
      c.address || '',
      c.industry || 'General',
      c.description || '',
      c.website || '',
      c.stage || 1,
      c.priority || 'LOW',
      c.recommendation || 'PENDING'
    ]
  }));

  return await batchRunSql(statements);
}

/**
 * Get paginated companies with filters
 */
export async function getCompanies({ page = 1, limit = 50, search = '', priority = 'ALL', stage = 'ALL', recommendation = 'ALL' }) {
  const offset = (page - 1) * limit;
  let whereClauses = [];
  let params = [];

  if (search) {
    whereClauses.push(`(company_name LIKE ? OR industry LIKE ? OR description LIKE ?)`);
    const s = `%${search}%`;
    params.push(s, s, s);
  }

  if (priority !== 'ALL') {
    whereClauses.push(`priority = ?`);
    params.push(priority);
  }

  if (stage !== 'ALL') {
    whereClauses.push(`stage = ?`);
    params.push(Number(stage));
  }

  if (recommendation !== 'ALL') {
    whereClauses.push(`recommendation = ?`);
    params.push(recommendation);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const totalRow = await getSql(`SELECT COUNT(*) as count FROM companies ${whereSql}`, params);
  const total = totalRow ? totalRow.count : 0;

  const rows = await allSql(`
    SELECT c.*, e.subject, e.body, e.status as email_status, e.reply_status
    FROM companies c
    LEFT JOIN emails e ON c.id = e.company_id
    ${whereSql}
    ORDER BY c.id DESC
    LIMIT ? OFFSET ?
  `, [...params, limit, offset]);

  return {
    data: rows,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit)
    }
  };
}

/**
 * Get single company with email draft
 */
export async function getCompanyById(id) {
  return await getSql(`
    SELECT c.*, e.id as email_id, e.subject, e.body, e.status as email_status, e.reply_status, e.reply_date, e.notes
    FROM companies c
    LEFT JOIN emails e ON c.id = e.company_id
    WHERE c.id = ?
  `, [id]);
}

/**
 * Update company fields
 */
export async function updateCompany(id, updates) {
  const fields = Object.keys(updates);
  const params = Object.values(updates);
  const setSql = fields.map(f => `${f} = ?`).join(', ');

  await runSql(`UPDATE companies SET ${setSql} WHERE id = ?`, [...params, id]);
  return await getCompanyById(id);
}

/**
 * Insert or update email draft for a company
 */
export async function saveEmailDraft(companyId, { subject, body, status = 'DRAFT' }) {
  const existing = await getSql(`SELECT id FROM emails WHERE company_id = ?`, [companyId]);
  if (existing) {
    await runSql(`UPDATE emails SET subject = ?, body = ?, status = ? WHERE company_id = ?`, [subject, body, status, companyId]);
  } else {
    await runSql(`INSERT INTO emails (company_id, subject, body, status) VALUES (?, ?, ?, ?)`, [companyId, subject, body, status]);
  }
  return await getCompanyById(companyId);
}

/**
 * Get emails by status (e.g. 'APPROVED' ready for sending)
 */
export async function getEmailsByStatus(status, limit = 20) {
  return await allSql(`
    SELECT e.*, c.company_name, c.contact_email, c.contact_name
    FROM emails e
    JOIN companies c ON e.company_id = c.id
    WHERE e.status = ? AND c.contact_email IS NOT NULL AND c.contact_email != ''
    LIMIT ?
  `, [status, limit]);
}

/**
 * Update email status (e.g. after sending or replying)
 */
export async function updateEmailStatus(companyId, status, extra = {}) {
  let setClauses = [`status = ?`];
  let params = [status];

  if (extra.sent_at) {
    setClauses.push(`sent_at = ?`);
    params.push(extra.sent_at);
  }
  if (extra.reply_status) {
    setClauses.push(`reply_status = ?`);
    params.push(extra.reply_status);
  }
  if (extra.reply_date) {
    setClauses.push(`reply_date = ?`);
    params.push(extra.reply_date);
  }

  await runSql(`UPDATE emails SET ${setClauses.join(', ')} WHERE company_id = ?`, [...params, companyId]);
}

/**
 * Check if email or domain is on suppression list
 */
export async function isSuppressed(email) {
  if (!email) return false;
  const domain = email.split('@')[1];
  const match = await getSql(`
    SELECT id FROM suppression_list WHERE email_or_domain = ? OR email_or_domain = ?
  `, [email.toLowerCase(), domain?.toLowerCase()]);
  return !!match;
}

/**
 * Add to suppression list
 */
export async function addToSuppressionList(emailOrDomain, reason = 'User requested DNC') {
  await runSql(`INSERT OR IGNORE INTO suppression_list (email_or_domain, reason) VALUES (?, ?)`, [emailOrDomain.toLowerCase(), reason]);
}

/**
 * Get system dashboard metrics
 */
export async function getDashboardMetrics() {
  const totalCompanies = (await getSql(`SELECT COUNT(*) as count FROM companies`))?.count || 0;
  
  const priorityRaw = await allSql(`SELECT priority, COUNT(*) as count FROM companies GROUP BY priority`);
  const highPriority = priorityRaw.find(r => r.priority === 'HIGH')?.count || 0;
  const mediumPriority = priorityRaw.find(r => r.priority === 'MEDIUM')?.count || 0;
  const lowPriority = priorityRaw.find(r => r.priority === 'LOW')?.count || 0;

  const emailRaw = await allSql(`SELECT status, reply_status, COUNT(*) as count FROM emails GROUP BY status, reply_status`);
  const emailsDrafted = emailRaw.filter(r => r.status === 'DRAFT').reduce((s, r) => s + r.count, 0);
  const emailsApproved = emailRaw.filter(r => r.status === 'APPROVED').reduce((s, r) => s + r.count, 0);
  const emailsSent = emailRaw.filter(r => r.status === 'SENT').reduce((s, r) => s + r.count, 0);
  const repliesInterested = emailRaw.filter(r => r.reply_status === 'INTERESTED').reduce((s, r) => s + r.count, 0);
  const repliesInfo = emailRaw.filter(r => r.reply_status === 'REQUESTED_INFO').reduce((s, r) => s + r.count, 0);

  const stageCountsRaw = await allSql(`SELECT stage, COUNT(*) as count FROM companies GROUP BY stage`);
  const stageCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 };
  stageCountsRaw.forEach(r => {
    stageCounts[r.stage] = r.count;
  });

  const recentLogs = await allSql(`SELECT * FROM worker_logs ORDER BY id DESC LIMIT 10`);

  return {
    totalCompanies,
    priority: { high: highPriority, medium: mediumPriority, low: lowPriority },
    emails: { drafted: emailsDrafted, approved: emailsApproved, sent: emailsSent },
    replies: { interested: repliesInterested, requestedInfo: repliesInfo },
    stageCounts,
    recentLogs
  };
}

/**
 * Log worker activity
 */
export async function logWorkerEvent(level, message, details = '') {
  await runSql(`INSERT INTO worker_logs (level, message, details) VALUES (?, ?, ?)`, [level, message, typeof details === 'string' ? details : JSON.stringify(details)]);
}
