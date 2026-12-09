// Automated Verification for Instant Phase Gating, Login DB Verification & PDF Generation
const BASE_URL = 'http://localhost:5000';

async function runTests() {
  console.log('🧪 STARTING INSTANT PHASE GATING & DYNAMIC DATA VERIFICATION...\n');

  // 1. Admin Login
  console.log('1. Authenticating Admin...');
  const adminRes = await fetch(`${BASE_URL}/api/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@codinggita.com', password: 'password123' })
  });
  const adminData = await adminRes.json();
  if (!adminData.token) {
    throw new Error('Admin login failed: ' + JSON.stringify(adminData));
  }
  const adminToken = adminData.token;
  console.log('✅ Admin Authenticated successfully.\n');

  // Helper to toggle phase
  async function togglePhase(phaseKey, value) {
    const res = await fetch(`${BASE_URL}/api/admin/phases/toggle`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({ phaseKey, value, reason: `Automated test toggle ${phaseKey}=${value}` })
    });
    const data = await res.json();
    if (!data.success) throw new Error(`Toggle ${phaseKey} failed: ${JSON.stringify(data)}`);
    return data.phases;
  }

  // Helper to student login
  async function studentLogin(teamId, email, password) {
    return fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teamId, email, password })
    });
  }

  // TEST 1: Team Log In Toggle Gate
  console.log('--- TEST 1: Team Log In Phase Gate ---');
  console.log('Action: Turning Team Log In (registrationsOpen) -> OFF');
  await togglePhase('registrationsOpen', false);

  console.log('Attempting login with valid credentials while closed...');
  const closedLoginRes = await studentLogin('PR-2026-042', 'alex.leader@codinggita.com', 'password123');
  const closedLoginData = await closedLoginRes.json();
  console.log('Response Status:', closedLoginRes.status, closedLoginData);
  if (closedLoginRes.status !== 403 || closedLoginData.error !== 'LOGIN_CLOSED') {
    throw new Error(`Expected 403 LOGIN_CLOSED but got ${closedLoginRes.status} ${JSON.stringify(closedLoginData)}`);
  }
  console.log('✅ PASS: Login rejected immediately when Team Log In is OFF.\n');

  console.log('Action: Turning Team Log In (registrationsOpen) -> ON');
  await togglePhase('registrationsOpen', true);

  console.log('Attempting login with NON-EXISTENT member email...');
  const fakeMemberRes = await studentLogin('PR-2026-042', 'fake.student@codinggita.com', 'password123');
  const fakeMemberData = await fakeMemberRes.json();
  console.log('Response Status:', fakeMemberRes.status, fakeMemberData.error);
  if (fakeMemberRes.status !== 401 || fakeMemberData.error !== 'MEMBER_NOT_FOUND') {
    throw new Error(`Expected 401 MEMBER_NOT_FOUND but got ${fakeMemberRes.status}`);
  }
  console.log('✅ PASS: Non-roster member strictly rejected by database check.\n');

  console.log('Attempting login with INCORRECT password...');
  const wrongPassRes = await studentLogin('PR-2026-042', 'alex.leader@codinggita.com', 'wrongpassword');
  const wrongPassData = await wrongPassRes.json();
  console.log('Response Status:', wrongPassRes.status, wrongPassData.error);
  if (wrongPassRes.status !== 401 || wrongPassData.error !== 'INVALID_CREDENTIALS') {
    throw new Error(`Expected 401 INVALID_CREDENTIALS but got ${wrongPassRes.status}`);
  }
  console.log('✅ PASS: Incorrect password strictly rejected.\n');

  console.log('Attempting login with VALID credentials...');
  const validLoginRes = await studentLogin('PR-2026-042', 'alex.leader@codinggita.com', 'password123');
  const validLoginData = await validLoginRes.json();
  if (validLoginRes.status !== 200 || !validLoginData.token) {
    throw new Error(`Expected 200 with token but got ${validLoginRes.status} ${JSON.stringify(validLoginData)}`);
  }
  const studentToken = validLoginData.token;
  console.log(`✅ PASS: Team Log In granted for ${validLoginData.member.name} (${validLoginData.team.teamName}).\n`);

  // TEST 2: PDF Generation Gating & Dossier Download
  console.log('--- TEST 2: PDF Generation (certificatesEnabled) Phase Gate ---');
  
  // First ensure submission is locked for PR-2026-042 so receipt can be generated
  console.log('Locking submission for PR-2026-042...');
  await togglePhase('submissionPortalUnlocked', true);
  await fetch(`${BASE_URL}/api/submission/final-lock`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      figmaUrl: 'https://figma.com/@codinggita/pixelrush-042',
      githubUrl: 'https://github.com/codinggita/pixelrush-042',
      deployUrl: 'https://pixelrush-042.vercel.app',
      notes: 'Production-ready responsive hackathon web platform with real-time sockets.'
    })
  });

  console.log('Action: Turning Pdf Generation (certificatesEnabled) -> OFF');
  await togglePhase('certificatesEnabled', false);

  console.log('Checking GET /api/submission/current for pdfEnabled status...');
  const subCurrentRes = await fetch(`${BASE_URL}/api/submission/current`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const subCurrentData = await subCurrentRes.json();
  console.log('pdfEnabled value:', subCurrentData.pdfEnabled);
  if (subCurrentData.pdfEnabled !== false) {
    throw new Error(`Expected pdfEnabled: false when toggle is OFF, got ${subCurrentData.pdfEnabled}`);
  }

  console.log('Attempting to download submission PDF receipt while Pdf Generation is OFF...');
  const receiptOffRes = await fetch(`${BASE_URL}/api/submission/receipt`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const receiptOffData = await receiptOffRes.json();
  console.log('Receipt Response Status:', receiptOffRes.status, receiptOffData);
  if (receiptOffRes.status !== 403 || receiptOffData.error !== 'PDF_GENERATION_DISABLED') {
    throw new Error(`Expected 403 PDF_GENERATION_DISABLED, got ${receiptOffRes.status} ${JSON.stringify(receiptOffData)}`);
  }
  console.log('✅ PASS: PDF Receipt download immediately blocked with 403 when toggle is OFF.\n');

  console.log('Action: Turning Pdf Generation (certificatesEnabled) -> ON');
  await togglePhase('certificatesEnabled', true);

  console.log('Checking GET /api/submission/current for pdfEnabled status...');
  const subCurrentOnRes = await fetch(`${BASE_URL}/api/submission/current`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const subCurrentOnData = await subCurrentOnRes.json();
  console.log('pdfEnabled value:', subCurrentOnData.pdfEnabled);
  if (subCurrentOnData.pdfEnabled !== true) {
    throw new Error(`Expected pdfEnabled: true when toggle is ON, got ${subCurrentOnData.pdfEnabled}`);
  }

  console.log('Attempting to download submission PDF receipt while Pdf Generation is ON...');
  const receiptOnRes = await fetch(`${BASE_URL}/api/submission/receipt`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  console.log('Receipt Response Status:', receiptOnRes.status);
  console.log('Content-Type Header:', receiptOnRes.headers.get('content-type'));
  console.log('Content-Disposition:', receiptOnRes.headers.get('content-disposition'));
  
  if (receiptOnRes.status !== 200 || !receiptOnRes.headers.get('content-type')?.includes('application/pdf')) {
    throw new Error(`Expected 200 application/pdf, got ${receiptOnRes.status}`);
  }

  const pdfBuffer = await receiptOnRes.arrayBuffer();
  const pdfHeader = Buffer.from(pdfBuffer.slice(0, 5)).toString();
  console.log('PDF Header bytes:', pdfHeader);
  console.log(`PDF Document Size: ${pdfBuffer.byteLength} bytes`);
  if (!pdfHeader.startsWith('%PDF-')) {
    throw new Error('Downloaded receipt is not a valid PDF file');
  }
  console.log('✅ PASS: Best publication-grade PDF Dossier generated and downloaded successfully!\n');

  console.log('🎉 ALL TESTS PASSED SUCCESSFULLY! Instant phase gating, strict DB verification, and dynamic PDF generation are 100% verified.');
}

runTests().catch(err => {
  console.error('❌ TEST FAILED:', err);
  process.exit(1);
});
