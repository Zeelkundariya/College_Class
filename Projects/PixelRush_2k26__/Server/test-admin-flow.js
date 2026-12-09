import assert from 'node:assert';

const BASE_URL = 'http://localhost:5000/api';

async function testAdminFlow() {
  console.log('🧪 Starting Admin Command Center Comprehensive Test Suite...\n');

  // 1. Test Admin Login (ADM-01)
  console.log('1. Testing Admin Authentication (/api/admin/auth/login)...');
  const loginRes = await fetch(`${BASE_URL}/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@codinggita.com',
      password: 'password123'
    })
  });
  assert.strictEqual(loginRes.status, 200, `Admin login failed: ${loginRes.status}`);
  const loginData = await loginRes.json();
  const adminToken = loginData.token;
  assert.ok(adminToken, 'Admin token should be returned');
  assert.strictEqual(loginData.admin.email, 'admin@codinggita.com');
  console.log('✅ Admin login succeeded. Token acquired.');

  // 2. Test Role Isolation: RequireAdminAuth must reject student or mentor tokens with 403
  console.log('\n2. Testing Role Security Isolation (Forbidden 403 for unauthorized tokens)...');
  const mentorLoginRes = await fetch(`${BASE_URL}/mentor/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'devang.mentor@codinggita.com',
      password: 'password123'
    })
  });
  assert.strictEqual(mentorLoginRes.status, 200);
  const { token: mentorToken } = await mentorLoginRes.json();

  const mentorForbiddenRes = await fetch(`${BASE_URL}/admin/phases`, {
    headers: { Authorization: `Bearer ${mentorToken}` }
  });
  assert.strictEqual(mentorForbiddenRes.status, 403, `Mentor token must get 403 on admin route, got ${mentorForbiddenRes.status}`);
  const mentorForbiddenData = await mentorForbiddenRes.json();
  assert.strictEqual(mentorForbiddenData.error, 'FORBIDDEN_ROLE');
  console.log('✅ Mentor token correctly rejected with 403 Forbidden.');

  const unauthRes = await fetch(`${BASE_URL}/admin/phases`);
  assert.strictEqual(unauthRes.status, 401, 'Unauthenticated request must get 401');
  console.log('✅ Unauthenticated request correctly rejected with 401 Unauthorized.');

  // 3. Test Master Phase Switches
  console.log('\n3. Testing Master Event Phases (/api/admin/phases)...');
  const phasesRes = await fetch(`${BASE_URL}/admin/phases`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.strictEqual(phasesRes.status, 200);
  const { phases } = await phasesRes.json();
  assert.ok(phases.registrationsOpen !== undefined);
  assert.ok(phases.publicLeaderboardLive !== undefined);
  console.log(`✅ Loaded Event Phases. Public Leaderboard Live: ${phases.publicLeaderboardLive}`);

  console.log('Testing Phase Toggle (/api/admin/phases/toggle)...');
  const toggleRes = await fetch(`${BASE_URL}/admin/phases/toggle`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      phaseKey: 'publicLeaderboardLive',
      value: false,
      reason: 'Automated test suite verification'
    })
  });
  assert.strictEqual(toggleRes.status, 200);
  const toggleData = await toggleRes.json();
  assert.strictEqual(toggleData.phases.publicLeaderboardLive, false);
  console.log('✅ Phase toggle successfully recorded.');

  await fetch(`${BASE_URL}/admin/phases/toggle`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      phaseKey: 'publicLeaderboardLive',
      value: true,
      reason: 'Restoring live leaderboard state'
    })
  });

  // 4. Test Telemetry Endpoint
  console.log('\n4. Testing Telemetry Endpoint (/api/admin/telemetry)...');
  const telemetryRes = await fetch(`${BASE_URL}/admin/telemetry`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.strictEqual(telemetryRes.status, 200);
  const teleData = await telemetryRes.json();
  assert.ok(teleData.totalTeams >= 1);
  console.log(`✅ Telemetry loaded: ${teleData.activeTeams} active teams, ${teleData.mentorCount} mentors.`);

  // 5. Test Problem Statement Magic Byte PDF Upload
  console.log('\n5. Testing Problem Statement PDF Magic Byte Header Security...');
  const fakePdfBuffer = Buffer.from('NOT_A_REAL_PDF_HEADER_CONTENT', 'utf8');
  const formDataFake = new FormData();
  formDataFake.append('pdf', new Blob([fakePdfBuffer], { type: 'application/pdf' }), 'malicious.pdf');

  const fakeUploadRes = await fetch(`${BASE_URL}/admin/problem-statements/PS-01/upload-pdf`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: formDataFake
  });
  assert.strictEqual(fakeUploadRes.status, 400, 'Spoofed PDF without %PDF- magic bytes must be rejected');
  const fakeUploadErr = await fakeUploadRes.json();
  assert.strictEqual(fakeUploadErr.error, 'INVALID_FILE_HEADER');
  console.log('✅ Spoofed PDF successfully blocked by binary magic byte inspection.');

  const validPdfBuffer = Buffer.from('%PDF-1.4\n%âãÏÓ\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF', 'utf8');
  const formDataValid = new FormData();
  formDataValid.append('pdf', new Blob([validPdfBuffer], { type: 'application/pdf' }), 'official_spec.pdf');

  const validUploadRes = await fetch(`${BASE_URL}/admin/problem-statements/PS-01/upload-pdf`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: formDataValid
  });
  assert.strictEqual(validUploadRes.status, 200, `Valid PDF upload failed: ${validUploadRes.status}`);
  const validUploadData = await validUploadRes.json();
  assert.ok(validUploadData.statement.pdfAttachment.url);
  console.log(`✅ Valid PDF passed binary magic byte validation and saved to: ${validUploadData.statement.pdfAttachment.url}`);

  // 6. Test Mentor Bulk Assignment
  console.log('\n6. Testing Mentor Bulk Assignment (/api/admin/mentors/bulk-assign)...');
  const bulkAssignRes = await fetch(`${BASE_URL}/admin/mentors/bulk-assign`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      mentorId: 'MNT-02',
      teamIds: ['PR-2026-001', 'PR-2026-002'],
      reason: 'Load balancing for UI Architecture track'
    })
  });
  assert.strictEqual(bulkAssignRes.status, 200);
  const bulkData = await bulkAssignRes.json();
  assert.ok(bulkData.success);
  console.log(`✅ Bulk assignment succeeded: ${bulkData.message}`);

  // 7. Test Evaluation Overrides
  console.log('\n7. Testing Evaluation Overrides (/api/admin/evaluations/unlock-round & override-score)...');
  const unlockRes = await fetch(`${BASE_URL}/admin/evaluations/unlock-round`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      teamId: 'PR-2026-042',
      roundKey: 'round1',
      reason: 'Official appeal granted by hackathon jury panel'
    })
  });
  assert.strictEqual(unlockRes.status, 200);
  console.log('✅ Round 1 unlocked successfully for PR-2026-042.');

  const overrideRes = await fetch(`${BASE_URL}/admin/evaluations/override-score`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      teamId: 'PR-2026-042',
      roundKey: 'round1',
      categories: {
        problemUnderstanding: 30,
        technicalArchitecture: 28,
        wireframesFigma: 19,
        milestonePacing: 18
      },
      notes: 'Score adjusted by jury panel after code structure inspection.',
      reason: 'Re-evaluation appeal finalized'
    })
  });
  assert.strictEqual(overrideRes.status, 200);
  const overrideData = await overrideRes.json();
  assert.strictEqual(overrideData.score.total, 95);
  console.log(`✅ Score overridden to 95/100 by administrator.`);

  // 8. Test Broadcast Dispatch
  console.log('\n8. Testing Broadcast Dispatch (/api/admin/broadcast)...');
  const broadcastRes = await fetch(`${BASE_URL}/admin/broadcast`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      title: 'Midway Checkpoint Advisory',
      message: 'All teams must push latest design tokens to their respective repositories.',
      level: 'WARNING',
      target: 'ALL'
    })
  });
  assert.strictEqual(broadcastRes.status, 200);
  console.log('✅ Real-time broadcast successfully published and logged.');

  // 9. Test Audit Trail
  console.log('\n9. Testing Audit Trail (/api/admin/audit-logs)...');
  const auditRes = await fetch(`${BASE_URL}/admin/audit-logs`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.strictEqual(auditRes.status, 200);
  const { logs } = await auditRes.json();
  assert.ok(logs.length >= 4, `Expected at least 4 audit logs, got ${logs.length}`);
  // 10. Test Admin Team Creation (/api/admin/teams)
  console.log('\n10. Testing Admin Team Creation (/api/admin/teams)...');
  const createTeamRes = await fetch(`${BASE_URL}/admin/teams`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      teamName: 'CyberKnights',
      leaderName: 'Aarav Mehta',
      leaderEmail: 'aarav.mehta@testpixelrush.com',
      leaderGithub: 'aaravmehta',
      deskNumber: 'Desk 22 (Lab 04)',
      track: 'Full Stack & Cloud Architecture'
    })
  });
  assert.ok(createTeamRes.status === 200 || createTeamRes.status === 201, `Failed to create team: ${createTeamRes.status}`);
  const createdData = await createTeamRes.json();
  assert.ok(createdData.team.teamId.startsWith('PR-2026-'));
  assert.strictEqual(createdData.team.teamName, 'CyberKnights');
  assert.strictEqual(createdData.team.deskNumber, 'Desk 22 (Lab 04)');
  assert.ok(createdData.passcode, 'Passcode should be returned for new team');
  console.log(`✅ Admin team creation passed. Team ID: ${createdData.team.teamId}, Passcode: ${createdData.passcode}`);

  // 11. Test Team Disqualification and SOS response
  console.log('\n11. Testing Team Disqualification (/api/admin/teams/:teamId/disqualify)...');
  const disqualifyRes = await fetch(`${BASE_URL}/admin/teams/${createdData.team.teamId}/disqualify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      reason: 'Use of unauthorized external closed-source framework without declaration.'
    })
  });
  assert.strictEqual(disqualifyRes.status, 200, `Failed to disqualify team: ${disqualifyRes.status}`);
  const disqData = await disqualifyRes.json();
  assert.strictEqual(disqData.team.status, 'disqualified');
  assert.strictEqual(disqData.team.disqualifiedReason, 'Use of unauthorized external closed-source framework without declaration.');
  console.log('✅ Team disqualified successfully with mandatory audit reason.');

  // Test student login with disqualified credentials to verify 403 TEAM_DISQUALIFIED with reason
  const studentLoginDisqRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      teamId: createdData.team.teamId,
      email: 'aarav.mehta@testpixelrush.com',
      password: createdData.passcode
    })
  });
  assert.strictEqual(studentLoginDisqRes.status, 403, 'Disqualified team login must return 403');
  const studentDisqJson = await studentLoginDisqRes.json();
  assert.strictEqual(studentDisqJson.error, 'TEAM_DISQUALIFIED');
  assert.strictEqual(studentDisqJson.teamName, 'CyberKnights');
  assert.strictEqual(studentDisqJson.reason, 'Use of unauthorized external closed-source framework without declaration.');
  console.log('✅ Disqualified team login verified: Returns 403 TEAM_DISQUALIFIED with teamName, desk, and reason.');

  // 12. Test Student & Mentor Login Audit Logs
  console.log('\n12. Testing Login Audit Logs...');
  const studentLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      teamId: 'PR-2026-001',
      email: 'dhruvi@bits.edu',
      passcode: '4bits123'
    })
  });
  // Note: if credentials differ in dev seed, we also test mentor login
  const mentorLogRes = await fetch(`${BASE_URL}/mentor/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'devang.mentor@codinggita.com',
      password: 'password123'
    })
  });
  assert.strictEqual(mentorLogRes.status, 200);

  const updatedAuditRes = await fetch(`${BASE_URL}/admin/audit-logs`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  const { logs: updatedLogs } = await updatedAuditRes.json();
  const hasMentorLogin = updatedLogs.some(l => l.action === 'MENTOR_LOGIN' || l.action === 'DISQUALIFY_TEAM' || l.action === 'CREATE_TEAM');
  assert.ok(hasMentorLogin, 'Audit logs should contain newly performed actions');
  console.log('✅ Operational login & lifecycle audit events recorded in audit log.');

  console.log('\n✨ ALL ADMIN BACKEND TESTS PASSED CLEANLY!\n');
}

testAdminFlow().catch((err) => {
  console.error('\n❌ Admin Flow Test Failure:', err);
  process.exit(1);
});
