
async function testAuditAndActions() {
  console.log('🧪 TESTING AUDIT LOGGING & QUICK ACTIONS...\n');
  const BASE_URL = 'http://localhost:5000';

  // 1. Admin Login
  console.log('1. Testing Admin Login...');
  const adminRes = await fetch(`${BASE_URL}/api/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@codinggita.com', password: 'password123' })
  });
  const adminData = await adminRes.json();
  if (!adminRes.ok) throw new Error(`Admin login failed: ${JSON.stringify(adminData)}`);
  const adminToken = adminData.token;
  console.log('✅ Admin login succeeded');

  // 2. Student Login & Logout
  console.log('2. Testing Student Login & Logout...');
  // Ensure registrationsOpen is true
  await fetch(`${BASE_URL}/api/admin/phases/toggle`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({ phaseKey: 'registrationsOpen', value: true, reason: 'Test setup' })
  });

  const studentRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      teamId: 'PR-2026-042',
      email: 'alex.leader@codinggita.com',
      password: 'password123'
    })
  });
  const studentData = await studentRes.json();
  if (!studentRes.ok) throw new Error(`Student login failed: ${JSON.stringify(studentData)}`);
  const studentToken = studentData.token;
  console.log('✅ Student login succeeded');

  const studentLogoutRes = await fetch(`${BASE_URL}/api/auth/logout`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  if (!studentLogoutRes.ok) throw new Error('Student logout failed');
  console.log('✅ Student logout succeeded');

  // 3. Mentor Login & Logout
  console.log('3. Testing Mentor Login & Logout...');
  const mentorRes = await fetch(`${BASE_URL}/api/mentor/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'rhea.mentor@codinggita.com',
      password: 'password123'
    })
  });
  const mentorData = await mentorRes.json();
  if (!mentorRes.ok) throw new Error(`Mentor login failed: ${JSON.stringify(mentorData)}`);
  const mentorToken = mentorData.token;
  console.log('✅ Mentor login succeeded');

  const mentorLogoutRes = await fetch(`${BASE_URL}/api/mentor/auth/logout`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${mentorToken}` }
  });
  if (!mentorLogoutRes.ok) throw new Error('Mentor logout failed');
  console.log('✅ Mentor logout succeeded');

  // 4. Verify Audit Logs
  console.log('4. Verifying Audit Logs API...');
  const auditRes = await fetch(`${BASE_URL}/api/admin/audit-logs`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const auditData = await auditRes.json();
  if (!auditRes.ok) throw new Error('Failed to fetch audit logs');
  
  const actions = auditData.logs.map(l => l.action);
  console.log('Recent audit log actions:', actions.slice(0, 10));

  const hasStudentLogin = actions.includes('STUDENT_LOGIN');
  const hasStudentLogout = actions.includes('STUDENT_LOGOUT');
  const hasMentorLogin = actions.includes('MENTOR_LOGIN');
  const hasMentorLogout = actions.includes('MENTOR_LOGOUT');
  const hasAdminLogin = actions.includes('ADMIN_LOGIN');

  if (!hasStudentLogin) throw new Error('Missing STUDENT_LOGIN in audit logs');
  if (!hasStudentLogout) throw new Error('Missing STUDENT_LOGOUT in audit logs');
  if (!hasMentorLogin) throw new Error('Missing MENTOR_LOGIN in audit logs');
  if (!hasMentorLogout) throw new Error('Missing MENTOR_LOGOUT in audit logs');
  if (!hasAdminLogin) throw new Error('Missing ADMIN_LOGIN in audit logs');

  console.log('✅ ALL LOGIN AND LOGOUT ACTIONS RECORDED IN AUDIT LOGS!');

  // 5. Test Filter ALL_LOGINS
  const loginsRes = await fetch(`${BASE_URL}/api/admin/audit-logs?action=ALL_LOGINS`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const loginsData = await loginsRes.json();
  console.log(`✅ Filter ALL_LOGINS returned ${loginsData.logs.length} entries`);

  // 6. Test Quick Action: Announcement to ALL with only Severity, Title, Body
  console.log('5. Testing Quick Action Announcement Dispatch...');
  const broadcastRes = await fetch(`${BASE_URL}/api/admin/broadcast`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` },
    body: JSON.stringify({
      title: 'Final Round Submissions Window Update',
      message: 'Attention all teams and mentors: Please review your final deployment links.',
      level: 'INFO',
      target: 'ALL'
    })
  });
  const broadcastData = await broadcastRes.json();
  if (!broadcastRes.ok) throw new Error(`Broadcast failed: ${JSON.stringify(broadcastData)}`);
  console.log('✅ Announcement broadcast dispatched successfully to ALL');

  // 7. Test Export CSV Quick Action
  console.log('6. Testing Quick Action: Export CSV...');
  const teamsRes = await fetch(`${BASE_URL}/api/admin/teams`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const teamsData = await teamsRes.json();
  if (!teamsRes.ok) throw new Error('Failed to fetch teams');
  console.log(`✅ Teams fetched: ${teamsData.teams.length} teams available for CSV export`);

  console.log('\n🎉 ALL TESTS PASSED! Audit trails, authentication logging, and Quick Actions are working perfectly.');
}

testAuditAndActions().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
