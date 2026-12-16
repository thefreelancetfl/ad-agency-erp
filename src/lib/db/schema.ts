import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

// 1. Agency Settings
export const agencySettings = sqliteTable('agency_settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  agencyName: text('agency_name').notNull().default('National Media Advertising Agency'),
  tagline: text('tagline').default('Government Directorate & CBC/DAVP Accredited Agency'),
  address: text('address').default('Plot 42, Zone-1, MP Nagar, Bhopal, MP - 462011'),
  phone: text('phone').default('+91 755 2468000'),
  email: text('email').default('contact@nationalmedia.in'),
  gstNumber: text('gst_number').default('23AAAAA0000A1Z5'),
  panNumber: text('pan_number').default('AAAAA0000A'),
  bankName: text('bank_name').default('State Bank of India'),
  bankAccountNo: text('bank_account_no').default('309812456789'),
  bankIfsc: text('bank_ifsc').default('SBIN0001234'),
  brandName: text('brand_name').default('Ad Agency Software'),
  faviconUrl: text('favicon_url').default(''),
  colorPalette: text('color_palette').default('indigo_violet'),
  logoUrl: text('logo_url').default(''),
  letterheadTemplate: text('letterhead_template').default('modern'),
  letterheadHeaderUrl: text('letterhead_header_url').default(''),
  letterheadFooterUrl: text('letterhead_footer_url').default(''),
  letterheadWatermarkUrl: text('letterhead_watermark_url').default(''),
  letterheadStyle: text('letterhead_style').default('modern_digital'),
  defaultCommissionPct: real('default_commission_pct').default(15.0),
  
  // Granular Super Admin Feature Toggles
  enableWorkOrders: integer('enable_work_orders').default(1),
  enableRoGeneration: integer('enable_ro_generation').default(1),
  enableMakerChecker: integer('enable_maker_checker').default(1),
  enableStaffTracker: integer('enable_staff_tracker').default(1),
  enableBillingModule: integer('enable_billing_module').default(1),
  enableConfidentialExpenses: integer('enable_confidential_expenses').default(1),
  enableMediaMaster: integer('enable_media_master').default(1),
  enableEmailDispatch: integer('enable_email_dispatch').default(1),
  enableUserManagement: integer('enable_user_management').default(1),
  enableHrPayroll: integer('enable_hr_payroll').default(1),
  enableLeaves: integer('enable_leaves').default(1),
  enableAttendance: integer('enable_attendance').default(1),

  // Geofence Office Coordinates
  officeLatitude: real('office_latitude').default(23.2332), // Bhopal Agency Office
  officeLongitude: real('office_longitude').default(77.4343),
  geofenceRadiusMeters: real('geofence_radius_meters').default(200.0),

  emailProvider: text('email_provider').default('mock'),
  smtpHost: text('smtp_host').default(''),
  smtpPort: integer('smtp_port').default(587),
  smtpUser: text('smtp_user').default(''),
  smtpPass: text('smtp_pass').default(''),
  smtpFromEmail: text('smtp_from_email').default(''),
  resendApiKey: text('resend_api_key').default(''),
  r2AccountId: text('r2_account_id').default(''),
  r2AccessKeyId: text('r2_access_key_id').default(''),
  r2SecretAccessKey: text('r2_secret_access_key').default(''),
  r2BucketName: text('r2_bucket_name').default(''),
  r2PublicDomain: text('r2_public_domain').default(''),
  updatedAt: text('updated_at'),
});

// 2. Users (RBAC)
export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull(), // 'super_admin' (MD) | 'operations_manager' (Branch Manager) | 'staff' (Executive) | 'accountant'
  phone: text('phone'),
  designation: text('designation').default('Executive'),
  branch: text('branch').default('Head Office'),
  department: text('department').default('Operations'),
  salary: real('salary').default(35000.0),
  joiningDate: text('joining_date'),
  isActive: integer('is_active').default(1),
  createdAt: text('created_at').notNull(),
});

// 3. Media Master (Newspaper Master Directory)
export const mediaMaster = sqliteTable('media_master', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  newspaperName: text('newspaper_name').notNull(),
  davpCode: text('davp_code').notNull(),
  stateCode: text('state_code').default('MP'),
  edition: text('edition').notNull(),
  district: text('district'),
  language: text('language').notNull().default('Hindi'),
  bookingEmail: text('booking_email').notNull(),
  ccEmails: text('cc_emails'),
  contactNumber: text('contact_number'),
  contactPerson: text('contact_person'),
  defaultAgencyDiscountPct: real('default_agency_discount_pct').default(15.0),
  gstNumber: text('gst_number'),
  isActive: integer('is_active').default(1),
  createdAt: text('created_at'),
});

