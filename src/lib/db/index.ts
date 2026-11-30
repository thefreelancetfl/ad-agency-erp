import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from './schema';
import path from 'path';
import fs from 'fs';

const dbPath = process.env.DATABASE_URL || path.join(process.cwd(), 'ad_agency.db');

const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const globalForDb = global as unknown as { sqlite: Database.Database | undefined };

export const sqlite = globalForDb.sqlite || new Database(dbPath);
if (process.env.NODE_ENV !== 'production') globalForDb.sqlite = sqlite;

sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite, { schema });

export function initDbSchema() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS agency_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      agency_name TEXT DEFAULT 'National Media Advertising Agency',
      tagline TEXT DEFAULT 'Government Directorate & CBC/DAVP Accredited Agency',
      address TEXT DEFAULT 'Plot 42, Zone-1, MP Nagar, Bhopal, MP - 462011',
      phone TEXT DEFAULT '+91 755 2468000',
      email TEXT DEFAULT 'contact@nationalmedia.in',
      gst_number TEXT DEFAULT '23AAAAA0000A1Z5',
      pan_number TEXT DEFAULT 'AAAAA0000A',
      bank_name TEXT DEFAULT 'State Bank of India',
      bank_account_no TEXT DEFAULT '309812456789',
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
      state_code TEXT DEFAULT 'MP',
      dept_code TEXT DEFAULT 'DIPR',
      wo_number TEXT NOT NULL UNIQUE,
      department_name TEXT NOT NULL,
      subject TEXT NOT NULL,
      targetDate TEXT,
      target_date TEXT,
      widthCm REAL,
      width_cm REAL,
      heightCm REAL,
      height_cm REAL,
      totalSizeSqCm REAL,
      total_size_sq_cm REAL,
      govtGrossBudget REAL DEFAULT 0.0,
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
      position TEXT DEFAULT 'Inside Page',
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
      is_published INTEGER DEFAULT 0,
      published_date TEXT,
      is_full_newspaper_received INTEGER DEFAULT 0,
      voucher_copies_count INTEGER DEFAULT 2,
      voucher_archive_ref TEXT,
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

    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      date TEXT NOT NULL,
      punch_in_time TEXT,
      punch_out_time TEXT,
      punch_in_latitude REAL,
      punch_in_longitude REAL,
      punch_in_selfie_url TEXT,
      punch_in_address TEXT,
      is_inside_geofence INTEGER DEFAULT 1,
      liveliness_passed INTEGER DEFAULT 1,
      work_hours REAL DEFAULT 0.0,
      status TEXT DEFAULT 'Present',
      notes TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS leaves (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      leave_type TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      days_count REAL NOT NULL,
      reason TEXT NOT NULL,
      status TEXT DEFAULT 'Pending',
      approved_by_user_id INTEGER REFERENCES users(id),
      approved_at TEXT,
      admin_remarks TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS salaries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      month TEXT NOT NULL,
      basic_salary REAL NOT NULL,
      hra REAL DEFAULT 0.0,
      conveyance REAL DEFAULT 0.0,
      special_allowance REAL DEFAULT 0.0,
      total_gross REAL NOT NULL,
      pf_deduction REAL DEFAULT 0.0,
      esi_deduction REAL DEFAULT 0.0,
      tds_deduction REAL DEFAULT 0.0,
      leaves_deduction REAL DEFAULT 0.0,
      net_payable REAL NOT NULL,
      payment_status TEXT DEFAULT 'Pending',
      paid_date TEXT,
      payment_mode TEXT DEFAULT 'Bank Transfer / RTGS',
      transaction_ref TEXT,
      created_at TEXT NOT NULL
    );
  `);

  // Safely alter existing tables if columns are missing
  try { sqlite.exec("ALTER TABLE proof_and_billing ADD COLUMN is_published INTEGER DEFAULT 0;"); } catch {}
  try { sqlite.exec("ALTER TABLE proof_and_billing ADD COLUMN published_date TEXT;"); } catch {}
  try { sqlite.exec("ALTER TABLE proof_and_billing ADD COLUMN is_full_newspaper_received INTEGER DEFAULT 0;"); } catch {}
  try { sqlite.exec("ALTER TABLE proof_and_billing ADD COLUMN voucher_copies_count INTEGER DEFAULT 2;"); } catch {}
  try { sqlite.exec("ALTER TABLE proof_and_billing ADD COLUMN voucher_archive_ref TEXT;"); } catch {}
  try { sqlite.exec("ALTER TABLE work_orders ADD COLUMN state_code TEXT DEFAULT 'MP';"); } catch {}
  try { sqlite.exec("ALTER TABLE work_orders ADD COLUMN dept_code TEXT DEFAULT 'DIPR';"); } catch {}
  try { sqlite.exec("ALTER TABLE work_orders ADD COLUMN original_pdf_url TEXT;"); } catch {}
  try { sqlite.exec("ALTER TABLE work_orders ADD COLUMN govt_inward_diary_number TEXT;"); } catch {}
  try { sqlite.exec("ALTER TABLE work_orders ADD COLUMN govt_inward_diary_date TEXT;"); } catch {}

  // User enhancements
  try { sqlite.exec("ALTER TABLE users ADD COLUMN designation TEXT DEFAULT 'Executive';"); } catch {}
  try { sqlite.exec("ALTER TABLE users ADD COLUMN branch TEXT DEFAULT 'Head Office';"); } catch {}
  try { sqlite.exec("ALTER TABLE users ADD COLUMN department TEXT DEFAULT 'Operations';"); } catch {}
  try { sqlite.exec("ALTER TABLE users ADD COLUMN salary REAL DEFAULT 35000.0;"); } catch {}
  try { sqlite.exec("ALTER TABLE users ADD COLUMN joining_date TEXT;"); } catch {}

  // Module toggles
  try { sqlite.exec("ALTER TABLE agency_settings ADD COLUMN enable_user_management INTEGER DEFAULT 1;"); } catch {}
  try { sqlite.exec("ALTER TABLE agency_settings ADD COLUMN enable_hr_payroll INTEGER DEFAULT 1;"); } catch {}
  try { sqlite.exec("ALTER TABLE agency_settings ADD COLUMN enable_leaves INTEGER DEFAULT 1;"); } catch {}
  try { sqlite.exec("ALTER TABLE agency_settings ADD COLUMN enable_attendance INTEGER DEFAULT 1;"); } catch {}
  try { sqlite.exec("ALTER TABLE agency_settings ADD COLUMN office_latitude REAL DEFAULT 23.2332;"); } catch {}
  try { sqlite.exec("ALTER TABLE agency_settings ADD COLUMN office_longitude REAL DEFAULT 77.4343;"); } catch {}
  try { sqlite.exec("ALTER TABLE agency_settings ADD COLUMN geofence_radius_meters REAL DEFAULT 200.0;"); } catch {}
}

initDbSchema();
