import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'ad_agency.db');
const db = new Database(dbPath);

console.log('Resetting and seeding with pure English data at:', dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = OFF');

// Drop and recreate all tables for a completely clean English dataset
db.exec(`
  DROP TABLE IF EXISTS confidential_ledger;
  DROP TABLE IF EXISTS proof_and_billing;
  DROP TABLE IF EXISTS run_orders;
  DROP TABLE IF EXISTS creatives;
  DROP TABLE IF EXISTS work_orders;
  DROP TABLE IF EXISTS rate_cards;
  DROP TABLE IF EXISTS media_master;
  DROP TABLE IF EXISTS users;
  DROP TABLE IF EXISTS agency_settings;
`);

db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE agency_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    agency_name TEXT DEFAULT 'National Media Advertising Agency',
    tagline TEXT DEFAULT 'Government Directorate & CBC/DAVP Empanelled Agency',
    address TEXT DEFAULT 'Plot 42, Zone-1, Press Complex, MP Nagar, Bhopal - 462011',
    phone TEXT DEFAULT '+91 755 2468000',
    email TEXT DEFAULT 'contact@nationalmedia.in',
    gst_number TEXT DEFAULT '23AAACR1234F1Z9',
    pan_number TEXT DEFAULT 'AAACR1234F',
    bank_name TEXT DEFAULT 'State Bank of India',
    bank_account_no TEXT DEFAULT '309812456789',
    bank_ifsc TEXT DEFAULT 'SBIN0003842',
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

  CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL,
    phone TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE media_master (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    newspaper_name TEXT NOT NULL,
    davp_code TEXT NOT NULL,
    state_code TEXT DEFAULT 'MP',
    edition TEXT NOT NULL,
    district TEXT,
    language TEXT NOT NULL DEFAULT 'Hindi',
    bookingEmail TEXT,
    booking_email TEXT NOT NULL,
    cc_emails TEXT,
    contact_number TEXT,
    contact_person TEXT,
    default_agency_discount_pct REAL DEFAULT 15.0,
    gst_number TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT
  );

  CREATE TABLE rate_cards (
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

  CREATE TABLE work_orders (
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
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    createdAt TEXT
  );

  CREATE TABLE creatives (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    work_order_id INTEGER NOT NULL REFERENCES work_orders(id),
    language TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_size INTEGER,
    created_at TEXT NOT NULL
  );

  CREATE TABLE run_orders (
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

  CREATE TABLE proof_and_billing (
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

  CREATE TABLE confidential_ledger (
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

// 1. Agency Settings
db.prepare(`
  INSERT INTO agency_settings (
    agency_name, tagline, address, phone, email, gst_number, pan_number,
    bank_name, bank_account_no, bank_ifsc, letterhead_template, default_commission_pct,
    enable_confidential_expenses, email_provider, updated_at
  ) VALUES (
    'National Media Advertising Agency',
    'Government Directorate & CBC/DAVP Empanelled Agency',
    'Plot 42, Zone-1, Press Complex, MP Nagar, Bhopal - 462011',
    '+91 755 2468000 / +91 98260 12345',
    'contact@nationalmedia.in',
    '23AAACR1234F1Z9',
    'AAACR1234F',
    'State Bank of India (Commercial Branch)',
    '309812456789',
    'SBIN0003842',
    'modern',
    15.0,
    1,
    'mock',
    datetime('now')
  )
`).run();

// 2. Users (4 RBAC roles)
const usersList = [
  { name: 'Rajesh Sharma', email: 'admin@rashtramedia.in', password: 'Admin@123', role: 'super_admin', phone: '+91 98260 11111' },
  { name: 'Amit Verma', email: 'manager@rashtramedia.in', password: 'Manager@123', role: 'operations_manager', phone: '+91 98260 22222' },
  { name: 'Sonu Yadav', email: 'staff@rashtramedia.in', password: 'Staff@123', role: 'staff', phone: '+91 98260 33333' },
  { name: 'Sunil Gupta', email: 'accounts@rashtramedia.in', password: 'Accounts@123', role: 'accountant', phone: '+91 98260 44444' }
];

const insertUser = db.prepare(`
  INSERT INTO users (name, email, password_hash, role, phone, is_active, created_at)
  VALUES (?, ?, ?, ?, ?, 1, datetime('now'))
`);

for (const u of usersList) {
  insertUser.run(u.name, u.email, bcrypt.hashSync(u.password, 10), u.role, u.phone);
}

// 3. Media Master (English newspaper records)
const newspapers = [
  {
    name: 'Dainik Bhaskar',
    davp_code: 'MP001',
    edition: 'Bhopal + MP State Combined',
    district: 'Bhopal',
    language: 'Hindi',
    email: 'advt.bhopal@dbcorp.in',
    phone: '+917553988888',
    person: 'Dinesh Rathore (Advt Mgr)',
    discount: 15.0,
    gst: '23AABCD1234E1Z1',
    rate: 185.0
  },
  {
    name: 'Patrika',
    davp_code: 'MP002',
    edition: 'Bhopal & Central MP',
    district: 'Bhopal',
    language: 'Hindi',
    email: 'booking.mp@patrika.com',
    phone: '+917554001234',
    person: 'Manish Jain',
    discount: 15.0,
    gst: '23AABCP5678F1Z2',
    rate: 140.0
  },
  {
    name: 'Nai Dunia',
    davp_code: 'MP003',
    edition: 'Indore & Malwa Region',
    district: 'Indore',
    language: 'Hindi',
    email: 'advt@naidunia.com',
    phone: '+917314242424',
    person: 'Sanjay Kulkarni',
    discount: 15.0,
    gst: '23AABCN9999G1Z3',
    rate: 120.0
  },
  {
    name: 'The Times of India',
    davp_code: 'MP005',
    edition: 'MP-CG English Edition',
    district: 'Bhopal / Indore',
    language: 'English',
    email: 'bhopal.response@timesgroup.com',
    phone: '+917554272727',
    person: 'Apoorva Nigam',
    discount: 15.0,
    gst: '23AABCT2222J1Z5',
    rate: 160.0
  },
  {
    name: 'Free Press Journal',
    davp_code: 'MP006',
    edition: 'Indore English Edition',
    district: 'Indore',
    language: 'English',
    email: 'fpjadvt@freepressjournal.com',
    phone: '+917312525252',
    person: 'Rajiv Mehra',
    discount: 15.0,
    gst: '23AABCF3333K1Z6',
    rate: 95.0
  }
];

const insertPaper = db.prepare(`
  INSERT INTO media_master (
    newspaper_name, davp_code, state_code, edition, district, language,
    booking_email, bookingEmail, contact_number, contact_person, default_agency_discount_pct,
    gst_number, is_active, created_at
  ) VALUES (?, ?, 'MP', ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
`);

const insertRate = db.prepare(`
  INSERT INTO rate_cards (
    newspaper_id, base_rate_sq_cm, color_premium_pct, front_page_premium_pct,
    back_page_premium_pct, page_3_premium_pct, effective_from, updated_at
  ) VALUES (?, ?, 25.0, 50.0, 25.0, 25.0, '2026-04-01', datetime('now'))
`);

for (const n of newspapers) {
  const res = insertPaper.run(
    n.name, n.davp_code, n.edition, n.district, n.language,
    n.email, n.email, n.phone, n.person, n.discount, n.gst
  );
  insertRate.run(res.lastInsertRowid, n.rate);
}

// 4. Sample Work Order with Auto-formatted number: WO/MP/DIPR/20261128/01
const insertWo = db.prepare(`
  INSERT INTO work_orders (
    state_code, dept_code, wo_number, department_name, subject,
    target_date, targetDate, width_cm, widthCm, height_cm, heightCm,
    total_size_sq_cm, totalSizeSqCm, govt_gross_budget, govtGrossBudget, status, notes, createdAt
  ) VALUES (
    'MP', 'DIPR', 'WO/MP/DIPR/20261128/01',
    'Directorate of Information & Public Relations (DIPR), MP State',
    'Statewide Public Welfare & Employment Promotion Campaign',
    '2026-11-28', '2026-11-28', 16.0, 16.0, 25.0, 25.0,
    400.0, 400.0, 250000.0, 250000.0, 'ro_generated',
    'Mandatory publication in all listed newspapers on November 28, 2026.',
    datetime('now')
  )
`).run();

const woId = insertWo.lastInsertRowid;

// Creatives
db.prepare(`
  INSERT INTO creatives (work_order_id, language, file_type, file_url, file_name, file_size, created_at)
  VALUES (?, 'Hindi', 'PDF', '/uploads/creatives/welfare_ad_hindi.pdf', 'welfare_ad_hindi.pdf', 2450000, datetime('now'))
`).run(woId);

db.prepare(`
  INSERT INTO creatives (work_order_id, language, file_type, file_url, file_name, file_size, created_at)
  VALUES (?, 'English', 'PDF', '/uploads/creatives/welfare_ad_english.pdf', 'welfare_ad_english.pdf', 1850000, datetime('now'))
`).run(woId);

// Run Orders
const paperRows = db.prepare('SELECT id, newspaper_name, default_agency_discount_pct FROM media_master LIMIT 3').all();
let roIdx = 1;

for (const p of paperRows) {
  const rate = db.prepare('SELECT * FROM rate_cards WHERE newspaper_id = ?').get(p.id);
  const baseRate = rate.base_rate_sq_cm;
  const premiumPct = 25.0; // Color
  const effectiveRate = baseRate * 1.25;
  const grossAmount = Math.round(effectiveRate * 400.0 * 100) / 100;
  const discountPct = p.default_agency_discount_pct || 15.0;
  const discountAmount = Math.round(grossAmount * 0.15 * 100) / 100;
  const netPayable = Math.round((grossAmount - discountAmount) * 100) / 100;

  const roNumber = `RO-2026-${String(roIdx).padStart(4, '0')}`;
  roIdx++;

  const insertRo = db.prepare(`
    INSERT INTO run_orders (
      ro_number, work_order_id, newspaper_id, position, print_type,
      base_rate, premium_pct, effective_rate, gross_amount, agency_discount_pct,
      discount_amount, net_payable, email_status, call_confirmation_status, created_at
    ) VALUES (?, ?, ?, 'Inside Page', 'Color', ?, ?, ?, ?, ?, ?, ?, 'Sent', 'Confirmed', datetime('now'))
  `).run(
    roNumber, woId, p.id, baseRate, premiumPct, effectiveRate,
    grossAmount, discountPct, discountAmount, netPayable
  );

  // Link Proof and Billing with authentic 2-step verification fields
  // Set first newspaper as full physical voucher received, others pending
  const isReceived = roIdx === 2 ? 1 : 0;
  db.prepare(`
    INSERT INTO proof_and_billing (
      ro_id, work_order_id, is_published, published_date,
      is_full_newspaper_received, voucher_copies_count, voucher_archive_ref,
      newspaper_bill_number, newspaper_bill_date, newspaper_bill_amount,
      payment_status, objection_status, updated_at
    ) VALUES (?, ?, 1, '2026-11-28', ?, 2, 'Rack A-2 / Box 08', 'DB/2026/8941', '2026-11-29', ?, 'Verified', 'None', datetime('now'))
  `).run(insertRo.lastInsertRowid, woId, isReceived, netPayable);
}

console.log('✓ Successfully seeded pure English database with authentic voucher workflow.');
