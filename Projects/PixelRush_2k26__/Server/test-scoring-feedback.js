async function runTests() {
  console.log('🧪 Running Scoring & Feedback Write-Access Verification Tests...\n');

  const BASE_URL = 'http://localhost:5000/api';

  // 1. Login Admin
  const adminLoginRes = await fetch(`${BASE_URL}/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@codinggita.com', password: 'password123' })
  });
  if (!adminLoginRes.ok) {
    throw new Error('Admin login failed: ' + await adminLoginRes.text());
  }
  const adminToken = (await adminLoginRes.json()).token;
  console.log('✓ Admin authenticated successfully.');

  // 2. Ensure Round 2 evaluation is active
  await fetch(`${BASE_URL}/admin/phases/toggle`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({ phaseKey: 'round2Active', value: true, reason: 'Activating round 2 for testing' })
  });
  console.log('✓ Round 2 evaluation phase activated.');

  // 3. Unlock round 2 for PR-2026-001 if locked
  await fetch(`${BASE_URL}/admin/evaluations/unlock-round`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({ teamId: 'PR-2026-001', roundKey: 'round2', reason: 'Preparing for scoring test' })
  });

  // 4. Login Mentor
  const mentorLoginRes = await fetch(`${BASE_URL}/mentor/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'devang.mentor@codinggita.com', password: 'password123' })
  });
  if (!mentorLoginRes.ok) {
    throw new Error('Mentor login failed: ' + await mentorLoginRes.text());
  }
  const mentorToken = (await mentorLoginRes.json()).token;
  console.log('✓ Mentor authenticated successfully.');

  // 5. Mentor saves draft scores + detailed technical feedback
  const draftFeedback = 'Initial Review: Great code modularity and clean folder structure. API routes need better validation.';
  const draftRes = await fetch(`${BASE_URL}/mentor/evaluate/PR-2026-001/draft`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${mentorToken}`
    },
    body: JSON.stringify({
      roundNumber: 2,
      scores: {
        codeQualityStructure: 24,
        coreLogicIntegration: 20,
        gitHygieneCommits: 16,
        midwayProgressFeasibility: 20
      },
      notes: draftFeedback
    })
  });
  const draftData = await draftRes.json();
  if (!draftRes.ok || draftData.round?.totalScore !== 80 || draftData.round?.notes !== draftFeedback) {
    throw new Error('Mentor draft save failed: ' + JSON.stringify(draftData));
  }
  console.log('✓ Mentor successfully saved draft scores (80/100 pts) and technical feedback.');

  // 6. Mentor locks round score + feedback
  const lockFeedback = 'Official Checkpoint 2 Review: Code quality is high, MongoDB schema is robust, team commits are evenly distributed across all members. Focus next on polish and UI responsiveness.';
  const lockRes = await fetch(`${BASE_URL}/mentor/evaluate/PR-2026-001/lock`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${mentorToken}`
    },
    body: JSON.stringify({
      roundNumber: 2,
      scores: {
        codeQualityStructure: 26,
        coreLogicIntegration: 22,
        gitHygieneCommits: 18,
        midwayProgressFeasibility: 22
      },
      notes: lockFeedback
    })
  });
  const lockData = await lockRes.json();
  if (!lockRes.ok || !lockData.success) {
    throw new Error('Mentor lock failed: ' + JSON.stringify(lockData));
  }
  console.log('✓ Mentor successfully locked round 2 evaluation (88/100 pts) with official feedback.');

  // 7. Admin updates/modifies the feedback notes via dedicated endpoint
  const adminEditedFeedback = 'Admin & Jury Review: Approved Checkpoint 2. Evaluator noted excellent schema architecture and clean Git distribution. Commended for prompt API error handling improvements.';
  const updateFeedbackRes = await fetch(`${BASE_URL}/admin/evaluations/update-feedback`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      teamId: 'PR-2026-001',
      roundKey: 'round2',
      feedback: adminEditedFeedback,
      reason: 'Added jury committee commendation note'
    })
  });
  const updateFeedbackData = await updateFeedbackRes.json();
  if (!updateFeedbackRes.ok || !updateFeedbackData.success) {
    throw new Error('Admin feedback update failed: ' + JSON.stringify(updateFeedbackData));
  }
  if (updateFeedbackData.notes !== adminEditedFeedback) {
    throw new Error('Admin feedback text mismatch: ' + updateFeedbackData.notes);
  }
  console.log('✓ Admin successfully updated/overrode the feedback with write access.');

  // 8. Verify evaluation overview shows the updated feedback
  const evalOverviewRes = await fetch(`${BASE_URL}/admin/evaluations/overview`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  const evalOverviewData = await evalOverviewRes.json();
  const teamRow = evalOverviewData.evaluations.find(t => t.teamId === 'PR-2026-001');
  if (!teamRow || teamRow.round2?.notes !== adminEditedFeedback) {
    throw new Error('Evaluation overview did not reflect updated feedback: ' + JSON.stringify(teamRow?.round2));
  }
  console.log('✓ Verified updated feedback in admin evaluation overview.');

  // 9. Verify Audit Log recorded FEEDBACK_UPDATED
  const auditRes = await fetch(`${BASE_URL}/admin/audit-logs`, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  const auditData = await auditRes.json();
  const feedbackAudit = auditData.logs.find(l => l.action === 'FEEDBACK_UPDATED' && l.targetId === 'PR-2026-001:round2');
  if (!feedbackAudit) {
    throw new Error('No FEEDBACK_UPDATED audit log entry found!');
  }
  console.log(`✓ Audit log verified: action=${feedbackAudit.action}, reason="${feedbackAudit.reason}"`);

  console.log('\n🎉 ALL SCORING & FEEDBACK WRITE-ACCESS TESTS PASSED!');
}

runTests().catch(err => {
  console.error('\n❌ Test failed:', err);
  process.exit(1);
});
