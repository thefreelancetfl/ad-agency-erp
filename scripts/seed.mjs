import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'ad_agency.db');
const db = new Database(dbPath);

console.log('Initializing schema and seeding database at:', dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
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

// 1. Check or Insert Agency Settings
const existingSettings = db.prepare('SELECT id FROM agency_settings LIMIT 1').get();
if (!existingSettings) {
  db.prepare(`
    INSERT INTO agency_settings (
      agency_name, tagline, address, phone, email, gst_number, pan_number,
      bank_name, bank_account_no, bank_ifsc, letterhead_template, default_commission_pct,
      enable_confidential_expenses, email_provider, updated_at
    ) VALUES (
      'राष्ट्र मीडिया एडवरटाइजिंग एजेंसी',
      'INS Accredited & Government Directorate Empanelled Agency',
      'प्लाट नं. 42, जोन-1, एम.पी. नगर, भोपाल (मध्य प्रदेश) - 462011',
      '+91 755 2468000 / +91 98260 12345',
      'contact@rashtramedia.in',
      '23AAACR1234F1Z9',
      'AAACR1234F',
      'State Bank of India (MP Nagar Branch)',
      '309812456789',
      'SBIN0003842',
      'modern',
      15.0,
      1,
      'mock',
      datetime('now')
    )
  `).run();
  console.log('✓ Agency settings seeded.');
}

// 2. Seed 4 Roles Users
const usersList = [
  {
    name: 'राजेश शर्मा (सुपर एडमिन)',
    email: 'admin@rashtramedia.in',
    password: 'Admin@123',
    role: 'super_admin',
    phone: '+91 98260 11111'
  },
  {
    name: 'अमित वर्मा (मीडिया मैनेजर)',
    email: 'manager@rashtramedia.in',
    password: 'Manager@123',
    role: 'operations_manager',
    phone: '+91 98260 22222'
  },
  {
    name: 'सोनू यादव (डिस्पैच व फॉलो-अप)',
    email: 'staff@rashtramedia.in',
    password: 'Staff@123',
    role: 'staff',
    phone: '+91 98260 33333'
  },
  {
    name: 'सुनील गुप्ता (चीफ अकाउंटेंट)',
    email: 'accounts@rashtramedia.in',
    password: 'Accounts@123',
    role: 'accountant',
    phone: '+91 98260 44444'
  }
];

const checkUserStmt = db.prepare('SELECT id FROM users WHERE email = ?');
const insertUserStmt = db.prepare(`
  INSERT INTO users (name, email, password_hash, role, phone, is_active, created_at)
  VALUES (?, ?, ?, ?, ?, 1, datetime('now'))
`);

for (const u of usersList) {
  const exists = checkUserStmt.get(u.email);
  if (!exists) {
    const hash = bcrypt.hashSync(u.password, 10);
    insertUserStmt.run(u.name, u.email, hash, u.role, u.phone);
    console.log(`✓ User created: ${u.email} (${u.role})`);
  }
}

// 3. Seed Newspaper Master & Rate Cards
const newspapers = [
  {
    name: 'दैनिक भास्कर (Dainik Bhaskar)',
    davp_code: 'MP001',
    edition: 'Bhopal + MP State (Combined)',
    district: 'Bhopal',
    language: 'Hindi',
    email: 'advt.bhopal@dbcorp.in',
    phone: '+91 755 3988888',
    person: 'दिनेश राठौड़ (Manager Advt)',
    discount: 15.0,
    gst: '23AABCD1234E1Z1',
    rate: 185.0,
    colorPrem: 25.0,
    frontPrem: 50.0
  },
  {
    name: 'पत्रिका (Patrika)',
    davp_code: 'MP002',
    edition: 'Bhopal City + Suburbs',
    district: 'Bhopal',
    language: 'Hindi',
    email: 'booking.mp@patrika.com',
    phone: '+91 755 4001234',
    person: 'मनीष जैन',
    discount: 15.0,
    gst: '23AABCP5678F1Z2',
    rate: 140.0,
    colorPrem: 25.0,
    frontPrem: 50.0
  },
  {
    name: 'नईदुनिया (Nai Dunia)',
    davp_code: 'MP003',
    edition: 'Indore & Malwa Region',
    district: 'Indore',
    language: 'Hindi',
    email: 'advt@naidunia.com',
    phone: '+91 731 4242424',
    person: 'संजय कुलकर्णी',
    discount: 15.0,
    gst: '23AABCN9999G1Z3',
    rate: 120.0,
    colorPrem: 25.0,
    frontPrem: 50.0
  },
  {
    name: 'नवभारत (Navbharat)',
    davp_code: 'MP004',
    edition: 'Gwalior-Chambal Dak',
    district: 'Gwalior',
    language: 'Hindi',
    email: 'navbharat.advt@gmail.com',
    phone: '+91 751 2345678',
    person: 'अनिल तोमर',
    discount: 15.0,
    gst: '23AABCN1111H1Z4',
    rate: 95.0,
    colorPrem: 20.0,
    frontPrem: 50.0
  },
  {
    name: 'द टाइम्स ऑफ इंडिया (The Times of India)',
    davp_code: 'MP005',
    edition: 'MP-CG English Edition',
    district: 'Bhopal / Indore',
    language: 'English',
    email: 'bhopal.response@timesgroup.com',
    phone: '+91 755 4272727',
    person: 'अपूर्वा निगम',
    discount: 15.0,
    gst: '23AABCT2222J1Z5',
    rate: 160.0,
    colorPrem: 30.0,
    frontPrem: 60.0
  },
  {
    name: 'रोज़नामा राष्ट्रीय सहारा (Roznama Sahara)',
    davp_code: 'MP006',
    edition: 'Bhopal Urdu Edition',
    district: 'Bhopal',
    language: 'Urdu',
    email: 'urdu.advt@sahara.in',
    phone: '+91 755 2555666',
    person: 'अहमद खान',
    discount: 15.0,
    gst: '23AABCS3333K1Z6',
    rate: 65.0,
    colorPrem: 20.0,
    frontPrem: 40.0
  }
];

const checkNewsStmt = db.prepare('SELECT id FROM media_master WHERE davp_code = ?');
const insertNewsStmt = db.prepare(`
  INSERT INTO media_master (
    newspaper_name, davp_code, state_code, edition, district, language,
    booking_email, contact_number, contact_person, default_agency_discount_pct,
    gst_number, is_active, created_at
  ) VALUES (?, ?, 'MP', ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
`);
const insertRateStmt = db.prepare(`
  INSERT INTO rate_cards (
    newspaper_id, base_rate_sq_cm, color_premium_pct, front_page_premium_pct,
    back_page_premium_pct, page_3_premium_pct, effective_from, updated_at
  ) VALUES (?, ?, ?, ?, 25.0, 25.0, '2026-04-01', datetime('now'))
`);

for (const n of newspapers) {
  let row = checkNewsStmt.get(n.davp_code);
  let paperId = row?.id;
  if (!paperId) {
    const res = insertNewsStmt.run(
      n.name, n.davp_code, n.edition, n.district, n.language,
      n.email, n.phone, n.person, n.discount, n.gst
    );
    paperId = res.lastInsertRowid;
    insertRateStmt.run(paperId, n.rate, n.colorPrem, n.frontPrem);
    console.log(`✓ Newspaper master seeded: ${n.name}`);
  }
}

// 4. Seed Sample Work Order, Creatives, and ROs
const checkWoStmt = db.prepare('SELECT id FROM work_orders WHERE wo_number = ?');
const existingWo = checkWoStmt.get('DIPR/MP/2026/8942');

if (!existingWo) {
  const insertWo = db.prepare(`
    INSERT INTO work_orders (
      wo_number, department_name, subject, target_date, width_cm, height_cm,
      total_size_sq_cm, govt_gross_budget, status, notes, createdAt
    ) VALUES (
      'DIPR/MP/2026/8942',
      'सूचना एवं जनसंपर्क विभाग (DIPR), म.प्र. शासन',
      'मुख्यमंत्री कन्या विवाह/निकाह योजना - विशेष प्रोत्साहन अभियान',
      '2026-11-25',
      12.0, 20.0, 240.0, 150000.0, 'ro_generated',
      'सभी संस्करणों में 25 नवंबर को अनिवार्य रूप से प्रकाशित किया जाना है।',
      datetime('now')
    )
  `).run();

  const woId = insertWo.lastInsertRowid;

  // Creatives (Hindi & Urdu)
  db.prepare(`
    INSERT INTO creatives (work_order_id, language, file_type, file_url, file_name, file_size, created_at)
    VALUES (?, 'Hindi', 'PDF', '/sample-creative-hindi.pdf', 'kanya_vivah_hindi.pdf', 2450000, datetime('now'))
  `).run(woId);

  db.prepare(`
    INSERT INTO creatives (work_order_id, language, file_type, file_url, file_name, file_size, created_at)
    VALUES (?, 'Urdu', 'PDF', '/sample-creative-urdu.pdf', 'kanya_vivah_urdu.pdf', 2150000, datetime('now'))
  `).run(woId);

  // Generate Sample Run Orders (ROs)
  const papers = db.prepare('SELECT id, newspaper_name, default_agency_discount_pct FROM media_master LIMIT 3').all();
  let roCount = 1;

  for (const p of papers) {
    const rate = db.prepare('SELECT * FROM rate_cards WHERE newspaper_id = ?').get(p.id) || { base_rate_sq_cm: 150, color_premium_pct: 25 };
    const baseRate = rate.base_rate_sq_cm;
    const premiumPct = 25.0; // Color
    const effectiveRate = baseRate * (1 + premiumPct / 100);
    const grossAmount = Math.round(effectiveRate * 240.0 * 100) / 100;
    const discountPct = p.default_agency_discount_pct || 15.0;
    const discountAmount = Math.round(grossAmount * (discountPct / 100) * 100) / 100;
    const netPayable = Math.round((grossAmount - discountAmount) * 100) / 100;

    const roNumber = `RO-2026-${String(roCount).padStart(4, '0')}`;
    roCount++;

    const roInsert = db.prepare(`
      INSERT INTO run_orders (
        ro_number, work_order_id, newspaper_id, position, print_type,
        base_rate, premium_pct, effective_rate, gross_amount, agency_discount_pct,
        discount_amount, net_payable, email_status, call_confirmation_status, created_at
      ) VALUES (?, ?, ?, 'Inside Page', 'Color', ?, ?, ?, ?, ?, ?, ?, 'Draft', 'Pending', datetime('now'))
    `).run(
      roNumber, woId, p.id, baseRate, premiumPct, effectiveRate,
      grossAmount, discountPct, discountAmount, netPayable
    );

    // Add empty proof & billing record
    db.prepare(`
      INSERT INTO proof_and_billing (ro_id, work_order_id, payment_status, objection_status, updated_at)
      VALUES (?, ?, 'Pending', 'None', datetime('now'))
    `).run(roInsert.lastInsertRowid, woId);
  }

  console.log('✓ Sample Work Order & Run Orders seeded.');
}

console.log('Seeding finished successfully.');
