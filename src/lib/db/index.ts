import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from './schema';
import path from 'path';
import fs from 'fs';

// Database path
const dbPath = process.env.DATABASE_URL || path.join(process.cwd(), 'ad_agency.db');

// Ensure directory exists if needed
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Single instance for Next.js hot reload
const globalForDb = global as unknown as { sqlite: Database.Database | undefined };

export const sqlite = globalForDb.sqlite || new Database(dbPath);
if (process.env.NODE_ENV !== 'production') globalForDb.sqlite = sqlite;

// Initialize tables if they don't exist
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite, { schema });

// Auto migrate / create tables
export function initDbSchema() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS agency_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      agency_name TEXT DEFAULT 'राष्ट्र मीडिया एजेंसी (Rashtra Media Agency)',
      tagline TEXT DEFAULT 'Government & Commercial Advertising ERP',
      address TEXT DEFAULT '104, प्रेस काम्प्लेक्स, महाराणा प्रताप नगर, भोपाल (म.प्र.) - 462011',
      phone TEXT DEFAULT '+91 98260 00000',
      email TEXT DEFAULT 'info@rashtramedia.in',
      gst_number TEXT DEFAULT '23AAAAA0000A1Z5',
      pan_number TEXT DEFAULT 'AAAAA0000A',
      bank_name TEXT DEFAULT 'State Bank of India',
      bank_account_no TEXT DEFAULT '38947291038',
      bank_ifsc TEXT DEFAULT 'SBIN0001234',
      logo_url TEXT DEFAULT '',
      letterhead_template TEXT DEFAULT 'modern',
      default_commission_pct REAL DEFAULT 15.0,
      enable_confidential_expenses INTEGER DEFAULT 1,
      email_provider TEXT DEFAULT 'mock',
      smtp_host TEXT DEFAULT '',
      smtp_port INTEGER DEFAULT 587,
      smtp_user TEXT DEFAULT '',
      smtp_pass TEXT DEFAULT '',
      smtp_from_email TEXT DEFAULT '',
      resend_api_key TEXT DEFAULT '',
      r2_account_id TEXT DEFAULT '',
      r2_access_key_id TEXT DEFAULT '',
      r2_secret_access_key TEXT DEFAULT '',
      r2_bucket_name TEXT DEFAULT '',
      r2_public_domain TEXT DEFAULT '',
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      phone TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS media_master (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      newspaper_name TEXT NOT NULL,
      davp_code TEXT NOT NULL,
      state_code TEXT DEFAULT 'MP',
      edition TEXT NOT NULL,
      district TEXT,
      language TEXT NOT NULL DEFAULT 'Hindi',
      booking_email TEXT NOT NULL,
      cc_emails TEXT,
      contact_number TEXT,
      contact_person TEXT,
      default_agency_discount_pct REAL DEFAULT 15.0,
      gst_number TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS rate_cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      newspaper_id INTEGER NOT NULL REFERENCES media_master(id),
      base_rate_sq_cm REAL NOT NULL,
      color_premium_pct REAL DEFAULT 25.0,
      front_page_premium_pct REAL DEFAULT 50.0,
      back_page_premium_pct REAL DEFAULT 25.0,
      page_3_premium_pct REAL DEFAULT 25.0,
      effective_from TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS work_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      wo_number TEXT NOT NULL UNIQUE,
      department_name TEXT NOT NULL,
      subject TEXT NOT NULL,
      target_date TEXT NOT NULL,
      width_cm REAL NOT NULL,
      height_cm REAL NOT NULL,
      total_size_sq_cm REAL NOT NULL,
      govt_gross_budget REAL DEFAULT 0.0,
      original_pdf_url TEXT,
      status TEXT DEFAULT 'draft',
      notes TEXT,
      created_by_user_id INTEGER,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS creatives (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      work_order_id INTEGER NOT NULL REFERENCES work_orders(id),
      language TEXT NOT NULL,
      file_type TEXT NOT NULL,
      file_url TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_size INTEGER,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS run_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ro_number TEXT NOT NULL UNIQUE,
      work_order_id INTEGER NOT NULL REFERENCES work_orders(id),
      newspaper_id INTEGER NOT NULL REFERENCES media_master(id),
      position TEXT DEFAULT 'Any / Inside Page',
      print_type TEXT DEFAULT 'Color',
      base_rate REAL NOT NULL,
      premium_pct REAL DEFAULT 0.0,
      effective_rate REAL NOT NULL,
      gross_amount REAL NOT NULL,
      agency_discount_pct REAL DEFAULT 15.0,
      discount_amount REAL NOT NULL,
      net_payable REAL NOT NULL,
      ro_pdf_url TEXT,
      email_status TEXT DEFAULT 'Draft',
      email_sent_at TEXT,
      email_delivery_status TEXT DEFAULT 'Pending',
      call_confirmation_status TEXT DEFAULT 'Pending',
      call_confirmed_by TEXT,
      call_confirmed_at TEXT,
      call_remarks TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS proof_and_billing (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ro_id INTEGER NOT NULL REFERENCES run_orders(id),
      work_order_id INTEGER NOT NULL REFERENCES work_orders(id),
      tear_sheet_url TEXT,
      newspaper_bill_number TEXT,
      newspaper_bill_date TEXT,
      newspaper_bill_amount REAL,
      govt_bill_number TEXT,
      govt_bill_date TEXT,
      payment_status TEXT DEFAULT 'Pending',
      objection_status TEXT DEFAULT 'None',
      objection_remarks TEXT,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS confidential_ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      work_order_id INTEGER NOT NULL REFERENCES work_orders(id),
      expense_title TEXT NOT NULL,
      description_encrypted TEXT NOT NULL,
      amount_encrypted TEXT NOT NULL,
      payment_mode TEXT DEFAULT 'Cash',
      date TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

// Ensure tables exist on boot
initDbSchema();
