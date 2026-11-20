// scripts/e2e-test.mjs
// Real-world End-to-End Test for Government Advertising Agency SaaS

const BASE_URL = 'http://localhost:7001';

const CREDENTIALS = {
  super_admin: { email: 'admin@rashtramedia.in', password: 'Admin@123' },
  operations_manager: { email: 'manager@rashtramedia.in', password: 'Manager@123' },
  staff: { email: 'staff@rashtramedia.in', password: 'Staff@123' },
  accountant: { email: 'accounts@rashtramedia.in', password: 'Accounts@123' },
};

async function login(email, password) {
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Login failed for ${email}: ${data.error}`);
  
  // Extract cookie from set-cookie header
  const rawCookie = res.headers.get('set-cookie');
  const match = rawCookie ? rawCookie.match(/auth_session=[^;]+/) : null;
  return {
    cookie: match ? match[0] : '',
    user: data.user,
  };
}

async function runTests() {
  console.log('====================================================');
  console.log('🚀 STARTING REAL-WORLD MULTI-ROLE E2E VERIFICATION');
  console.log('====================================================\n');

  let passedCount = 0;
  let totalCount = 0;

  function assert(condition, testName) {
    totalCount++;
    if (condition) {
      console.log(`  ✅ [PASS] ${testName}`);
      passedCount++;
    } else {
      console.error(`  ❌ [FAIL] ${testName}`);
    }
  }

  // 1. Authenticate all 4 real user personas
  console.log('--- PERSONA AUTHENTICATION ---');
  const sessions = {};
  for (const [role, creds] of Object.entries(CREDENTIALS)) {
    const session = await login(creds.email, creds.password);
    sessions[role] = session;
    assert(!!session.cookie, `Authenticated ${role} (${creds.email}) with live session cookie`);
  }

  // Test 1: Super Admin Access & Financial Decryption
  console.log('\n--- TEST SUITE 1: SUPER ADMIN (FULL ACCESS) ---');
  {
    const res = await fetch(`${BASE_URL}/api/confidential`, {
      headers: { Cookie: sessions.super_admin.cookie },
    });
    assert(res.status === 200, 'Super admin accesses AES-256 confidential ledger (200 OK)');
    const data = await res.json();
    assert(typeof data.summary?.realNetProfit === 'number', `Super admin gets decrypted realNetProfit: ₹${data.summary?.realNetProfit}`);
    assert(Array.isArray(data.expenses), `Decrypted expense records present: ${data.expenses?.length || 0} records`);
  }

  // Test 2: Role Restrictions (Confidential Ledger Access Forbidden for others)
  console.log('\n--- TEST SUITE 2: RBAC ENFORCEMENT ON SENSITIVE LEDGER ---');
  for (const role of ['operations_manager', 'staff', 'accountant']) {
    const res = await fetch(`${BASE_URL}/api/confidential`, {
      headers: { Cookie: sessions[role].cookie },
    });
    assert(res.status === 403, `Role '${role}' is blocked from confidential ledger (403 Forbidden)`);
  }

  // Test 3: Operations Manager Workflow (Govt WO Intake & RO Issuance)
  console.log('\n--- TEST SUITE 3: OPERATIONS MANAGER (GOVT INWARD & RO OUTWARD) ---');
  let newWoId = null;
  const woNumber = `DIPR/MP/2026/TEST_${Date.now().toString().slice(-4)}`;
  {
    // Step 3A: Intake new Work Order from Govt
    const createWoRes = await fetch(`${BASE_URL}/api/work-orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: sessions.operations_manager.cookie,
      },
      body: JSON.stringify({
        woNumber,
        stateCode: 'MP',
        deptCode: 'DIPR',
        departmentName: 'Directorate of Information & Public Relations, MP',
        subject: 'Real-world E2E Automation Verification',
        targetDate: '2026-11-28',
        widthCm: 16,
        heightCm: 25,
        totalSizeSqCm: 400,
        govtGrossBudget: '300000',
        notes: 'Strict physical newspaper hardcopy verification required.',
        creatives: [
          { language: 'Hindi', fileType: 'PDF', fileName: 'ad_hindi.pdf', fileUrl: '/uploads/ad_hindi.pdf' },
          { language: 'English', fileType: 'PDF', fileName: 'ad_eng.pdf', fileUrl: '/uploads/ad_eng.pdf' },
        ],
      }),
    });
    assert(createWoRes.status === 200, `Operations manager intakes new Govt Work Order '${woNumber}'`);
    const woData = await createWoRes.json();
    newWoId = woData.workOrderId;
    assert(newWoId > 0, `Created Work Order ID: ${newWoId}`);

    // Step 3B: Issue 2 Agency Release Orders (RO) to Newspapers
    const createRoRes = await fetch(`${BASE_URL}/api/ros`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: sessions.operations_manager.cookie,
      },
      body: JSON.stringify({
        workOrderId: newWoId,
        items: [
          { newspaperId: 1, position: 'Inside Page', printType: 'Color', customRate: 150 },
          { newspaperId: 2, position: 'Front Page', printType: 'Color', customRate: 130 },
        ],
      }),
    });
    assert(createRoRes.status === 200, 'Operations manager issues 2 Agency ROs to newspapers (Dainik Bhaskar & Patrika)');
    const roData = await createRoRes.json();
    assert(roData.ros?.length === 2, `Issued count is 2 (ROs: ${roData.ros?.map(r => r.roNumber).join(', ')})`);

    // Step 3C: Maker-Checker Email Dispatch Simulation
    const getRosRes = await fetch(`${BASE_URL}/api/ros`, {
      headers: { Cookie: sessions.operations_manager.cookie },
    });
    const allRos = await getRosRes.json();
    const targetRos = allRos.runOrders.filter(r => r.workOrderId === newWoId);
    assert(targetRos.length === 2, `Found ${targetRos.length} ROs ready for Maker-Checker dispatch`);

    const dispatchRes = await fetch(`${BASE_URL}/api/emails/dispatch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: sessions.operations_manager.cookie,
      },
      body: JSON.stringify({ roIds: targetRos.map(r => r.id) }),
    });
    assert(dispatchRes.status === 200, 'Maker-Checker authorizes batch email dispatch to newspapers');
  }

  // Test 4: Staff Executive Workflow (Calls & Physical Hardcopy Newspaper Reception)
  console.log('\n--- TEST SUITE 4: FIELD STAFF (CALL TRACKER & 2-STEP HARDCOPY VOUCHER) ---');
  {
    // Step 4A: Check Staff view of billing records
    const billRes = await fetch(`${BASE_URL}/api/billing`, {
      headers: { Cookie: sessions.staff.cookie },
    });
    assert(billRes.status === 200, 'Staff accesses tracking & physical voucher records');
    const billData = await billRes.json();
    const ourRecord = billData.billingRecords.find(b => b.workOrderId === newWoId);
    assert(!!ourRecord, `Staff finds new release record for WO #${woNumber}`);

    // Step 4B: Staff updates call confirmation
    const callUpdateRes = await fetch(`${BASE_URL}/api/ros/${ourRecord.roId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Cookie: sessions.staff.cookie,
      },
      body: JSON.stringify({ callConfirmationStatus: 'Confirmed' }),
    });
    assert(callUpdateRes.status === 200, 'Staff records phone confirmation with newspaper advertisement manager');

    // Step 4C: Step 1 - Mark Published in Print
    const pubRes = await fetch(`${BASE_URL}/api/billing`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: sessions.staff.cookie,
      },
      body: JSON.stringify({
        id: ourRecord.id,
        isPublished: 1,
        publishedDate: '2026-11-28',
      }),
    });
    assert(pubRes.status === 200, 'Staff Step 1: Confirmed ad published in morning print edition');

    // Step 4D: Step 2 - Full Physical Newspaper Hardcopy Received (Anti-Fraud)
    const voucherRes = await fetch(`${BASE_URL}/api/billing`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: sessions.staff.cookie,
      },
      body: JSON.stringify({
        id: ourRecord.id,
        isPublished: 1,
        isFullNewspaperReceived: 1,
        voucherCopiesCount: 2,
        voucherArchiveRef: 'Rack B-1 / Box 09',
        newspaperBillNumber: 'DB/NOV/2026/891',
        newspaperBillDate: '2026-11-28',
        newspaperBillAmount: 51000,
        paymentStatus: 'Verified',
      }),
    });
    assert(voucherRes.status === 200, 'Staff Step 2: Physical hardcopy full newspapers (2 copies) received & archived in Rack B-1');
  }

  // Test 5: Accountant Workflow (Work-Order Based Govt Invoicing & Objection Logging)
  console.log('\n--- TEST SUITE 5: ACCOUNTANT (ORDER-BASED BILLING & OBJECTIONS) ---');
  {
    const billRes = await fetch(`${BASE_URL}/api/billing`, {
      headers: { Cookie: sessions.accountant.cookie },
    });
    assert(billRes.status === 200, 'Accountant fetches billing overview');
    const billData = await billRes.json();
    const verifiedRecord = billData.billingRecords.find(b => b.workOrderId === newWoId && b.isFullNewspaperReceived === 1);
    assert(!!verifiedRecord, 'Accountant verifies physical voucher is in hand before billing government');

    // Objection Logging test
    const objRes = await fetch(`${BASE_URL}/api/billing`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: sessions.accountant.cookie,
      },
      body: JSON.stringify({
        id: verifiedRecord.id,
        objectionStatus: 'Resolved',
        objectionRemarks: 'Verified full physical masthead and date stamp with department auditor.',
      }),
    });
    assert(objRes.status === 200, 'Accountant successfully logs / resolves department objection status');
  }

  // Test 6: Verify Dashboard Statistics & Responsive Calculations
  console.log('\n--- TEST SUITE 6: DASHBOARD AGGREGATIONS ---');
  {
    const statsRes = await fetch(`${BASE_URL}/api/dashboard/stats`, {
      headers: { Cookie: sessions.super_admin.cookie },
    });
    assert(statsRes.status === 200, 'Super admin fetches live dashboard stats');
    const stats = await statsRes.json();
    assert(stats.counts.totalWorkOrders >= 2, `Total Work Orders count: ${stats.counts.totalWorkOrders}`);
    assert(stats.counts.totalRos >= 5, `Total Agency ROs count: ${stats.counts.totalRos}`);
    assert(stats.financials.realNetProfit > 0, `Real Net Profit is computed: ₹${stats.financials.realNetProfit}`);
  }

  console.log('\n====================================================');
  console.log(`🏁 E2E VERIFICATION COMPLETE: ${passedCount} / ${totalCount} PASSED`);
  console.log('====================================================');

  if (passedCount === totalCount) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal E2E test failure:', err);
  process.exit(1);
});
