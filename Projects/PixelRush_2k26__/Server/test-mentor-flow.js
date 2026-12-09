import http from 'http';
import mongoose from 'mongoose';
import { Team } from './src/models/Team.js';

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const parsed = body ? JSON.parse(body) : {};
          resolve({ status: res.statusCode, data: parsed, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body, headers: res.headers });
        }
      });
    });
    req.on('error', reject);
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  await mongoose.connect('mongodb+srv://kakkadrachit1_db_user:SlOFjIdhM4WnyHul@pixelrush.wfefkga.mongodb.net/?appName=PixelRush');
  await Team.updateOne({ teamId: 'PR-2026-004' }, { $set: { 'scores.round2.isLocked': false } });
  console.log('--- STARTING PIXELRUSH MENTOR INTEGRATION SUITE ---');

  // 1. Mentor Login
  console.log('1. Testing Mentor Login...');
  const loginRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/mentor/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    { email: 'devang.mentor@codinggita.com', password: 'password123' }
  );

  if (loginRes.status !== 200 || !loginRes.data.token) {
    throw new Error(`Mentor login failed: ${JSON.stringify(loginRes.data)}`);
  }
  const mentorToken = loginRes.data.token;
  console.log(`✅ Mentor authenticated: ${loginRes.data.mentor.name} (${loginRes.data.mentor.track})`);

  // 2. Mentor Session
  console.log('2. Testing Mentor Session verification...');
  const sessionRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/mentor/auth/session',
    method: 'GET',
    headers: { Authorization: `Bearer ${mentorToken}` },
  });
  if (sessionRes.status !== 200) {
    throw new Error(`Session verification failed: ${JSON.stringify(sessionRes.data)}`);
  }
  console.log(`✅ Mentor session confirmed for ${sessionRes.data.mentor.mentorId}`);

  // 3. Student vs Mentor Role Isolation
  console.log('3. Testing Role Isolation: student token on mentor endpoint...');
  const studentLoginRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    { email: 'alex.leader@codinggita.com', teamId: 'PR-2026-042', password: 'password123' }
  );

  const studentToken = studentLoginRes.data.token;
  const badRoleRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/mentor/sos/queue',
    method: 'GET',
    headers: { Authorization: `Bearer ${studentToken}` },
  });

  if (badRoleRes.status !== 401) {
    throw new Error(`Security fail: Student token accessed mentor endpoint! Status: ${badRoleRes.status}`);
  }
  console.log(`✅ Security confirmed: Student token rejected on mentor endpoint with 401`);

  // 4. Student Calls SOS -> Mentor claims & resolves
  console.log('4. Testing SOS Lifecycle...');
  const sosCall = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/mentor-help',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${studentToken}` },
    },
    {}
  );
  console.log(`Student SOS triggered: status ${sosCall.status}`);

  const queueRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/mentor/sos/queue',
    method: 'GET',
    headers: { Authorization: `Bearer ${mentorToken}` },
  });

  const activeTicket = queueRes.data.tickets.find((t) => t.teamId === 'PR-2026-042');
  if (!activeTicket) {
    throw new Error('Ticket not found in mentor queue!');
  }
  console.log(`✅ Found ticket ${activeTicket.ticketId} for ${activeTicket.teamName} at ${activeTicket.deskNumber}`);

  // Claim
  const claimRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/mentor/sos/${activeTicket.ticketId}/claim`,
    method: 'POST',
    headers: { Authorization: `Bearer ${mentorToken}` },
  });
  console.log(`✅ Claimed ticket: status ${claimRes.data.ticket.status}`);

  // En Route
  const enRouteRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/mentor/sos/${activeTicket.ticketId}/en-route`,
    method: 'POST',
    headers: { Authorization: `Bearer ${mentorToken}` },
  });
  console.log(`✅ Marked En Route: status ${enRouteRes.data.ticket.status}`);

  // Resolve
  const resolveRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: `/api/mentor/sos/${activeTicket.ticketId}/resolve`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${mentorToken}` },
    },
    { notes: 'Assisted team with WebSocket configuration and MongoDB indexing.' }
  );
  console.log(`✅ Resolved ticket: status ${resolveRes.data.ticket.status}, note: "${resolveRes.data.ticket.notes}"`);

  // 5. Evaluation Rubric Bounds Enforcement
  console.log('5. Testing 3-Round Evaluation Matrix (Round 2)...');
  // Test invalid score (> max 30 for codeQualityStructure) on PR-2026-004
  const invalidScoreRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/mentor/evaluate/PR-2026-004/draft',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${mentorToken}` },
    },
    {
      roundNumber: 2,
      scores: {
        codeQualityStructure: 35, // INVALID: max is 30!
        coreLogicIntegration: 20,
        gitHygieneCommits: 15,
        midwayProgressFeasibility: 20,
      },
    }
  );

  if (invalidScoreRes.status !== 400) {
    throw new Error(`Category cap failure: Server accepted score of 35 when max is 30! Status: ${invalidScoreRes.status}`);
  }
  console.log(`✅ Rubric bounds enforcement confirmed: rejected score > max with 400 (${invalidScoreRes.data.message})`);

  // Valid draft save for Round 2
  const draftRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/mentor/evaluate/PR-2026-004/draft',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${mentorToken}` },
    },
    {
      roundNumber: 2,
      scores: {
        codeQualityStructure: 28,
        coreLogicIntegration: 23,
        gitHygieneCommits: 18,
        midwayProgressFeasibility: 22,
      },
      notes: 'Strong modularity, clean typing and solid progress on core features.',
    }
  );
  if (!draftRes.data.round) {
    throw new Error(`Failed to save draft: ${JSON.stringify(draftRes.data)}`);
  }
  console.log(`✅ Draft saved: Round 2 score = ${draftRes.data.round.totalScore} pts (isLocked: ${draftRes.data.round.isLocked})`);

  // Lock round 2
  const lockRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/mentor/evaluate/PR-2026-004/lock',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${mentorToken}` },
    },
    {
      roundNumber: 2,
      scores: {
        codeQualityStructure: 28,
        coreLogicIntegration: 23,
        gitHygieneCommits: 18,
        midwayProgressFeasibility: 22,
      },
      notes: 'Finalized Round 2 midpoint evaluation certified by mentor.',
    }
  );
  console.log(`✅ Locked score certified: ${lockRes.data.round.totalScore} pts (isLocked: ${lockRes.data.round.isLocked})`);

  // Try to modify locked round 2
  const modifyLockedRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/mentor/evaluate/PR-2026-004/draft',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${mentorToken}` },
    },
    {
      roundNumber: 2,
      scores: { codeQualityStructure: 20 },
    }
  );
  if (modifyLockedRes.status !== 400) {
    throw new Error(`Immutability failure: Server allowed editing a locked round! Status: ${modifyLockedRes.status}`);
  }
  console.log(`✅ Immutability confirmed: Modifying locked round rejected with 400 (${modifyLockedRes.data.message})`);

  // 6. Floor Directory & Violation Flagging
  console.log('6. Testing Floor Directory & Violation Flagging...');
  const flagRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/mentor/teams/PR-2026-002/flag',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${mentorToken}` },
    },
    {
      reason: 'Pre-existing Code',
      details: 'Detected commit dated 3 weeks prior to hackathon start in frontend repo.',
    }
  );
  console.log(`✅ Flag recorded: ${flagRes.data.message}, total flags: ${flagRes.data.flags.length}`);

  // 7. Leaderboard Standings
  console.log('7. Testing Live Leaderboard Standings...');
  const leaderboardRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/mentor/leaderboard',
    method: 'GET',
    headers: { Authorization: `Bearer ${mentorToken}` },
  });

  console.log('leaderboardRes:', leaderboardRes.status, leaderboardRes.data);
  console.log(`✅ Leaderboard retrieved: ${leaderboardRes.data.leaderboard.length} teams ranked.`);
  leaderboardRes.data.leaderboard.slice(0, 3).forEach((t) => {
    console.log(`   Rank #${t.rank}: ${t.teamName} [${t.teamId}] — Grand Total: ${t.grandTotal} pts (${t.status})`);
  });

  console.log('🎉 ALL PIXELRUSH MENTOR INTEGRATION SUITE CHECKS PASSED!');
  await mongoose.disconnect();
}

runTests().catch((err) => {
  console.error('❌ TEST FAILED:', err);
  process.exit(1);
});
