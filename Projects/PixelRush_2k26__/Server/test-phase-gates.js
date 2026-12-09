import assert from 'node:assert';

const BASE_URL = 'http://localhost:5000/api';

async function runPhaseGatesTest() {
  console.log('=== STARTING PHASE GATES AUTOMATED VERIFICATION ===\n');

  // 1. Admin Login to get token for toggling
  console.log('1. Authenticating Admin...');
  const adminLoginRes = await fetch(`${BASE_URL}/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@codinggita.com', password: 'password123' })
  });
  assert.strictEqual(adminLoginRes.status, 200, 'Admin login failed');
  const adminData = await adminLoginRes.json();
  const adminToken = adminData.token;
  console.log('✅ Admin authenticated.\n');

  // Helper to toggle phase
  async function setPhase(phaseKey, value) {
    const res = await fetch(`${BASE_URL}/admin/phases/toggle`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        phaseKey,
        value,
        reason: `Automated test gate check: ${phaseKey}=${value}`
      })
    });
    assert.strictEqual(res.status, 200, `Failed to toggle phase ${phaseKey}`);
    return (await res.json()).phases;
  }

  // 2. Test Public Phase Status endpoint
  console.log('2. Testing Public Phase Status (/api/phases/status)...');
  const pubStatusRes = await fetch(`${BASE_URL}/phases/status`);
  assert.strictEqual(pubStatusRes.status, 200);
  const pubStatus = await pubStatusRes.json();
  assert.ok(pubStatus.registrationsOpen !== undefined, 'registrationsOpen missing');
  assert.ok(pubStatus.problemStatementsReleased !== undefined, 'problemStatementsReleased missing');
  assert.ok(pubStatus.submissionPortalUnlocked !== undefined, 'submissionPortalUnlocked missing');
  assert.ok(pubStatus.round1Active !== undefined, 'round1Active missing');
  assert.ok(pubStatus.certificatesEnabled !== undefined, 'certificatesEnabled missing');
  console.log('✅ Public phase status retrieved successfully.\n');

  // 3. Test Registration Toggle = Student Login Gate
  console.log('3. Testing Registration Toggle as Login Gate...');
  // First toggle registrationsOpen to false
  await setPhase('registrationsOpen', false);

  // Student login attempt when closed
  const closedLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      teamId: 'PR-2026-042',
      email: 'alex.leader@codinggita.com',
      password: 'password123'
    })
  });
  assert.strictEqual(closedLoginRes.status, 403, 'Login when registration closed must return 403');
  const closedLoginJson = await closedLoginRes.json();
  assert.strictEqual(closedLoginJson.error, 'REGISTRATION_CLOSED');
  assert.ok(closedLoginJson.message.includes('not yet open'), 'Message must indicate login not open');
  console.log('✅ Closed registration correctly rejected student login with 403 REGISTRATION_CLOSED.');

  // Verify mentor & admin can still log in even when registration is closed
  const mentorCheckRes = await fetch(`${BASE_URL}/mentor/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'devang.mentor@codinggita.com', password: 'password123' })
  });
  assert.strictEqual(mentorCheckRes.status, 200, 'Mentor login must NOT be blocked by student registration toggle');
  const mentorToken = (await mentorCheckRes.json()).token;
  console.log('✅ Mentor login succeeds independently while registration is closed.');

  // Toggle registrationsOpen to true
  await setPhase('registrationsOpen', true);
  const openLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      teamId: 'PR-2026-042',
      email: 'alex.leader@codinggita.com',
      password: 'password123'
    })
  });
  assert.strictEqual(openLoginRes.status, 200, 'Student login should succeed when registration is open');
  const studentData = await openLoginRes.json();
  const studentToken = studentData.token;
  console.log('✅ Open registration correctly allows student login with token.\n');

  // 4. Test Problem Statements Gate (LOCKED vs RELEASED)
  console.log('4. Testing Problem Statements Gate...');
  await setPhase('problemStatementsReleased', false);

  const psLockedRes = await fetch(`${BASE_URL}/problem-statements`);
  assert.strictEqual(psLockedRes.status, 200);
  const psLockedJson = await psLockedRes.json();
  assert.strictEqual(psLockedJson.isReleased, false, 'isReleased must be false when locked');
  assert.strictEqual(psLockedJson.statements.length, 0, 'Statements list must be empty when locked');

  const psSelectLockedRes = await fetch(`${BASE_URL}/team/select-problem-statement`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`
    },
    body: JSON.stringify({ problemId: 'PS-01' })
  });
  assert.strictEqual(psSelectLockedRes.status, 403, 'Selecting when PS locked must return 403');
  const psSelectLockedJson = await psSelectLockedRes.json();
  assert.strictEqual(psSelectLockedJson.error, 'PHASE_LOCKED');
  console.log('✅ Problem statements gate correctly prevents viewing and selection when LOCKED.');

  // Restore problemStatementsReleased
  await setPhase('problemStatementsReleased', true);
  const psOpenRes = await fetch(`${BASE_URL}/problem-statements`);
  const psOpenJson = await psOpenRes.json();
  assert.strictEqual(psOpenJson.isReleased, true);
  assert.ok(psOpenJson.statements.length > 0, 'Problem statements should be visible when released');
  console.log(`✅ Problem statements gate allows viewing (${psOpenJson.statements.length} statements) when RELEASED.\n`);

  // 5. Test Submission Portal Gate (OPEN vs CLOSED)
  console.log('5. Testing Submission Portal Gate...');
  await setPhase('submissionPortalUnlocked', false);

  const draftLockedRes = await fetch(`${BASE_URL}/submission/save-draft`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      figmaUrl: 'https://figma.com/@test',
      githubUrl: 'https://github.com/@test',
      deployUrl: '',
      notes: 'Test draft'
    })
  });
  assert.strictEqual(draftLockedRes.status, 403, 'Save draft must return 403 when submission portal is closed');
  const draftLockedJson = await draftLockedRes.json();
  assert.strictEqual(draftLockedJson.error, 'SUBMISSION_PORTAL_LOCKED');

  const lockLockedRes = await fetch(`${BASE_URL}/submission/final-lock`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      figmaUrl: 'https://figma.com/@test',
      githubUrl: 'https://github.com/@test',
      deployUrl: '',
      notes: 'Test lock'
    })
  });
  assert.strictEqual(lockLockedRes.status, 403, 'Final lock must return 403 when submission portal is closed');
  const lockLockedJson = await lockLockedRes.json();
  assert.strictEqual(lockLockedJson.error, 'SUBMISSION_PORTAL_LOCKED');
  console.log('✅ Submission portal gate rejects draft & lock with 403 SUBMISSION_PORTAL_LOCKED when CLOSED.');

  // Restore submission portal
  await setPhase('submissionPortalUnlocked', true);
  console.log('✅ Submission portal restored to OPEN.\n');

  // 6. Test Evaluation Rounds (Round 1/2/3 Active Gate)
  console.log('6. Testing Mentor Evaluation Round Gates (Round 2)...');
  // Ensure round2 on PR-2026-004 is unlocked
  await fetch(`${BASE_URL}/admin/evaluations/unlock-round`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      teamId: 'PR-2026-004',
      roundKey: 'round2',
      reason: 'Automated test suite round reset'
    })
  });

  // Lock Round 2
  await setPhase('round2Active', false);

  const mentorDraftR2Closed = await fetch(`${BASE_URL}/mentor/evaluate/PR-2026-004/draft`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${mentorToken}`
    },
    body: JSON.stringify({
      roundNumber: 2,
      scores: {
        codeQualityStructure: 20,
        coreLogicIntegration: 20,
        gitHygieneCommits: 15,
        midwayProgressFeasibility: 20
      },
      notes: 'Trying to score inactive round 2'
    })
  });
  assert.strictEqual(mentorDraftR2Closed.status, 403, 'Scoring closed round 2 must return 403');
  const r2Json = await mentorDraftR2Closed.json();
  assert.strictEqual(r2Json.error, 'ROUND_INACTIVE');
  console.log('✅ Round 2 evaluation rejection verified (403 ROUND_INACTIVE).');

  // Re-open Round 2
  await setPhase('round2Active', true);
  const mentorDraftR2Open = await fetch(`${BASE_URL}/mentor/evaluate/PR-2026-004/draft`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${mentorToken}`
    },
    body: JSON.stringify({
      roundNumber: 2,
      scores: {
        codeQualityStructure: 25,
        coreLogicIntegration: 20,
        gitHygieneCommits: 15,
        midwayProgressFeasibility: 20
      },
      notes: 'Scoring active round 2'
    })
  });
  const r2OpenJson = await mentorDraftR2Open.json();
  if (mentorDraftR2Open.status !== 200) {
    console.error('Draft error response:', r2OpenJson);
  }
  assert.strictEqual(mentorDraftR2Open.status, 200, 'Draft submission for open round 2 should succeed');
  console.log('✅ Round 2 evaluation accepted when active.\n');

  // 7. Test PDF Generation (Certificates: GENERATED vs PENDING)
  console.log('7. Testing PDF Certificate Generation Gate...');
  await setPhase('certificatesEnabled', false);

  const certPendingRes = await fetch(`${BASE_URL}/certificates/PR-2026-042`);
  assert.strictEqual(certPendingRes.status, 403, 'Certificates download when pending must return 403');
  const certPendingJson = await certPendingRes.json();
  assert.strictEqual(certPendingJson.error, 'CERTIFICATES_PENDING');
  assert.ok(certPendingJson.message.includes('not yet available'), 'Must state not yet available');
  console.log('✅ Pending certificates correctly return 403 CERTIFICATES_PENDING ("not yet available").');

  // Toggle certificates to GENERATED / enabled
  await setPhase('certificatesEnabled', true);
  const certGenRes = await fetch(`${BASE_URL}/certificates/PR-2026-042`);
  assert.strictEqual(certGenRes.status, 200, 'Certificates download when enabled must return 200');
  assert.strictEqual(certGenRes.headers.get('content-type'), 'application/pdf');
  const certBuffer = await certGenRes.arrayBuffer();
  const pdfHeader = Buffer.from(certBuffer.slice(0, 5)).toString('ascii');
  assert.strictEqual(pdfHeader, '%PDF-', 'Certificate must start with standard %PDF- header');
  console.log(`✅ Certificate PDF successfully generated & streamed (${certBuffer.byteLength} bytes, header: ${pdfHeader}).\n`);

  // Restore certificatesEnabled to false (default pending)
  await setPhase('certificatesEnabled', false);

  // 8. Verify Audit Trail Records
  console.log('8. Verifying Audit Trail Logging for Phase Toggles...');
  const auditRes = await fetch(`${BASE_URL}/admin/audit-logs`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.strictEqual(auditRes.status, 200);
  const auditJson = await auditRes.json();
  const phaseToggles = auditJson.logs.filter(l => l.action === 'PHASE_TOGGLED');
  assert.ok(phaseToggles.length > 0, 'Audit trail should contain logged PHASE_TOGGLED actions');
  console.log(`✅ Audit trail verified (${phaseToggles.length} phase toggle entries recorded).\n`);

  console.log('🎉 ALL PHASE GATING REAL-ENFORCEMENT CHECKS PASSED PERFECTLY!');
}

runPhaseGatesTest().catch((err) => {
  console.error('\n❌ PHASE GATES TEST FAILED:', err);
  process.exit(1);
});