// 4. Rate Cards
export const rateCards = sqliteTable('rate_cards', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  newspaperId: integer('newspaper_id').notNull().references(() => mediaMaster.id),
  baseRateSqCm: real('base_rate_sq_cm').notNull(),
  colorPremiumPct: real('color_premium_pct').default(25.0),
  frontPagePremiumPct: real('front_page_premium_pct').default(50.0),
  backPagePremiumPct: real('back_page_premium_pct').default(25.0),
  page3PremiumPct: real('page_3_premium_pct').default(25.0),
  effectiveFrom: text('effective_from'),
  updatedAt: text('updated_at'),
});

// 5. Work Orders (Government Work Orders)
export const workOrders = sqliteTable('work_orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  stateCode: text('state_code').notNull().default('MP'),
  deptCode: text('dept_code').notNull().default('DIPR'),
  woNumber: text('wo_number').notNull().unique(), // e.g. WO/MP/DIPR/20261128/01
  departmentName: text('department_name').notNull(),
  subject: text('subject').notNull(),
  targetDate: text('target_date').notNull(),
  widthCm: real('width_cm').notNull(),
  heightCm: real('height_cm').notNull(),
  totalSizeSqCm: real('total_size_sq_cm').notNull(),
  govtGrossBudget: real('govt_gross_budget').default(0.0),
  originalPdfUrl: text('original_pdf_url'),
  status: text('status').default('draft'), // draft, ro_generated, dispatched, proof_pending, billed, completed
  govtInwardDiaryNumber: text('govt_inward_diary_number'), // DIPR/DAVP Inward Diary tracking key
  govtInwardDiaryDate: text('govt_inward_diary_date'),
  notes: text('notes'),
  createdByUserId: integer('created_by_user_id'),
  createdAt: text('created_at').notNull(),
});

// 6. Creatives
export const creatives = sqliteTable('creatives', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  workOrderId: integer('work_order_id').notNull().references(() => workOrders.id),
  language: text('language').notNull(),
  fileType: text('file_type').notNull(),
  fileUrl: text('file_url').notNull(),
  fileName: text('file_name').notNull(),
  fileSize: integer('file_size'),
  createdAt: text('created_at').notNull(),
});

// 7. Run Orders (RO)
export const runOrders = sqliteTable('run_orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  roNumber: text('ro_number').notNull().unique(),
  workOrderId: integer('work_order_id').notNull().references(() => workOrders.id),
  newspaperId: integer('newspaper_id').notNull().references(() => mediaMaster.id),
  position: text('position').default('Inside Page'),
  printType: text('print_type').default('Color'),
  baseRate: real('base_rate').notNull(),
  premiumPct: real('premium_pct').default(0.0),
  effectiveRate: real('effective_rate').notNull(),
  grossAmount: real('gross_amount').notNull(),
  agencyDiscountPct: real('agency_discount_pct').default(15.0),
  discountAmount: real('discount_amount').notNull(),
  netPayable: real('net_payable').notNull(),
  roPdfUrl: text('ro_pdf_url'),
  
  // Dispatch
  emailStatus: text('email_status').default('Draft'),
  emailSentAt: text('email_sent_at'),
  emailDeliveryStatus: text('email_delivery_status').default('Pending'),
  
  // Call Tracking
  callConfirmationStatus: text('call_confirmation_status').default('Pending'), // Pending, Confirmed, No_Answer, Busy
  callConfirmedBy: text('call_confirmed_by'),
  callConfirmedAt: text('call_confirmed_at'),
  callRemarks: text('call_remarks'),

  createdAt: text('created_at').notNull(),
});

// 8. Proof and Billing (Real DAVP Workflow: Print Published + Full Physical Newspaper & Invoice Received)
export const proofAndBilling = sqliteTable('proof_and_billing', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  roId: integer('ro_id').notNull().references(() => runOrders.id),
  workOrderId: integer('work_order_id').notNull().references(() => workOrders.id),
  
  // Step 1: Published confirmation
  isPublished: integer('is_published').default(0),
  publishedDate: text('published_date'),

  // Step 2: Full physical newspaper voucher & original bill received (Fraud Prevention)
  isFullNewspaperReceived: integer('is_full_newspaper_received').default(0),
  voucherCopiesCount: integer('voucher_copies_count').default(2),
  voucherArchiveRef: text('voucher_archive_ref'), // e.g. "Rack B-2 / Folder 14"
  tearSheetUrl: text('tear_sheet_url'),

  // Newspaper bill
  newspaperBillNumber: text('newspaper_bill_number'),
  newspaperBillDate: text('newspaper_bill_date'),
  newspaperBillAmount: real('newspaper_bill_amount'),
  
  // Govt consolidated invoice linkage
  govtBillNumber: text('govt_bill_number'),
  govtBillDate: text('govt_bill_date'),
  govtInwardDiaryNumber: text('govt_inward_diary_number'),
  govtInwardDiaryDate: text('govt_inward_diary_date'),
  paymentStatus: text('payment_status').default('Pending'), // Pending, Verified, Billed_To_Govt, Govt_Paid
  objectionStatus: text('objection_status').default('None'), // None, Raised, Resolved
  objectionRemarks: text('objection_remarks'),
  updatedAt: text('updated_at'),
});

