import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../../data');
const DB_PATH = path.join(DATA_DIR, 'embedx_leads.sqlite');

let dbInstance = null;
let SQL = null;

/**
 * Initialize and open the SQLite database via sql.js (WebAssembly)
 */
export async function getDb() {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    dbInstance = new SQL.Database(fileBuffer);
  } else {
    dbInstance = new SQL.Database();
    initSchema(dbInstance);
    saveDb();
  }

  return dbInstance;
}

/**
 * Save database to disk
 */
export function saveDb() {
  if (!dbInstance) return;
  const data = dbInstance.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

/**
 * Execute SQL statement with parameters
 */
export async function runSql(sql, params = []) {
  const db = await getDb();
  db.run(sql, params);
  saveDb();
  return { success: true };
}

/**
 * Execute query and return single row
 */
export async function getSql(sql, params = []) {
  const db = await getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params);
  let row = null;
  if (stmt.step()) {
    row = stmt.getAsObject();
  }
  stmt.free();
  return row;
}

/**
 * Execute query and return all rows
 */
export async function allSql(sql, params = []) {
  const db = await getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

/**
 * Execute multiple statements inside a transaction for batch performance
 */
export async function batchRunSql(statements) {
  const db = await getDb();
  db.exec('BEGIN TRANSACTION;');
  try {
    for (const { sql, params } of statements) {
      db.run(sql, params || []);
    }
    db.exec('COMMIT;');
    saveDb();
    return { success: true };
  } catch (error) {
    db.exec('ROLLBACK;');
    throw error;
  }
}

/**
 * Initialize Database Schema
 */
function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS companies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_name TEXT NOT NULL,
      address TEXT,
      industry TEXT,
      description TEXT,
      website TEXT,
      relevance_score INTEGER DEFAULT 0,
      priority TEXT DEFAULT 'LOW',
      qualification_reason TEXT,
      possible_technical_need TEXT,
      recommended_embedx_service TEXT,
      contact_name TEXT,
      contact_email TEXT,
      email_source TEXT,
      contact_status TEXT DEFAULT 'PENDING',
      recommendation TEXT DEFAULT 'REJECT',
      stage INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS emails (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_id INTEGER NOT NULL,
      subject TEXT,
      body TEXT,
      status TEXT DEFAULT 'DRAFT',
      sent_at DATETIME,
      reply_status TEXT DEFAULT 'NONE',
      reply_date DATETIME,
      reply_classification TEXT,
      follow_up_date DATETIME,
      notes TEXT,
      FOREIGN KEY(company_id) REFERENCES companies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS suppression_list (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email_or_domain TEXT UNIQUE NOT NULL,
      reason TEXT,
      added_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS worker_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      level TEXT,
      message TEXT,
      details TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_companies_priority ON companies(priority);
    CREATE INDEX IF NOT EXISTS idx_companies_stage ON companies(stage);
    CREATE INDEX IF NOT EXISTS idx_emails_status ON emails(status);
  `);

  // Insert default suppression entries
  db.run(`INSERT OR IGNORE INTO suppression_list (email_or_domain, reason) VALUES (?, ?)`, ['spam@example.com', 'System Test']);
}
