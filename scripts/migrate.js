const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '../ad_agency.db'));

db.exec(`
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

  CREATE TABLE IF NOT EXISTS attendance_selfies (
    id TEXT PRIMARY KEY,
    attendance_id INTEGER REFERENCES attendance(id),
    image_data TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS uploaded_files (
    id TEXT PRIMARY KEY,
    sub_dir TEXT DEFAULT 'general',
    file_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    base64_data TEXT NOT NULL,
    uploaded_by_user_id INTEGER,
    created_at TEXT NOT NULL
  );
`);

const safeExec = (sql) => {
  try { db.exec(sql); } catch (e) {}
};

safeExec("ALTER TABLE users ADD COLUMN designation TEXT DEFAULT 'Executive';");
safeExec("ALTER TABLE users ADD COLUMN branch TEXT DEFAULT 'Head Office';");
safeExec("ALTER TABLE users ADD COLUMN department TEXT DEFAULT 'Operations';");
safeExec("ALTER TABLE users ADD COLUMN salary REAL DEFAULT 35000.0;");
safeExec("ALTER TABLE users ADD COLUMN joining_date TEXT;");

safeExec("ALTER TABLE agency_settings ADD COLUMN enable_user_management INTEGER DEFAULT 1;");
safeExec("ALTER TABLE agency_settings ADD COLUMN enable_hr_payroll INTEGER DEFAULT 1;");
safeExec("ALTER TABLE agency_settings ADD COLUMN enable_leaves INTEGER DEFAULT 1;");
safeExec("ALTER TABLE agency_settings ADD COLUMN enable_attendance INTEGER DEFAULT 1;");
safeExec("ALTER TABLE agency_settings ADD COLUMN office_latitude REAL DEFAULT 23.2332;");
safeExec("ALTER TABLE agency_settings ADD COLUMN office_longitude REAL DEFAULT 77.4343;");
safeExec("ALTER TABLE agency_settings ADD COLUMN geofence_radius_meters REAL DEFAULT 200.0;");

safeExec("ALTER TABLE work_orders ADD COLUMN original_pdf_url TEXT;");
safeExec("ALTER TABLE work_orders ADD COLUMN govt_inward_diary_number TEXT;");
safeExec("ALTER TABLE work_orders ADD COLUMN govt_inward_diary_date TEXT;");

// Update existing users with realistic branch, designation, and salary
db.prepare("UPDATE users SET designation = 'Managing Director (MD)', branch = 'Head Office (Bhopal)', department = 'Executive Board', salary = 150000.0 WHERE role = 'super_admin'").run();
db.prepare("UPDATE users SET designation = 'Branch Operations Manager', branch = 'Head Office (Bhopal)', department = 'Operations', salary = 65000.0 WHERE role = 'operations_manager'").run();
db.prepare("UPDATE users SET designation = 'Chief Financial Officer & Accountant', branch = 'Head Office (Bhopal)', department = 'Finance & Accounts', salary = 50000.0 WHERE role = 'accountant'").run();
db.prepare("UPDATE users SET designation = 'Field Media Executive', branch = 'Head Office (Bhopal)', department = 'Media Operations', salary = 32000.0 WHERE role = 'staff'").run();