// 9. Confidential Ledger (Encrypted, Super Admin only)
export const confidentialLedger = sqliteTable('confidential_ledger', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  workOrderId: integer('work_order_id').notNull().references(() => workOrders.id),
  expenseTitle: text('expense_title').notNull(),
  descriptionEncrypted: text('description_encrypted').notNull(),
  amountEncrypted: text('amount_encrypted').notNull(),
  paymentMode: text('payment_mode').default('Cash'),
  date: text('date').notNull(),
  createdAt: text('created_at').notNull(),
});

// 10. Login Security & Brute-Force Audit Logs
export const loginSecurityLogs = sqliteTable('login_security_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  ipAddress: text('ip_address').notNull(),
  email: text('email'),
  attemptTime: text('attempt_time').notNull(),
  status: text('status').notNull(), // 'SUCCESS' | 'FAILED_PASSWORD' | 'LOCKED_OUT' | 'HONEYPOT_BOT_BLOCKED'
  userAgent: text('user_agent'),
});

// 11. Attendance & Geofenced Liveliness Punch
export const attendance = sqliteTable('attendance', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id),
  date: text('date').notNull(), // YYYY-MM-DD
  punchInTime: text('punch_in_time'), // HH:mm:ss
  punchOutTime: text('punch_out_time'),
  punchInLatitude: real('punch_in_latitude'),
  punchInLongitude: real('punch_in_longitude'),
  punchInSelfieUrl: text('punch_in_selfie_url'), // base64 or stored URL
  punchInAddress: text('punch_in_address'),
  isInsideGeofence: integer('is_inside_geofence').default(1),
  livelinessPassed: integer('liveliness_passed').default(1),
  workHours: real('work_hours').default(0.0),
  status: text('status').default('Present'), // 'Present', 'Late', 'Half_Day', 'Absent'
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
});

// 12. Employee Leaves & Approvals
export const leaves = sqliteTable('leaves', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id),
  leaveType: text('leave_type').notNull(), // 'Casual Leave', 'Sick Leave', 'Paid Leave', 'Emergency'
  startDate: text('start_date').notNull(),
  endDate: text('end_date').notNull(),
  daysCount: real('days_count').notNull(),
  reason: text('reason').notNull(),
  status: text('status').default('Pending'), // 'Pending', 'Approved', 'Rejected'
  approvedByUserId: integer('approved_by_user_id').references(() => users.id),
  approvedAt: text('approved_at'),
  adminRemarks: text('admin_remarks'),
  createdAt: text('created_at').notNull(),
});

// 13. Payroll & Monthly Salaries
export const salaries = sqliteTable('salaries', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id),
  month: text('month').notNull(), // e.g. "November 2026"
  basicSalary: real('basic_salary').notNull(),
  hra: real('hra').default(0.0),
  conveyance: real('conveyance').default(0.0),
  specialAllowance: real('special_allowance').default(0.0),
  totalGross: real('total_gross').notNull(),
  pfDeduction: real('pf_deduction').default(0.0),
  esiDeduction: real('esi_deduction').default(0.0),
  tdsDeduction: real('tds_deduction').default(0.0),
  leavesDeduction: real('leaves_deduction').default(0.0),
  netPayable: real('net_payable').notNull(),
  paymentStatus: text('payment_status').default('Pending'), // 'Pending', 'Paid', 'Processing'
  paidDate: text('paid_date'),
  paymentMode: text('payment_mode').default('Bank Transfer / RTGS'),
  transactionRef: text('transaction_ref'),
  createdAt: text('created_at').notNull(),
});

// 14. Isolated Biometric Selfies (60-day TTL, keeps attendance table lightweight)
export const attendanceSelfies = sqliteTable('attendance_selfies', {
  id: text('id').primaryKey(),
  attendanceId: integer('attendance_id').references(() => attendance.id),
  imageData: text('image_data').notNull(),
  expiresAt: text('expires_at').notNull(),
  createdAt: text('created_at').notNull(),
});

// 15. Uploaded Files (Sanction PDFs, Creatives, Tear Sheets when R2 is unbound)
export const uploadedFiles = sqliteTable('uploaded_files', {
  id: text('id').primaryKey(),
  subDir: text('sub_dir').default('general'),
  fileName: text('file_name').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  base64Data: text('base64_data').notNull(),
  uploadedByUserId: integer('uploaded_by_user_id'),
  createdAt: text('created_at').notNull(),
});
