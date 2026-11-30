import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database path: configured by DB_PATH env var or defaults to backend/data/seka.db
const defaultDbDir = path.resolve(__dirname, '../../data');
const dbPath = process.env.DB_PATH || path.join(defaultDbDir, 'seka.db');

// Ensure database directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

let dbInstance = null;

export function getDatabase() {
  if (!dbInstance) {
    dbInstance = new Database(dbPath);
    dbInstance.pragma('journal_mode = WAL');
    dbInstance.pragma('foreign_keys = ON');
    initSchema(dbInstance);
  }
  return dbInstance;
}

function initSchema(db) {
  // 1. Confirmed check-ins table
  db.exec(`
    CREATE TABLE IF NOT EXISTS check_ins (
      id TEXT PRIMARY KEY,
      source_pending_recap_id TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      confirmed_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      summary TEXT NOT NULL,
      sleep_status TEXT NOT NULL DEFAULT 'not_mentioned',
      sleep_value TEXT NOT NULL DEFAULT 'Not mentioned.',
      energy_status TEXT NOT NULL DEFAULT 'not_mentioned',
      energy_value TEXT NOT NULL DEFAULT 'Not mentioned.',
      meals_status TEXT NOT NULL DEFAULT 'not_mentioned',
      meals_value TEXT NOT NULL DEFAULT 'Not mentioned.',
      mood_status TEXT NOT NULL DEFAULT 'not_mentioned',
      mood_value TEXT NOT NULL DEFAULT 'Not mentioned.',
      discomfort_status TEXT NOT NULL DEFAULT 'not_mentioned',
      discomfort_value TEXT NOT NULL DEFAULT 'Not mentioned.'
    );

    CREATE INDEX IF NOT EXISTS idx_check_ins_confirmed_at ON check_ins(confirmed_at DESC);
    CREATE INDEX IF NOT EXISTS idx_check_ins_source_recap ON check_ins(source_pending_recap_id);

    -- 2. Pending unconfirmed recap drafts table
    CREATE TABLE IF NOT EXISTS pending_recaps (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'needs_review',
      is_meaningful INTEGER NOT NULL DEFAULT 1,
      summary TEXT NOT NULL,
      fields_json TEXT NOT NULL
    );
  `);
}

/**
 * Reset / close the database connection (useful for tests or restarts).
 */
export function closeDatabase() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