// Seed extra team members for full realism (Delhi Branch Manager, Graphic Designer, Indore Field Executive)
const checkDelhi = db.prepare("SELECT id FROM users WHERE email = 'delhi.manager@nationalmedia.in'").get();
if (!checkDelhi) {
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, phone, designation, branch, department, salary, joining_date, is_active, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
  `);
  const bcrypt = require('bcryptjs');
  const hash = bcrypt.hashSync('Admin@123', 10);
  insertUser.run('Vikram Malhotra', 'delhi.manager@nationalmedia.in', hash, 'operations_manager', '+91 98110 44556', 'Regional Branch Manager', 'Delhi NCR Branch', 'Regional Operations', 75000.0, '2023-04-15');
  insertUser.run('Priya Sharma', 'priya.creative@nationalmedia.in', hash, 'staff', '+91 97550 88991', 'Senior Creative Designer', 'Head Office (Bhopal)', 'Creative Cell', 42000.0, '2024-01-10');
  insertUser.run('Rahul Verma', 'rahul.indore@nationalmedia.in', hash, 'staff', '+91 99260 12345', 'Field Client Liaison', 'Indore Branch', 'Field Operations', 30000.0, '2024-06-01');
}

// Seed sample attendance records
const attendanceCount = db.prepare("SELECT count(*) as count FROM attendance").get();
if (attendanceCount.count === 0) {
  const allUsers = db.prepare("SELECT id, name, role FROM users LIMIT 5").all();
  const insertAtt = db.prepare(`
    INSERT INTO attendance (user_id, date, punch_in_time, punch_out_time, punch_in_latitude, punch_in_longitude, punch_in_selfie_url, punch_in_address, is_inside_geofence, liveliness_passed, work_hours, status, notes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `);

  const today = new Date().toISOString().split('T')[0];
  allUsers.forEach((u, i) => {
    insertAtt.run(
      u.id,
      today,
      `09:${30 + i * 5}:12`,
      i % 2 === 0 ? '18:15:00' : null,
      23.2332 + (Math.random() - 0.5) * 0.001,
      77.4343 + (Math.random() - 0.5) * 0.001,
      '/uploads/selfies/sample_punch.jpg',
      'National Media House, Plot 42, MP Nagar Zone-1, Bhopal (42m from office center)',
      1,
      1,
      i % 2 === 0 ? 8.75 : 0.0,
      i === 2 ? 'Late' : 'Present',
      i === 2 ? 'Traffic delay at Press Complex' : 'On-time biometric liveliness passed'
    );
  });
}

// Seed sample leaves
const leavesCount = db.prepare("SELECT count(*) as count FROM leaves").get();
if (leavesCount.count === 0) {
  const staff = db.prepare("SELECT id FROM users WHERE role = 'staff' LIMIT 2").all();
  const admin = db.prepare("SELECT id FROM users WHERE role = 'super_admin' LIMIT 1").get();
  const insertLeave = db.prepare(`
    INSERT INTO leaves (user_id, leave_type, start_date, end_date, days_count, reason, status, approved_by_user_id, approved_at, admin_remarks, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `);

  if (staff.length > 0) {
    insertLeave.run(staff[0].id, 'Casual Leave', '2026-12-05', '2026-12-06', 2, 'Family function in hometown', 'Pending', null, null, null);
    if (staff.length > 1) {
      insertLeave.run(staff[1].id, 'Sick Leave', '2026-11-20', '2026-11-21', 2, 'Viral fever (Medical certificate attached)', 'Approved', admin?.id || 1, '2026-11-19 18:30:00', 'Approved. Take care.');
    }
  }
}

// Seed sample payroll
const salariesCount = db.prepare("SELECT count(*) as count FROM salaries").get();
if (salariesCount.count === 0) {
  const allUsers = db.prepare("SELECT id, name, salary FROM users LIMIT 5").all();
  const insertSal = db.prepare(`
    INSERT INTO salaries (user_id, month, basic_salary, hra, conveyance, special_allowance, total_gross, pf_deduction, esi_deduction, tds_deduction, leaves_deduction, net_payable, payment_status, paid_date, payment_mode, transaction_ref, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `);

  allUsers.forEach((u) => {
    const basic = Math.round(u.salary * 0.5);
    const hra = Math.round(u.salary * 0.3);
    const conv = Math.round(u.salary * 0.1);
    const spec = u.salary - (basic + hra + conv);
    const pf = Math.round(basic * 0.12);
    const tds = u.salary > 50000 ? Math.round(u.salary * 0.05) : 0;
    const net = u.salary - (pf + tds);

    insertSal.run(
      u.id,
      'November 2026',
      basic,
      hra,
      conv,
      spec,
      u.salary,
      pf,
      0,
      tds,
      0,
      net,
      'Paid',
      '2026-11-28',
      'Bank Transfer (RTGS)',
      `RTGS${Math.floor(100000000 + Math.random() * 900000000)}`
    );
  });
}

console.log('Migration & sample seed executed successfully!');
