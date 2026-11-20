import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

// 1. Agency Settings
export const agencySettings = sqliteTable('agency_settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  agencyName: text('agency_name').notNull().default('राष्ट्र मीडिया एजेंसी (Rashtra Media Agency)'),
  tagline: text('tagline').default('Government & Commercial Advertising ERP'),
  address: text('address').default('104, प्रेस काम्प्लेक्स, महाराणा प्रताप नगर, भोपाल (म.प्र.) - 462011'),
  phone: text('phone').default('+91 98260 00000'),
  email: text('email').default('info@rashtramedia.in'),
  gstNumber: text('gst_number').default('23AAAAA0000A1Z5'),
  panNumber: text('pan_number').default('AAAAA0000A'),
  bankName: text('bank_name').default('State Bank of India'),
  bankAccountNo: text('bank_account_no').default('38947291038'),
  bankIfsc: text('bank_ifsc').default('SBIN0001234'),
  logoUrl: text('logo_url').default(''),
  letterheadTemplate: text('letterhead_template').default('modern'), // modern, classic, minimal
  defaultCommissionPct: real('default_commission_pct').default(15.0),
  
  // Confidential Expenses Module Flag
  enableConfidentialExpenses: integer('enable_confidential_expenses').default(1),

  // Pluggable Email Configuration
  emailProvider: text('email_provider').default('mock'), // 'smtp', 'resend', 'brevo', 'mock'
  smtpHost: text('smtp_host').default(''),
  smtpPort: integer('smtp_port').default(587),
  smtpUser: text('smtp_user').default(''),
  smtpPass: text('smtp_pass').default(''),
  smtpFromEmail: text('smtp_from_email').default(''),
  resendApiKey: text('resend_api_key').default(''),

  // Pluggable Cloudflare R2 / S3 File Storage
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
  role: text('role').notNull(), // 'super_admin' | 'operations_manager' | 'staff' | 'accountant'
  phone: text('phone'),
  isActive: integer('is_active').default(1),
  createdAt: text('created_at').notNull(),
});

// 3. Media Master (Newspaper Master Directory)
export const mediaMaster = sqliteTable('media_master', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  newspaperName: text('newspaper_name').notNull(),
  davpCode: text('davp_code').notNull(),
  stateCode: text('state_code').default('MP'),
  edition: text('edition').notNull(), // District, State, Dak, Metro
  district: text('district'),
  language: text('language').notNull().default('Hindi'), // Hindi, English, Urdu, etc.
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
  baseRateSqCm: real('base_rate_sq_cm').notNull(), // Rate in Rs. per sq. cm
  colorPremiumPct: real('color_premium_pct').default(25.0), // e.g. 25% extra for color
  frontPagePremiumPct: real('front_page_premium_pct').default(50.0), // 50% extra for front page
  backPagePremiumPct: real('back_page_premium_pct').default(25.0),
  page3PremiumPct: real('page_3_premium_pct').default(25.0),
  effectiveFrom: text('effective_from'),
  updatedAt: text('updated_at'),
});

// 5. Work Orders (Government Work Orders)
export const workOrders = sqliteTable('work_orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  woNumber: text('wo_number').notNull().unique(), // e.g. DIPR/2026/8941
  departmentName: text('department_name').notNull(), // e.g. Directorate of Information & PR
  subject: text('subject').notNull(),
  targetDate: text('target_date').notNull(), // Publication date (YYYY-MM-DD)
  widthCm: real('width_cm').notNull(),
  heightCm: real('height_cm').notNull(),
  totalSizeSqCm: real('total_size_sq_cm').notNull(),
  govtGrossBudget: real('govt_gross_budget').default(0.0),
  originalPdfUrl: text('original_pdf_url'),
  status: text('status').default('draft'), // draft, ro_generated, dispatched, proof_pending, billed, completed
  notes: text('notes'),
  createdByUserId: integer('created_by_user_id'),
  createdAt: text('created_at').notNull(),
});

// 6. Creatives
export const creatives = sqliteTable('creatives', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  workOrderId: integer('work_order_id').notNull().references(() => workOrders.id),
  language: text('language').notNull(), // 'Hindi', 'English', 'Urdu', etc.
  fileType: text('file_type').notNull(), // 'CDR', 'PDF', 'JPG', 'PNG'
  fileUrl: text('file_url').notNull(),
  fileName: text('file_name').notNull(),
  fileSize: integer('file_size'),
  createdAt: text('created_at').notNull(),
});

// 7. Run Orders (RO)
export const runOrders = sqliteTable('run_orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  roNumber: text('ro_number').notNull().unique(), // e.g. RO-2026-0001
  workOrderId: integer('work_order_id').notNull().references(() => workOrders.id),
  newspaperId: integer('newspaper_id').notNull().references(() => mediaMaster.id),
  position: text('position').default('Any / Inside Page'), // Front Page, Back Page, Page 3, Any / Inside Page
  printType: text('print_type').default('Color'), // Color, B&W
  baseRate: real('base_rate').notNull(),
  premiumPct: real('premium_pct').default(0.0),
  effectiveRate: real('effective_rate').notNull(),
  grossAmount: real('gross_amount').notNull(),
  agencyDiscountPct: real('agency_discount_pct').default(15.0),
  discountAmount: real('discount_amount').notNull(),
  netPayable: real('net_payable').notNull(),
  roPdfUrl: text('ro_pdf_url'),
  
  // Dispatch / Email tracking
  emailStatus: text('email_status').default('Draft'), // Draft, Queued, Sent, Failed
  emailSentAt: text('email_sent_at'),
  emailDeliveryStatus: text('email_delivery_status').default('Pending'), // Pending, Delivered, Opened, Bounced
  
  // Staff Call Confirmation
  callConfirmationStatus: text('call_confirmation_status').default('Pending'), // Pending, Confirmed, Not Reachable, Rejected
  callConfirmedBy: text('call_confirmed_by'),
  callConfirmedAt: text('call_confirmed_at'),
  callRemarks: text('call_remarks'),

  createdAt: text('created_at').notNull(),
});

// 8. Proof and Billing (Tear sheet cuttings & bills)
export const proofAndBilling = sqliteTable('proof_and_billing', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  roId: integer('ro_id').notNull().references(() => runOrders.id),
  workOrderId: integer('work_order_id').notNull().references(() => workOrders.id),
  tearSheetUrl: text('tear_sheet_url'),
  newspaperBillNumber: text('newspaper_bill_number'),
  newspaperBillDate: text('newspaper_bill_date'),
  newspaperBillAmount: real('newspaper_bill_amount'),
  govtBillNumber: text('govt_bill_number'),
  govtBillDate: text('govt_bill_date'),
  paymentStatus: text('payment_status').default('Pending'), // Pending, Verified, Submitted_To_Govt, Govt_Paid, Paid_To_Paper
  objectionStatus: text('objection_status').default('None'), // None, Raised, Resolved
  objectionRemarks: text('objection_remarks'),
  updatedAt: text('updated_at'),
});

// 9. Confidential Ledger (Encrypted fields, Super Admin only)
export const confidentialLedger = sqliteTable('confidential_ledger', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  workOrderId: integer('work_order_id').notNull().references(() => workOrders.id),
  expenseTitle: text('expense_title').notNull(),
  descriptionEncrypted: text('description_encrypted').notNull(),
  amountEncrypted: text('amount_encrypted').notNull(),
  paymentMode: text('payment_mode').default('Cash'), // Cash, Self Cheque, Online, Other
  date: text('date').notNull(),
  createdAt: text('created_at').notNull(),
});
