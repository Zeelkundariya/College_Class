import express from 'express';
import http from 'node:http';
import { Server as SocketServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import crypto from 'node:crypto';

import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';

import { Team } from './models/Team.js';
import { ProblemStatement } from './models/ProblemStatement.js';
import { Announcement } from './models/Announcement.js';
import { Session } from './models/Session.js';
import { Mentor } from './models/Mentor.js';
import { MentorSession } from './models/MentorSession.js';
import { HelpTicket } from './models/HelpTicket.js';
import { Admin } from './models/Admin.js';
import { AdminSession } from './models/AdminSession.js';
import { EventPhases } from './models/EventPhases.js';
import { AuditLog } from './models/AuditLog.js';

import { requireAuth, requireLeader } from './middleware/auth.js';
import { requireMentorAuth } from './middleware/mentorAuth.js';
import { requireAdminAuth } from './middleware/adminAuth.js';
import { validatePdfMagicBytes, sanitizeFilename } from './utils/magicBytesValidator.js';
import { sendMentorWelcomeEmail, sendTeamAssignmentNotification } from './utils/emailService.js';
import { generateSubmissionReceipt } from './receipt.js';
import { generateCertificatePdf } from './certificate.js';
import { seedDatabase, hashPassword } from './seed.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

// Strict Allowed Origins Whitelist for Deployment
const allowedOrigins = [
  'https://pixelrush-2k26.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:5000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5000'
];

if (process.env.CLIENT_URL) {
  const customClient = process.env.CLIENT_URL.trim().replace(/\/$/, '');
  if (customClient && !allowedOrigins.includes(customClient)) allowedOrigins.push(customClient);
}
if (process.env.FRONTEND_URL) {
  const customFront = process.env.FRONTEND_URL.trim().replace(/\/$/, '');
  if (customFront && !allowedOrigins.includes(customFront)) allowedOrigins.push(customFront);
}
if (process.env.ALLOWED_ORIGINS) {
  process.env.ALLOWED_ORIGINS.split(',').forEach(o => {
    const clean = o.trim().replace(/\/$/, '');
    if (clean && !allowedOrigins.includes(clean)) allowedOrigins.push(clean);
  });
}

function isOriginAllowed(origin) {
  if (!origin) return true; // Mobile, cURL, server-to-server, same-origin
  const cleanOrigin = origin.trim().replace(/\/$/, '');
  if (allowedOrigins.includes(cleanOrigin)) return true;
  if (/^https:\/\/pixelrush-[a-zA-Z0-9_-]+\.vercel\.app$/.test(cleanOrigin)) return true;
  if (/^https:\/\/.*-pixelrush.*\.vercel\.app$/.test(cleanOrigin)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(cleanOrigin)) return true;
  return false;
}

const io = new SocketServer(server, {
  cors: {
    origin: (origin, callback) => {
      if (isOriginAllowed(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Socket.io CORS: Origin not allowed'));
      }
    },
    methods: ['GET', 'POST'],
    credentials: true
  }
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('⚠️ [CRITICAL CONFIG ERROR] MONGODB_URI environment variable is missing.');
  if (process.env.NODE_ENV === 'production') {
    console.error('Server cannot boot in production without a valid MONGODB_URI.');
    process.exit(1);
  }
}

// Security Headers & Fingerprinting Prevention
app.disable('x-powered-by');
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  crossOriginOpenerPolicy: false
}));

app.use(cors({
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Cross-Origin Request Blocked by PixelRush Security Policy.'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Request Payload Limits (DoS Mitigation)
app.use(express.json({ limit: '2mb' }));

// Rate Limiting (DDoS & Brute-Force Defense)
const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'TOO_MANY_REQUESTS', message: 'API rate limit exceeded. Please throttle requests.' }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'RATE_LIMIT_EXCEEDED', message: 'Too many authentication attempts. Please wait 15 minutes.' }
});

app.use('/api/', apiLimiter);

// Setup static upload folder for problem statements
const UPLOAD_DIR = path.join(process.cwd(), 'uploads', 'problem-statements');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Centralized Audit Logger
async function recordAuditLog({ admin, action, targetType, targetId = '', details = {}, reason = '', ipAddress = '' }) {
  try {
    await AuditLog.create({
      adminId: admin?.adminId || admin?.mentorId || admin?.teamId || 'SYSTEM',
      adminName: admin?.name || 'System Admin',
      adminEmail: admin?.email || 'admin@codinggita.com',
      action,
      targetType,
      targetId,
      details,
      reason,
      ipAddress
    });
  } catch (err) {
    console.error('Audit log failed to record:', err);
  }
}

// Request logging for audit trail
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});


// Socket.io connection handling
io.on('connection', (socket) => {
  // Join role-specific or team-specific rooms
  socket.on('join:mentors', () => {
    socket.join('mentors');
  });

  socket.on('join:team', (teamId) => {
    if (teamId) {
      socket.join(`team:${teamId.toUpperCase()}`);
    }
  });
});

// Root Keep-Alive & Cron Job Heartbeat Endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'ONLINE',
    service: 'PixelRush Core API & WebSocket Server',
    message: 'PixelRush server is alive and operational.',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'CONNECTED' : 'DISCONNECTED'
  });
});

app.head('/', (req, res) => {
  res.status(200).end();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'PixelRush Core API & WebSocket Server',
    time: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'CONNECTED' : 'DISCONNECTED'
  });
});

/* ══════════════════════════════════════════════════
   1. STUDENT AUTHENTICATION & SESSIONS
══════════════════════════════════════════════════ */

// GET /api/phases/status (Public status for login page and dashboards)
app.get('/api/phases/status', async (req, res) => {
  try {
    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    res.json({
      registrationsOpen: Boolean(phases.registrationsOpen),
      problemStatementsReleased: Boolean(phases.problemStatementsReleased),
      submissionPortalUnlocked: Boolean(phases.submissionPortalUnlocked),
      round1Active: Boolean(phases.round1Active),
      round2Active: Boolean(phases.round2Active),
      round3Active: Boolean(phases.round3Active),
      finalistsLive: Boolean(phases.finalistsLive),
      certificatesEnabled: Boolean(phases.certificatesEnabled),
      publicLeaderboardLive: Boolean(phases.publicLeaderboardLive),
      submissionDeadline: phases.submissionDeadline,
      countdownTarget: phases.countdownTarget
    });
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Failed to retrieve event phases status.' });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    // Phase Gate: Registrations Open controls Team Login
    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases.registrationsOpen) {
      const attemptedTeam = (req.body.teamId || '').trim().toUpperCase();
      const attemptedEmail = (req.body.email || '').trim().toLowerCase();
      await recordAuditLog({
        admin: { adminId: attemptedTeam || 'GUEST', name: attemptedEmail || 'Student', email: attemptedEmail || '' },
        action: 'STUDENT_LOGIN_BLOCKED',
        targetType: 'STUDENT',
        targetId: attemptedTeam || 'PORTAL',
        details: { teamId: attemptedTeam, email: attemptedEmail, reason: 'Team log in is currently locked' },
        reason: `Student login blocked: Team log in is currently locked by administration`,
        ipAddress: req.ip
      });
      return res.status(403).json({
        error: 'LOGIN_CLOSED',
        message: 'Team log in is currently closed. Access will unlock once team login is activated by Hackathon Administration.'
      });
    }

    let { teamId, email, password, identifier } = req.body;
    const loginIdentifier = (identifier || teamId || email || '').trim();
    if (!loginIdentifier || !password) {
      return res.status(400).json({
        error: 'MISSING_FIELDS',
        message: 'Team ID or Email and password are required.'
      });
    }

    let cleanEmail = (email || '').trim().toLowerCase();
    let team;

    if (loginIdentifier.includes('@')) {
      cleanEmail = loginIdentifier.toLowerCase();
      team = await Team.findOne({
        $or: [
          { 'leader.email': cleanEmail },
          { 'members.email': cleanEmail }
        ]
      }).select('+passwordHash');
    } else {
      const cleanTeamId = loginIdentifier.toUpperCase();
      team = await Team.findOne({ teamId: cleanTeamId }).select('+passwordHash');
    }

    if (!team) {
      await recordAuditLog({
        admin: { adminId: loginIdentifier, name: cleanEmail || 'Student', email: cleanEmail || '' },
        action: 'STUDENT_LOGIN_FAILED',
        targetType: 'STUDENT',
        targetId: loginIdentifier,
        details: { identifier: loginIdentifier, email: cleanEmail, reason: 'Unrecognized credentials' },
        reason: `Failed student login attempt: Unrecognized credentials ${loginIdentifier}`,
        ipAddress: req.ip
      });
      return res.status(401).json({
        error: 'INVALID_CREDENTIALS',
        message: 'Team ID or Email not recognized. Check your registration credentials.'
      });
    }

    if (!cleanEmail && team.leader && team.leader.email) {
      cleanEmail = team.leader.email.toLowerCase();
    }

    if (team.status === 'disqualified') {
      await recordAuditLog({
        admin: { adminId: team.teamId, name: cleanEmail, email: cleanEmail },
        action: 'STUDENT_LOGIN_BLOCKED',
        targetType: 'STUDENT',
        targetId: team.teamId,
        details: { teamId: team.teamId, reason: team.disqualifiedReason || 'Administrative revocation' },
        reason: `Disqualified team attempted login: ${team.disqualifiedReason || 'Revoked'}`,
        ipAddress: req.ip
      });
      return res.status(403).json({
        error: 'TEAM_DISQUALIFIED',
        teamId: team.teamId,
        teamName: team.teamName,
        deskNumber: team.deskNumber,
        reason: team.disqualifiedReason || 'Administrative revocation',
        message: `Team ${team.teamId} has been disqualified: ${team.disqualifiedReason || 'Administrative revocation'}. Portal access is suspended.`
      });
    }

    if (team.status === 'deleted') {
      return res.status(403).json({
        error: 'TEAM_DELETED',
        message: `Team ${team.teamId} record has been decommissioned.`
      });
    }

    // Verify hashed password
    const incomingHash = hashPassword(password.trim());
    if (incomingHash !== team.passwordHash) {
      await recordAuditLog({
        admin: { adminId: cleanTeamId, name: cleanEmail, email: cleanEmail },
        action: 'STUDENT_LOGIN_FAILED',
        targetType: 'STUDENT',
        targetId: cleanTeamId,
        details: { teamId: cleanTeamId, email: cleanEmail, reason: 'Incorrect passcode' },
        reason: `Failed student login attempt: Incorrect passcode for team ${cleanTeamId}`,
        ipAddress: req.ip
      });
      return res.status(401).json({
        error: 'INVALID_CREDENTIALS',
        message: 'Invalid password. If regenerated by your leader, ask for the new code.'
      });
    }

    // Verify member belongs to this team (check roster or leader)
    let member = team.members ? team.members.find(m => (m.email || '').toLowerCase() === cleanEmail) : null;
    if (!member && team.leader && (team.leader.email || '').toLowerCase() === cleanEmail) {
      member = {
        name: team.leader.fullName || team.leader.name || 'Leader',
        email: team.leader.email,
        github: team.leader.githubUsername || team.leader.github,
        role: 'LEADER'
      };
    }
    if (!member) {
      await recordAuditLog({
        admin: { adminId: cleanTeamId, name: cleanEmail, email: cleanEmail },
        action: 'STUDENT_LOGIN_FAILED',
        targetType: 'STUDENT',
        targetId: cleanTeamId,
        details: { teamId: cleanTeamId, email: cleanEmail, reason: 'Email not on roster' },
        reason: `Failed student login attempt: Email not on roster for team ${cleanTeamId}`,
        ipAddress: req.ip
      });
      return res.status(401).json({
        error: 'MEMBER_NOT_FOUND',
        message: `Email ${cleanEmail} is not on the roster for team ${cleanTeamId}.`
      });
    }

    // Generate secure session token
    const token = crypto.randomBytes(32).toString('hex');
    await Session.create({
      token,
      teamId: team.teamId,
      memberEmail: member.email,
      memberName: member.name,
      role: member.role
    });

    await recordAuditLog({
      admin: { adminId: team.teamId, name: member.name, email: member.email },
      action: 'STUDENT_LOGIN',
      targetType: 'STUDENT',
      targetId: team.teamId,
      details: { teamName: team.teamName, memberName: member.name, memberEmail: member.email, deskNumber: team.deskNumber },
      reason: `${member.name} (${team.teamName}) logged in`,
      ipAddress: req.ip
    });


    res.json({
      token,
      member: {
        name: member.name,
        email: member.email,
        github: member.github,
        role: member.role
      },
      team: {
        teamId: team.teamId,
        teamName: team.teamName,
        university: team.university || 'SU',
        assignedMentor: team.assignedMentor,
        problemStatementId: team.problemStatementId,
        problemStatementLocked: team.problemStatementLocked,
        submissionLocked: team.submission?.isLocked || false
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Login processing failed.' });
  }
});

// GET /api/auth/session
app.get('/api/auth/session', requireAuth, async (req, res) => {
  const member = req.team.members.find(m => m.email.toLowerCase() === req.session.memberEmail.toLowerCase());
  res.json({
    member: {
      name: req.session.memberName,
      email: req.session.memberEmail,
      github: member ? member.github : '',
      role: req.session.role
    },
    team: {
      teamId: req.team.teamId,
      teamName: req.team.teamName,
      university: req.team.university || 'SU',
      assignedMentor: req.team.assignedMentor,
      problemStatementId: req.team.problemStatementId,
      problemStatementLocked: req.team.problemStatementLocked,
      problemStatementLockedAt: req.team.problemStatementLockedAt,
      members: req.team.members,
      submission: req.team.submission,
      activeSos: req.team.activeSos
    }
  });
});

// POST /api/auth/logout
app.post('/api/auth/logout', requireAuth, async (req, res) => {
  try {
    await Session.deleteOne({ token: req.session.token });
    await recordAuditLog({
      admin: { adminId: req.team.teamId, name: req.session.memberName, email: req.session.memberEmail },
      action: 'STUDENT_LOGOUT',
      targetType: 'STUDENT',
      targetId: req.team.teamId,
      details: { teamName: req.team.teamName, memberName: req.session.memberName, memberEmail: req.session.memberEmail },
      reason: `${req.session.memberName} (${req.team.teamName}) logged out of portal`,
      ipAddress: req.ip
    });
    res.json({ success: true, message: 'Session terminated.' });
  } catch (err) {
    res.status(500).json({ error: 'LOGOUT_FAILED', message: 'Failed to clear session.' });
  }
});

// POST /api/team/regenerate-passcode (LEADER ONLY)
app.post('/api/team/regenerate-passcode', authLimiter, requireAuth, requireLeader, async (req, res) => {
  try {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let codePart = '';
    for (let i = 0; i < 8; i++) {
      codePart += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const newPasscode = `PR-${codePart.slice(0, 4)}-${codePart.slice(4)}`;

    const newHash = hashPassword(newPasscode);
    req.team.passwordHash = newHash;
    await req.team.save();

    res.json({
      success: true,
      newPasscode,
      message: 'New password generated successfully. Share with your team immediately.'
    });
  } catch (err) {
    console.error('Passcode regeneration error:', err);
    res.status(500).json({ error: 'REGENERATE_FAILED', message: 'Could not regenerate passcode.' });
  }
});

/* ══════════════════════════════════════════════════
   2. ANNOUNCEMENTS & PROBLEM STATEMENTS
══════════════════════════════════════════════════ */

app.get('/api/announcements', async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 }).limit(10);
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Failed to fetch announcements.' });
  }
});

app.get('/api/problem-statements', async (req, res) => {
  try {
    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases.problemStatementsReleased) {
      return res.json({
        statements: [],
        isReleased: false,
        message: 'Problem statements will be unlocked at the official launch time by Hackathon Administration.'
      });
    }

    const statements = await ProblemStatement.find({ isLocked: { $ne: true } }).sort({ problemId: 1 });
    let selectedId = null;
    let isLocked = false;
    let lockedAt = null;

    if (req.headers.authorization) {
      const token = req.headers.authorization.split(' ')[1];
      const session = await Session.findOne({ token });
      if (session) {
        const team = await Team.findOne({ teamId: session.teamId });
        if (team) {
          selectedId = team.problemStatementId;
          isLocked = team.problemStatementLocked;
          lockedAt = team.problemStatementLockedAt;
        }
      }
    }

    res.json({ statements, selectedId, isLocked, lockedAt, isReleased: true });
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Failed to fetch problem statements.' });
  }
});

app.post('/api/team/select-problem-statement', requireAuth, requireLeader, async (req, res) => {
  try {
    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases.problemStatementsReleased) {
      return res.status(403).json({
        error: 'PHASE_LOCKED',
        message: 'Problem statement selection is currently locked by Hackathon Administration.'
      });
    }

    const { problemId } = req.body;
    if (!problemId) {
      return res.status(400).json({ error: 'MISSING_ID', message: 'problemId is required.' });
    }

    if (req.team.problemStatementLocked) {
      return res.status(400).json({
        error: 'SELECTION_LOCKED',
        message: 'Your team problem statement is already locked and cannot be changed.'
      });
    }

    const statement = await ProblemStatement.findOne({ problemId: problemId.trim().toUpperCase() });
    if (!statement) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Problem statement not found.' });
    }
    if (statement.isLocked) {
      return res.status(403).json({ error: 'STATEMENT_LOCKED', message: 'This problem statement is locked from selection.' });
    }

    req.team.problemStatementId = statement.problemId;
    req.team.problemStatementLocked = true;
    req.team.problemStatementLockedAt = new Date();
    await req.team.save();

    res.json({
      success: true,
      selectedId: req.team.problemStatementId,
      isLocked: req.team.problemStatementLocked,
      lockedAt: req.team.problemStatementLockedAt,
      statement
    });
  } catch (err) {
    res.status(500).json({ error: 'LOCK_FAILED', message: 'Failed to lock problem statement.' });
  }
});

/* ══════════════════════════════════════════════════
   3. STUDENT SUBMISSIONS & PDF RECEIPT
══════════════════════════════════════════════════ */

app.get('/api/submission/current', requireAuth, async (req, res) => {
  try {
    let selectedStatement = null;
    if (req.team.problemStatementId) {
      selectedStatement = await ProblemStatement.findOne({ problemId: req.team.problemStatementId });
    }

    const phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });

    res.json({
      round: 'Round 2 — Figma Specification & Progress Check',
      deadline: phases?.submissionDeadline || '2026-10-05T22:00:00.000Z',
      portalUnlocked: phases ? phases.submissionPortalUnlocked : true,
      pdfEnabled: phases ? Boolean(phases.certificatesEnabled) : false,
      nextRound: 'Round 3 — Final Production Code & Live URL (Opens 06 Oct, 10:00 AM)',
      submission: req.team.submission || {},
      problemStatement: selectedStatement,
      isLeader: req.session.role === 'LEADER'
    });
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Failed to load submission info.' });
  }
});

app.post('/api/submission/save-draft', requireAuth, requireLeader, async (req, res) => {
  try {
    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases.submissionPortalUnlocked) {
      return res.status(403).json({
        error: 'SUBMISSION_PORTAL_LOCKED',
        message: 'The submission portal is currently closed or locked by Hackathon Administration.'
      });
    }

    if (req.team.submission?.isLocked) {
      return res.status(400).json({
        error: 'SUBMISSION_LOCKED',
        message: 'Submission has already been permanently locked.'
      });
    }

    const { figmaUrl, githubUrl, deployUrl, notes } = req.body;

    req.team.submission = {
      figmaUrl: (figmaUrl || '').trim(),
      githubUrl: (githubUrl || '').trim(),
      deployUrl: (deployUrl || '').trim(),
      notes: (notes || '').trim(),
      isDraft: true,
      isLocked: false,
      submittedAt: new Date(),
      submittedBy: req.session.memberName
    };

    await req.team.save();

    res.json({
      success: true,
      message: 'Draft saved successfully.',
      submission: req.team.submission
    });
  } catch (err) {
    res.status(500).json({ error: 'DRAFT_FAILED', message: 'Failed to save draft.' });
  }
});

app.post('/api/submission/final-lock', requireAuth, requireLeader, async (req, res) => {
  try {
    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases.submissionPortalUnlocked) {
      return res.status(403).json({
        error: 'SUBMISSION_PORTAL_LOCKED',
        message: 'The submission portal is currently closed or locked by Hackathon Administration.'
      });
    }

    if (req.team.submission?.isLocked) {
      return res.status(400).json({
        error: 'SUBMISSION_LOCKED',
        message: 'Submission has already been permanently locked.'
      });
    }

    const { figmaUrl, githubUrl, deployUrl, notes } = req.body;

    if (!figmaUrl && !githubUrl) {
      return res.status(400).json({
        error: 'MISSING_DELIVERABLES',
        message: 'At least a Figma specification URL or GitHub repository URL is required for final lock.'
      });
    }

    const verificationCode = `PR-SUB-2026-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    req.team.submission = {
      figmaUrl: (figmaUrl || '').trim(),
      githubUrl: (githubUrl || '').trim(),
      deployUrl: (deployUrl || '').trim(),
      notes: (notes || '').trim(),
      isDraft: false,
      isLocked: true,
      submittedAt: new Date(),
      submittedBy: req.session.memberName,
      receiptCode: verificationCode
    };

    await req.team.save();

    await recordAuditLog({
      admin: { adminId: req.team.teamId, name: req.session.memberName, email: req.session.memberEmail },
      action: 'SUBMISSION_FINAL_LOCKED',
      targetType: 'TEAM',
      targetId: req.team.teamId,
      details: {
        receiptCode: verificationCode,
        figmaUrl: req.team.submission.figmaUrl,
        githubUrl: req.team.submission.githubUrl
      },
      reason: `Final project submission locked by leader ${req.session.memberName}`,
      ipAddress: req.ip
    });

    res.json({
      success: true,
      message: 'Submission permanently locked and receipt generated.',
      submission: req.team.submission
    });
  } catch (err) {
    res.status(500).json({ error: 'LOCK_FAILED', message: 'Failed to lock final submission.' });
  }
});

app.get('/api/submission/receipt', requireAuth, async (req, res) => {
  try {
    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases.certificatesEnabled) {
      return res.status(403).json({
        error: 'PDF_GENERATION_DISABLED',
        message: 'Official submission PDF receipt download is locked. Hackathon administration has not opened PDF generation yet.'
      });
    }

    if (!req.team.submission?.isLocked) {
      return res.status(400).json({
        error: 'NOT_FINAL_LOCKED',
        message: 'Submission receipt is only generated after final lock.'
      });
    }

    let problemStatement = null;
    if (req.team.problemStatementId) {
      problemStatement = await ProblemStatement.findOne({ problemId: req.team.problemStatementId });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="PixelRush_Receipt_${req.team.teamId}.pdf"`);

    generateSubmissionReceipt(req.team, problemStatement, res);
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ error: 'RECEIPT_FAILED', message: 'Failed to generate PDF receipt.' });
    }
  }
});

// GET /api/team/certificate (Authenticated student participation certificate)
app.get('/api/team/certificate', requireAuth, async (req, res) => {
  try {
    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases.certificatesEnabled) {
      return res.status(403).json({
        error: 'CERTIFICATES_PENDING',
        message: 'Certificates are not yet available. PDF generation is currently pending administrative release.'
      });
    }

    const member = req.team.members?.find(m => m.email.toLowerCase() === req.session.memberEmail?.toLowerCase());
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="PixelRush_Certificate_${req.team.teamId}.pdf"`);

    generateCertificatePdf(req.team, member, res);
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ error: 'CERTIFICATE_FAILED', message: 'Failed to generate participation certificate.' });
    }
  }
});

// GET /api/certificates/:teamId (Public/token verification certificate download)
app.get('/api/certificates/:teamId', async (req, res) => {
  try {
    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases.certificatesEnabled) {
      return res.status(403).json({
        error: 'CERTIFICATES_PENDING',
        message: 'Certificates are not yet available. PDF generation is currently pending administrative release.'
      });
    }

    const team = await Team.findOne({ teamId: req.params.teamId.toUpperCase() });
    if (!team) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Team not found.' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="PixelRush_Certificate_${team.teamId}.pdf"`);

    generateCertificatePdf(team, null, res);
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ error: 'CERTIFICATE_FAILED', message: 'Failed to serve certificate.' });
    }
  }
});

/* ══════════════════════════════════════════════════
   4. STUDENT SOS HELP & BIDIRECTIONAL SYNC
══════════════════════════════════════════════════ */

// Student Calls SOS
app.post('/api/mentor-help', requireAuth, async (req, res) => {
  try {
    const active = req.team.activeSos;
    const now = Date.now();

    if (active && (active.status === 'PENDING' || active.status === 'ON_THE_WAY')) {
      const elapsed = (now - new Date(active.requestedAt).getTime()) / 1000;
      if (elapsed < 300) {
        return res.status(429).json({
          error: 'COOLDOWN_ACTIVE',
          message: `Active help request pending for ${req.team.assignedMentor.name}. Please wait a few moments.`,
          activeSos: active
        });
      }
    }

    req.team.activeSos = {
      requestedBy: req.session.memberEmail,
      requestedByName: req.session.memberName,
      status: 'PENDING',
      requestedAt: new Date(),
      resolvedBy: null,
      resolvedByName: null,
      resolvedAt: null,
      resolvedRole: null
    };

    await req.team.save();

    // Create HelpTicket for the Real-Time Mentor Queue
    const ticketId = `SOS-${Date.now().toString(36).toUpperCase().slice(-5)}`;
    const newTicket = await HelpTicket.create({
      ticketId,
      teamId: req.team.teamId,
      teamName: req.team.teamName,
      deskNumber: req.team.deskNumber || 'Desk Unassigned',
      callerName: req.session.memberName,
      callerEmail: req.session.memberEmail,
      track: req.team.assignedMentor?.track || 'UI Architecture',
      status: 'OPEN',
      requestedAt: new Date()
    });

    // Broadcast in real time to all mentors
    io.to('mentors').emit('sos:new', newTicket);
    io.to(`team:${req.team.teamId}`).emit('sos:status', req.team.activeSos);

    console.log(`🚨 Broadcast SOS ticket ${ticketId} to all mentors from Team ${req.team.teamId}`);

    res.json({
      success: true,
      message: `Help request dispatched to ${req.team.assignedMentor.name}.`,
      activeSos: req.team.activeSos,
      mentor: req.team.assignedMentor,
      ticket: newTicket
    });
  } catch (err) {
    console.error('Mentor help error:', err);
    res.status(500).json({ error: 'HELP_REQUEST_FAILED', message: 'Could not submit help request.' });
  }
});

app.get('/api/mentor-help/status', requireAuth, async (req, res) => {
  res.json({
    activeSos: req.team.activeSos || { status: 'NONE' },
    mentor: req.team.assignedMentor
  });
});

// Student Leader Resolves SOS
app.post('/api/mentor-help/resolve', requireAuth, requireLeader, async (req, res) => {
  try {
    const active = req.team.activeSos;
    if (!active || active.status === 'NONE' || active.status === 'RESOLVED') {
      return res.status(400).json({
        error: 'NO_ACTIVE_REQUEST',
        message: 'There is no active pending help request to resolve.'
      });
    }

    req.team.activeSos = {
      ...active.toObject(),
      status: 'RESOLVED',
      resolvedBy: req.session.memberEmail,
      resolvedByName: req.session.memberName,
      resolvedRole: 'LEADER',
      resolvedAt: new Date()
    };

    await req.team.save();

    // Reconcile in HelpTicket collection
    const openTicket = await HelpTicket.findOne({
      teamId: req.team.teamId,
      status: { $in: ['OPEN', 'CLAIMED', 'EN_ROUTE'] }
    }).sort({ requestedAt: -1 });

    if (openTicket) {
      openTicket.status = 'RESOLVED';
      openTicket.resolvedAt = new Date();
      openTicket.resolvedBy = {
        id: req.session.memberEmail,
        name: req.session.memberName,
        role: 'LEADER'
      };
      openTicket.notes = openTicket.notes ? `${openTicket.notes} (Resolved by student leader)` : 'Resolved by student leader';
      await openTicket.save();

      // Emit to mentors queue
      io.to('mentors').emit('sos:updated', openTicket);
    }

    io.to(`team:${req.team.teamId}`).emit('sos:status', req.team.activeSos);

    res.json({
      success: true,
      message: 'Help request marked as resolved by leader.',
      activeSos: req.team.activeSos
    });
  } catch (err) {
    res.status(500).json({ error: 'RESOLVE_FAILED', message: 'Could not resolve help request.' });
  }
});

/* ══════════════════════════════════════════════════
   5. MENTOR AUTHENTICATION & SESSIONS
══════════════════════════════════════════════════ */

// POST /api/mentor/auth/login
app.post('/api/mentor/auth/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        error: 'MISSING_FIELDS',
        message: 'Mentor email and password are required.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const mentor = await Mentor.findOne({ email: cleanEmail }).select('+passwordHash');
    if (!mentor) {
      await recordAuditLog({
        admin: { mentorId: 'UNKNOWN', name: cleanEmail, email: cleanEmail },
        action: 'MENTOR_LOGIN_FAILED',
        targetType: 'MENTOR',
        targetId: 'MENTOR_PORTAL',
        details: { email: cleanEmail, reason: 'Mentor account not found' },
        reason: `Failed mentor login attempt: Account not found (${cleanEmail})`,
        ipAddress: req.ip
      });
      return res.status(401).json({
        error: 'INVALID_CREDENTIALS',
        message: 'Mentor account not found with this email address.'
      });
    }

    const incomingHash = hashPassword(password.trim());
    if (incomingHash !== mentor.passwordHash) {
      await recordAuditLog({
        admin: { mentorId: mentor.mentorId, name: mentor.name, email: mentor.email },
        action: 'MENTOR_LOGIN_FAILED',
        targetType: 'MENTOR',
        targetId: mentor.mentorId,
        details: { email: cleanEmail, reason: 'Incorrect password' },
        reason: `Failed mentor login attempt: Incorrect password for ${mentor.name}`,
        ipAddress: req.ip
      });
      return res.status(401).json({
        error: 'INVALID_CREDENTIALS',
        message: 'Incorrect password for mentor account.'
      });
    }

    // Generate secure mentor session token
    const token = `mnt_${crypto.randomBytes(32).toString('hex')}`;
    await MentorSession.create({
      token,
      mentorId: mentor.mentorId,
      name: mentor.name,
      email: mentor.email,
      track: mentor.track
    });

    await recordAuditLog({
      admin: { mentorId: mentor.mentorId, name: mentor.name, email: mentor.email },
      action: 'MENTOR_LOGIN',
      targetType: 'MENTOR',
      targetId: mentor.mentorId,
      details: { mentorName: mentor.name, track: mentor.track },
      reason: `${mentor.name} (Mentor) logged into /pixelmento`,
      ipAddress: req.ip
    });

    console.log(`👨‍🏫 Mentor Logged In: ${mentor.name} (${mentor.mentorId})`);


    res.json({
      token,
      mentor: {
        mentorId: mentor.mentorId,
        name: mentor.name,
        email: mentor.email,
        track: mentor.track,
        university: mentor.university || 'SU',
        zone: mentor.zone,
        avatar: mentor.avatar || '',
        assignedTeams: mentor.assignedTeams || []
      }
    });
  } catch (err) {
    console.error('Mentor login error:', err);
    res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Mentor login failed.' });
  }
});

// GET /api/mentor/auth/session
app.get('/api/mentor/auth/session', requireMentorAuth, async (req, res) => {
  res.json({
    mentor: {
      mentorId: req.mentor.mentorId,
      name: req.mentor.name,
      email: req.mentor.email,
      track: req.mentor.track,
      university: req.mentor.university || 'SU',
      zone: req.mentor.zone,
      avatar: req.mentor.avatar || '',
      assignedTeams: req.mentor.assignedTeams || []
    }
  });
});

// POST /api/mentor/auth/logout
app.post('/api/mentor/auth/logout', requireMentorAuth, async (req, res) => {
  try {
    await MentorSession.deleteOne({ token: req.mentorSession.token });
    await recordAuditLog({
      admin: { mentorId: req.mentor.mentorId, name: req.mentor.name, email: req.mentor.email },
      action: 'MENTOR_LOGOUT',
      targetType: 'MENTOR',
      targetId: req.mentor.mentorId,
      details: { mentorName: req.mentor.name, track: req.mentor.track },
      reason: `${req.mentor.name} (Mentor) logged out of /pixelmento`,
      ipAddress: req.ip
    });
    res.json({ success: true, message: 'Mentor session cleared.' });
  } catch (err) {
    res.status(500).json({ error: 'LOGOUT_FAILED', message: 'Failed to logout.' });
  }
});

/* ══════════════════════════════════════════════════
   6. REAL-TIME SOS HELP QUEUE (MENTOR ACTIONS)
══════════════════════════════════════════════════ */

// GET /api/mentor/sos/queue - Filtered to mentor's assigned teams
app.get('/api/mentor/sos/queue', requireMentorAuth, async (req, res) => {
  try {
    const { status, scope } = req.query;

    // Find all teams assigned to this mentor
    const assignedTeamsFromDb = await Team.find({
      $or: [
        { 'assignedMentor.mentorId': req.mentor.mentorId },
        { teamId: { $in: req.mentor.assignedTeams || [] } }
      ]
    }).select('teamId').lean();

    const assignedTeamIds = Array.from(new Set([
      ...(req.mentor.assignedTeams || []),
      ...assignedTeamsFromDb.map(t => t.teamId)
    ]));

    let query = {};
    // Only show tickets for mentor's assigned teams unless scope=ALL
    if (scope !== 'ALL') {
      query.teamId = { $in: assignedTeamIds };
    }

    if (status && status !== 'ALL') {
      if (status === 'ACTIVE') {
        query.status = { $ne: 'RESOLVED' };
      } else {
        query.status = status;
      }
    }

    const tickets = await HelpTicket.find(query).sort({ requestedAt: -1 }).limit(50);
    
    // Compute badge counts for assigned teams
    const baseCountQuery = scope === 'ALL' ? {} : { teamId: { $in: assignedTeamIds } };
    const allAssignedTickets = await HelpTicket.find(baseCountQuery).limit(200);

    const counts = {
      pending: allAssignedTickets.filter(t => t.status === 'PENDING' || t.status === 'OPEN').length,
      claimed: allAssignedTickets.filter(t => t.status === 'CLAIMED').length,
      enRoute: allAssignedTickets.filter(t => t.status === 'EN_ROUTE').length,
      resolved: allAssignedTickets.filter(t => t.status === 'RESOLVED').length,
    };

    res.json({ tickets, counts, assignedTeamIds });
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Failed to load SOS queue.' });
  }
});

// POST /api/mentor/sos/:ticketId/claim
app.post('/api/mentor/sos/:ticketId/claim', requireMentorAuth, async (req, res) => {
  try {
    const { ticketId } = req.params;
    const ticket = await HelpTicket.findOne({ ticketId });
    if (!ticket) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Ticket not found.' });
    }

    if (ticket.status !== 'OPEN' && ticket.status !== 'PENDING') {
      return res.status(400).json({
        error: 'ALREADY_CLAIMED',
        message: `Ticket already claimed by ${ticket.claimedBy?.mentorName || 'another mentor'}.`
      });
    }

    ticket.status = 'CLAIMED';
    ticket.claimedBy = {
      mentorId: req.mentor.mentorId,
      mentorName: req.mentor.name,
      claimedAt: new Date()
    };
    await ticket.save();

    // Broadcast update to all mentors
    io.to('mentors').emit('sos:updated', ticket);

    res.json({ success: true, ticket });
  } catch (err) {
    res.status(500).json({ error: 'CLAIM_FAILED', message: 'Could not claim ticket.' });
  }
});

// POST /api/mentor/sos/:ticketId/en-route
app.post('/api/mentor/sos/:ticketId/en-route', requireMentorAuth, async (req, res) => {
  try {
    const { ticketId } = req.params;
    const ticket = await HelpTicket.findOne({ ticketId });
    if (!ticket) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Ticket not found.' });
    }

    ticket.status = 'EN_ROUTE';
    ticket.enRouteAt = new Date();
    await ticket.save();

    // Update team activeSos
    const team = await Team.findOne({ teamId: ticket.teamId });
    if (team && team.activeSos) {
      team.activeSos.status = 'ON_THE_WAY';
      await team.save();
      io.to(`team:${team.teamId}`).emit('sos:status', team.activeSos);
    }

    io.to('mentors').emit('sos:updated', ticket);

    res.json({ success: true, ticket });
  } catch (err) {
    res.status(500).json({ error: 'UPDATE_FAILED', message: 'Could not update status to en route.' });
  }
});

// POST /api/mentor/sos/:ticketId/resolve
app.post('/api/mentor/sos/:ticketId/resolve', requireMentorAuth, async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { note, notes } = req.body;

    const ticket = await HelpTicket.findOne({ ticketId });
    if (!ticket) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Ticket not found.' });
    }

    ticket.status = 'RESOLVED';
    ticket.resolvedAt = new Date();
    ticket.resolvedBy = {
      id: req.mentor.mentorId,
      mentorId: req.mentor.mentorId,
      name: req.mentor.name,
      mentorName: req.mentor.name,
      role: 'MENTOR'
    };
    const finalNote = (notes || note || '').trim();
    if (finalNote) {
      ticket.notes = finalNote;
    }
    await ticket.save();

    // Update team activeSos
    const team = await Team.findOne({ teamId: ticket.teamId });
    if (team && team.activeSos) {
      team.activeSos.status = 'RESOLVED';
      team.activeSos.resolvedBy = req.mentor.email;
      team.activeSos.resolvedByName = req.mentor.name;
      team.activeSos.resolvedRole = 'MENTOR';
      team.activeSos.resolvedAt = new Date();
      await team.save();
      io.to(`team:${team.teamId}`).emit('sos:status', team.activeSos);
    }

    io.to('mentors').emit('sos:updated', ticket);

    res.json({ success: true, ticket });
  } catch (err) {
    res.status(500).json({ error: 'RESOLVE_FAILED', message: 'Could not resolve ticket.' });
  }
});

/* ══════════════════════════════════════════════════
   7. THREE-ROUND EVALUATION ENGINE
══════════════════════════════════════════════════ */

// Max Points Per Category Rules
const CATEGORY_CAPS = {
  round1: {
    technicalArchitecture: 30,
    problemUnderstanding: 30,
    wireframesFigma: 20,
    milestonePacing: 20
  },
  round2: {
    codeQualityStructure: 30,
    coreLogicIntegration: 25,
    gitHygieneCommits: 20,
    midwayProgressFeasibility: 25
  },
  round3: {
    featureCompleteness: 30,
    uiPolishUxPolish: 25,
    innovationEdge: 25,
    presentationClarity: 20
  }
};

// GET /api/mentor/evaluate/:teamId
app.get('/api/mentor/evaluate/:teamId', requireMentorAuth, async (req, res) => {
  try {
    const team = await Team.findOne({ teamId: req.params.teamId.toUpperCase() });
    if (!team) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Team not found.' });
    }

    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });

    const r1 = team.scores?.round1 || { categories: {}, total: 0, isLocked: false };
    const r2 = team.scores?.round2 || { categories: {}, total: 0, isLocked: false };
    const r3 = team.scores?.round3 || { categories: {}, total: 0, isLocked: false };

    const grandTotal = (r1.total || 0) + (r2.total || 0) + (r3.total || 0);

    res.json({
      teamId: team.teamId,
      teamName: team.teamName,
      track: team.track || team.assignedMentor?.track || 'General Track',
      deskNumber: team.deskNumber || 'Desk Unassigned',
      activeRounds: {
        round1: Boolean(phases.round1Active),
        round2: Boolean(phases.round2Active),
        round3: Boolean(phases.round3Active)
      },
      scores: {
        round1: {
          scores: r1.categories || {},
          totalScore: r1.total || 0,
          notes: r1.notes || '',
          isLocked: r1.isLocked || false,
          lockedAt: r1.lockedAt || null,
          evaluatedBy: r1.mentorId ? { mentorId: r1.mentorId, mentorName: r1.mentorName } : null
        },
        round2: {
          scores: r2.categories || {},
          totalScore: r2.total || 0,
          notes: r2.notes || '',
          isLocked: r2.isLocked || false,
          lockedAt: r2.lockedAt || null,
          evaluatedBy: r2.mentorId ? { mentorId: r2.mentorId, mentorName: r2.mentorName } : null
        },
        round3: {
          scores: r3.categories || {},
          totalScore: r3.total || 0,
          notes: r3.notes || '',
          isLocked: r3.isLocked || false,
          lockedAt: r3.lockedAt || null,
          evaluatedBy: r3.mentorId ? { mentorId: r3.mentorId, mentorName: r3.mentorName } : null
        },
        grandTotal
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Could not load team evaluation.' });
  }
});

// POST /api/mentor/evaluate/:teamId/draft
app.post('/api/mentor/evaluate/:teamId/draft', requireMentorAuth, async (req, res) => {
  try {
    let roundKey = req.body.round;
    if (!roundKey && req.body.roundNumber) {
      roundKey = `round${req.body.roundNumber}`;
    }

    if (!roundKey || !['round1', 'round2', 'round3'].includes(roundKey)) {
      return res.status(400).json({ error: 'INVALID_ROUND', message: 'Invalid evaluation round.' });
    }

    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    if (roundKey === 'round1' && !phases.round1Active) {
      return res.status(403).json({ error: 'ROUND_INACTIVE', message: 'Round 1 evaluation is currently closed by Hackathon Administration.' });
    }
    if (roundKey === 'round2' && !phases.round2Active) {
      return res.status(403).json({ error: 'ROUND_INACTIVE', message: 'Round 2 evaluation is currently closed by Hackathon Administration.' });
    }
    if (roundKey === 'round3' && !phases.round3Active) {
      return res.status(403).json({ error: 'ROUND_INACTIVE', message: 'Round 3 evaluation is currently closed by Hackathon Administration.' });
    }

    const team = await Team.findOne({ teamId: req.params.teamId.toUpperCase() });
    if (!team) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Team not found.' });
    }

    if (team.scores?.[roundKey]?.isLocked) {
      return res.status(400).json({
        error: 'ROUND_LOCKED',
        message: `${roundKey.toUpperCase()} score is already locked and immutable.`
      });
    }

    const incomingCats = req.body.scores || req.body.categories || {};
    const caps = CATEGORY_CAPS[roundKey];
    let total = 0;
    const validatedCats = {};

    for (const key of Object.keys(caps)) {
      const val = Number(incomingCats[key] || 0);
      if (val < 0 || val > caps[key]) {
        return res.status(400).json({
          error: 'CAP_EXCEEDED',
          message: `${key} exceeds maximum boundary of ${caps[key]} points.`
        });
      }
      validatedCats[key] = val;
      total += val;
    }

    if (!team.scores) team.scores = {};
    team.scores[roundKey] = {
      categories: validatedCats,
      total,
      notes: req.body.notes || '',
      isLocked: false,
      mentorId: req.mentor.mentorId,
      mentorName: req.mentor.name,
      updatedAt: new Date()
    };

    await team.save();

    const grandTotal = (team.scores.round1?.total || 0) + (team.scores.round2?.total || 0) + (team.scores.round3?.total || 0);

    res.json({
      success: true,
      message: `${roundKey.toUpperCase()} draft saved.`,
      round: {
        scores: team.scores[roundKey].categories,
        totalScore: team.scores[roundKey].total,
        notes: team.scores[roundKey].notes,
        isLocked: false,
        evaluatedBy: { mentorId: req.mentor.mentorId, mentorName: req.mentor.name }
      },
      grandTotal
    });
  } catch (err) {
    res.status(500).json({ error: 'SAVE_FAILED', message: 'Failed to save score draft.' });
  }
});

// POST /api/mentor/evaluate/:teamId/lock
app.post('/api/mentor/evaluate/:teamId/lock', requireMentorAuth, async (req, res) => {
  try {
    let roundKey = req.body.round;
    if (!roundKey && req.body.roundNumber) {
      roundKey = `round${req.body.roundNumber}`;
    }

    if (!roundKey || !['round1', 'round2', 'round3'].includes(roundKey)) {
      return res.status(400).json({ error: 'INVALID_ROUND', message: 'Invalid evaluation round.' });
    }

    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    if (roundKey === 'round1' && !phases.round1Active) {
      return res.status(403).json({ error: 'ROUND_INACTIVE', message: 'Round 1 evaluation is currently closed by Hackathon Administration.' });
    }
    if (roundKey === 'round2' && !phases.round2Active) {
      return res.status(403).json({ error: 'ROUND_INACTIVE', message: 'Round 2 evaluation is currently closed by Hackathon Administration.' });
    }
    if (roundKey === 'round3' && !phases.round3Active) {
      return res.status(403).json({ error: 'ROUND_INACTIVE', message: 'Round 3 evaluation is currently closed by Hackathon Administration.' });
    }

    const team = await Team.findOne({ teamId: req.params.teamId.toUpperCase() });
    if (!team) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Team not found.' });
    }

    if (team.scores?.[roundKey]?.isLocked) {
      return res.status(400).json({
        error: 'ROUND_LOCKED',
        message: `${roundKey.toUpperCase()} score is already permanently locked.`
      });
    }

    const incomingCats = req.body.scores || req.body.categories || {};
    const caps = CATEGORY_CAPS[roundKey];
    let total = 0;
    const validatedCats = {};

    for (const key of Object.keys(caps)) {
      const val = Number(incomingCats[key] || 0);
      if (val < 0 || val > caps[key]) {
        return res.status(400).json({
          error: 'CAP_EXCEEDED',
          message: `${key} score (${val}) exceeds allowed cap of ${caps[key]} points.`
        });
      }
      validatedCats[key] = val;
      total += val;
    }

    if (total > 100) {
      return res.status(400).json({ error: 'TOTAL_EXCEEDED', message: 'Total round points cannot exceed 100.' });
    }

    if (!team.scores) team.scores = {};
    team.scores[roundKey] = {
      categories: validatedCats,
      total,
      notes: req.body.notes || '',
      isLocked: true,
      lockedAt: new Date(),
      mentorId: req.mentor.mentorId,
      mentorName: req.mentor.name,
      updatedAt: new Date()
    };

    await team.save();

    console.log(`🔒 ${roundKey.toUpperCase()} score (${total}/100) LOCKED for Team ${team.teamId} by ${req.mentor.name}`);

    // Notify leaderboard update
    io.emit('leaderboard:update');

    const grandTotal = (team.scores.round1?.total || 0) + (team.scores.round2?.total || 0) + (team.scores.round3?.total || 0);

    res.json({
      success: true,
      message: `${roundKey.toUpperCase()} score permanently locked.`,
      round: {
        scores: team.scores[roundKey].categories,
        totalScore: team.scores[roundKey].total,
        notes: team.scores[roundKey].notes,
        isLocked: true,
        lockedAt: team.scores[roundKey].lockedAt,
        evaluatedBy: { mentorId: req.mentor.mentorId, mentorName: req.mentor.name }
      },
      grandTotal
    });
  } catch (err) {
    res.status(500).json({ error: 'LOCK_FAILED', message: 'Could not lock round score.' });
  }
});

/* ══════════════════════════════════════════════════
   8. FLOOR DIRECTORY & INSPECTION
══════════════════════════════════════════════════ */

// GET /api/mentor/teams
app.get('/api/mentor/teams', requireMentorAuth, async (req, res) => {
  try {
    const { track, search } = req.query;
    let query = {};
    if (track && track !== 'ALL') {
      query.$or = [
        { track: track },
        { 'assignedMentor.track': track },
        { problemStatementId: track }
      ];
    }
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { teamName: regex },
        { teamId: regex },
        { deskNumber: regex }
      ];
    }

    const teams = await Team.find(query).sort({ teamId: 1 });
    
    // Map with summary details matching TeamDirectoryItem
    const result = teams.map(t => {
      const r1Locked = t.scores?.round1?.isLocked || false;
      const r2Locked = t.scores?.round2?.isLocked || false;
      const r3Locked = t.scores?.round3?.isLocked || false;

      const r1Total = t.scores?.round1?.total || 0;
      const r2Total = t.scores?.round2?.total || 0;
      const r3Total = t.scores?.round3?.total || 0;
      const grandTotal = (r1Locked ? r1Total : 0) + (r2Locked ? r2Total : 0) + (r3Locked ? r3Total : 0);

      return {
        teamId: t.teamId,
        teamName: t.teamName,
        deskNumber: t.deskNumber || 'Desk Unassigned',
        track: t.track || t.assignedMentor?.track || 'General Track',
        problemStatementId: t.problemStatementId || null,
        memberCount: t.members?.length || 0,
        assignedMentor: t.assignedMentor || { name: 'Prof. Devang Patel', track: 'General Track' },
        submission: {
          figmaUrl: t.submission?.figmaUrl || '',
          githubUrl: t.submission?.githubUrl || '',
          deployUrl: t.submission?.deployUrl || '',
          isDraft: t.submission?.isDraft || false,
          isLocked: t.submission?.isLocked || false
        },
        activeSos: {
          status: t.activeSos?.status || 'NONE',
          requestedAt: t.activeSos?.requestedAt || null
        },
        scores: {
          round1Total: r1Total,
          round2Total: r2Total,
          round3Total: r3Total,
          grandTotal,
          r1Locked,
          r2Locked,
          r3Locked
        },
        flagsCount: t.flags?.length || 0
      };
    });

    res.json({ teams: result, total: result.length });
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Failed to fetch floor teams.' });
  }
});

// GET /api/mentor/teams/:teamId/details
app.get('/api/mentor/teams/:teamId/details', requireMentorAuth, async (req, res) => {
  try {
    const team = await Team.findOne({ teamId: req.params.teamId.toUpperCase() });
    if (!team) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Team not found.' });
    }

    const tickets = await HelpTicket.find({ teamId: team.teamId }).sort({ requestedAt: -1 });

    const r1 = team.scores?.round1 || { categories: {}, total: 0, isLocked: false };
    const r2 = team.scores?.round2 || { categories: {}, total: 0, isLocked: false };
    const r3 = team.scores?.round3 || { categories: {}, total: 0, isLocked: false };

    res.json({
      teamId: team.teamId,
      teamName: team.teamName,
      deskNumber: team.deskNumber,
      track: team.track || team.assignedMentor?.track || 'General Track',
      members: team.members,
      problemStatementId: team.problemStatementId,
      assignedMentor: team.assignedMentor || { name: 'Prof. Devang Patel', track: 'General Track' },
      submission: team.submission,
      scores: {
        round1: {
          scores: r1.categories || {},
          totalScore: r1.total || 0,
          notes: r1.notes || '',
          isLocked: r1.isLocked || false,
          lockedAt: r1.lockedAt || null,
          evaluatedBy: r1.mentorId ? { mentorId: r1.mentorId, mentorName: r1.mentorName } : null
        },
        round2: {
          scores: r2.categories || {},
          totalScore: r2.total || 0,
          notes: r2.notes || '',
          isLocked: r2.isLocked || false,
          lockedAt: r2.lockedAt || null,
          evaluatedBy: r2.mentorId ? { mentorId: r2.mentorId, mentorName: r2.mentorName } : null
        },
        round3: {
          scores: r3.categories || {},
          totalScore: r3.total || 0,
          notes: r3.notes || '',
          isLocked: r3.isLocked || false,
          lockedAt: r3.lockedAt || null,
          evaluatedBy: r3.mentorId ? { mentorId: r3.mentorId, mentorName: r3.mentorName } : null
        },
        grandTotal: (r1.isLocked ? r1.total : 0) + (r2.isLocked ? r2.total : 0) + (r3.isLocked ? r3.total : 0)
      },
      flags: (team.flags || []).map(f => ({
        flagId: f._id || `FLG-${Date.now()}`,
        mentorId: f.flaggedBy || 'MNT-01',
        mentorName: f.mentorName || 'Official Evaluator',
        reason: f.reason,
        details: f.details || f.note || '',
        flaggedAt: f.timestamp || f.flaggedAt || new Date()
      })),
      pastSos: tickets
    });
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Failed to load team details.' });
  }
});

// POST /api/mentor/teams/:teamId/flag
app.post('/api/mentor/teams/:teamId/flag', requireMentorAuth, async (req, res) => {
  try {
    const { reason, note, details } = req.body;
    if (!reason) {
      return res.status(400).json({ error: 'MISSING_REASON', message: 'Violation reason is required.' });
    }

    const team = await Team.findOne({ teamId: req.params.teamId.toUpperCase() });
    if (!team) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Team not found.' });
    }

    if (!team.flags) team.flags = [];
    const newFlag = {
      flaggedBy: req.mentor.mentorId,
      mentorName: req.mentor.name,
      reason: reason.trim(),
      details: (details || note || '').trim(),
      timestamp: new Date()
    };
    team.flags.push(newFlag);

    await team.save();

    console.log(`⚠️ Team ${team.teamId} flagged by ${req.mentor.name}: ${reason}`);

    res.json({ success: true, message: `Violation logged against ${team.teamId}`, flags: team.flags });
  } catch (err) {
    res.status(500).json({ error: 'FLAG_FAILED', message: 'Could not record flag.' });
  }
});

/* ══════════════════════════════════════════════════
   9. LEADERBOARD & AGGREGATE ANALYTICS
══════════════════════════════════════════════════ */

// GET /api/mentor/leaderboard
app.get('/api/mentor/leaderboard', requireMentorAuth, async (req, res) => {
  try {
    const teams = await Team.find();

    const ranked = teams.map(t => {
      const r1Locked = !!t.scores?.round1?.isLocked;
      const r2Locked = !!t.scores?.round2?.isLocked;
      const r3Locked = !!t.scores?.round3?.isLocked;

      const r1 = r1Locked ? (t.scores.round1.total || 0) : 0;
      const r2 = r2Locked ? (t.scores.round2.total || 0) : 0;
      const r3 = r3Locked ? (t.scores.round3.total || 0) : 0;

      // Sum strictly locked scores
      const totalLocked = r1 + r2 + r3;
      const lockedRoundsCount = (r1Locked ? 1 : 0) + (r2Locked ? 1 : 0) + (r3Locked ? 1 : 0);

      const status = lockedRoundsCount === 3 ? 'COMPLETE' : lockedRoundsCount > 0 ? 'IN_PROGRESS' : 'PENDING';

      return {
        teamId: t.teamId,
        teamName: t.teamName,
        university: t.university || 'SU',
        deskNumber: t.deskNumber || 'Unassigned',
        track: t.track || t.assignedMentor?.track || t.problemStatementId || 'General Track',
        round1Total: r1,
        round1Locked: r1Locked,
        round2Total: r2,
        round2Locked: r2Locked,
        round3Total: r3,
        round3Locked: r3Locked,
        grandTotal: totalLocked,
        status,
        lockedRoundsCount
      };
    });

    // Rank descending by grandTotal, then locked rounds count
    ranked.sort((a, b) => {
      if (b.grandTotal !== a.grandTotal) {
        return b.grandTotal - a.grandTotal;
      }
      return b.lockedRoundsCount - a.lockedRoundsCount;
    });

    const leaderboardWithRank = ranked.map((item, idx) => ({
      rank: idx + 1,
      teamId: item.teamId,
      teamName: item.teamName,
      university: item.university,
      track: item.track,
      deskNumber: item.deskNumber,
      round1Total: item.round1Total,
      round1Locked: item.round1Locked,
      round2Total: item.round2Total,
      round2Locked: item.round2Locked,
      round3Total: item.round3Total,
      round3Locked: item.round3Locked,
      grandTotal: item.grandTotal,
      status: item.status
    }));

    res.json({ leaderboard: leaderboardWithRank, lastUpdated: new Date().toISOString() });
  } catch (err) {
    console.error('LEADERBOARD ERR:', err);
    res.status(500).json({ error: 'LEADERBOARD_FAILED', message: err.message || 'Failed to aggregate leaderboard.' });
  }
});

// GET /api/leaderboard (Public / Student view with phase gate)
app.get('/api/leaderboard', async (req, res) => {
  try {
    const phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (phases && !phases.publicLeaderboardLive) {
      return res.json({
        leaderboard: [],
        isHidden: true,
        message: 'Public live leaderboard is currently locked by Hackathon Administration.'
      });
    }

    const teams = await Team.find({ status: 'active' });
    const ranked = teams.map(t => {
      const r1Locked = !!t.scores?.round1?.isLocked;
      const r2Locked = !!t.scores?.round2?.isLocked;
      const r3Locked = !!t.scores?.round3?.isLocked;

      const r1 = r1Locked ? (t.scores.round1.total || 0) : 0;
      const r2 = r2Locked ? (t.scores.round2.total || 0) : 0;
      const r3 = r3Locked ? (t.scores.round3.total || 0) : 0;

      const totalLocked = r1 + r2 + r3;
      const lockedRoundsCount = (r1Locked ? 1 : 0) + (r2Locked ? 1 : 0) + (r3Locked ? 1 : 0);
      const status = lockedRoundsCount === 3 ? 'COMPLETE' : lockedRoundsCount > 0 ? 'IN_PROGRESS' : 'PENDING';

      return {
        teamId: t.teamId,
        teamName: t.teamName,
        deskNumber: t.deskNumber || 'Unassigned',
        track: t.track || t.assignedMentor?.track || t.problemStatementId || 'General Track',
        round1Total: r1,
        round1Locked: r1Locked,
        round2Total: r2,
        round2Locked: r2Locked,
        round3Total: r3,
        round3Locked: r3Locked,
        grandTotal: totalLocked,
        status,
        lockedRoundsCount
      };
    });

    ranked.sort((a, b) => {
      if (b.grandTotal !== a.grandTotal) return b.grandTotal - a.grandTotal;
      return b.lockedRoundsCount - a.lockedRoundsCount;
    });

    const leaderboardWithRank = ranked.map((item, idx) => ({
      rank: idx + 1,
      ...item
    }));

    res.json({ leaderboard: leaderboardWithRank, isHidden: false, lastUpdated: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: 'LEADERBOARD_FAILED', message: 'Failed to aggregate public leaderboard.' });
  }
});

/* ══════════════════════════════════════════════════
   10. ADMIN COMMAND CENTER & GOVERNANCE APIs
   Isolated from Student & Mentor credentials
══════════════════════════════════════════════════ */


// 10.1 Admin Authentication
app.post('/api/admin/auth/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    const identifier = (email || '').trim();
    if (!identifier || !password) {
      return res.status(400).json({ error: 'MISSING_FIELDS', message: 'Email/Admin ID and password are required.' });
    }

    // Verify against DB with either email or adminId
    const admin = await Admin.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { adminId: identifier.toUpperCase() }
      ]
    }).select('+passwordHash');

    if (!admin) {
      await recordAuditLog({
        admin: { adminId: identifier, name: identifier, email: identifier },
        action: 'ADMIN_LOGIN_FAILED',
        targetType: 'ADMIN',
        targetId: 'ADMIN_PORTAL',
        details: { identifier, reason: 'Admin account not found in database' },
        reason: `Failed admin login attempt: Account not found in DB (${identifier})`,
        ipAddress: req.ip
      });
      return res.status(401).json({
        error: 'ACCESS_DENIED',
        message: 'Access Denied: Invalid administrative credentials. Account not found in database.'
      });
    }

    const hash = hashPassword(password.trim());
    if (hash !== admin.passwordHash) {
      await recordAuditLog({
        admin: { adminId: admin.adminId, name: admin.name, email: admin.email },
        action: 'ADMIN_LOGIN_FAILED',
        targetType: 'ADMIN',
        targetId: admin.adminId,
        details: { identifier, reason: 'Incorrect admin password' },
        reason: `Failed admin login attempt: Incorrect password for ${admin.name}`,
        ipAddress: req.ip
      });
      return res.status(401).json({
        error: 'ACCESS_DENIED',
        message: 'Access Denied: Invalid administrative credentials.'
      });
    }

    const token = crypto.randomBytes(32).toString('hex');
    await AdminSession.create({
      token,
      adminId: admin.adminId,
      name: admin.name,
      email: admin.email,
      role: admin.role
    });

    await recordAuditLog({
      admin,
      action: 'ADMIN_LOGIN',
      targetType: 'ADMIN',
      targetId: admin.adminId,
      details: { role: admin.role, loggedInAs: identifier },
      reason: 'Authorized administrator login',
      ipAddress: req.ip
    });

    res.json({
      token,
      admin: {
        adminId: admin.adminId,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ error: 'LOGIN_FAILED', message: 'Failed to process admin authentication.' });
  }
});

app.get('/api/admin/auth/session', requireAdminAuth, async (req, res) => {
  res.json({ admin: req.admin });
});

// List all registered administrators in database
app.get('/api/admin/admins', requireAdminAuth, async (req, res) => {
  try {
    const admins = await Admin.find().select('adminId name email role createdAt').sort({ createdAt: -1 }).lean();
    res.json({ admins });
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Failed to fetch admin accounts.' });
  }
});

// Create Master Admin or Operations Admin account in database
app.post('/api/admin/admins/create', requireAdminAuth, async (req, res) => {
  try {
    const { adminId, name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'MISSING_FIELDS', message: 'Admin name, email, and password are all required.' });
    }
    const cleanEmail = email.trim().toLowerCase();
    const cleanAdminId = (adminId?.trim() || `ADM-${String((await Admin.countDocuments()) + 1).padStart(2, '0')}`).toUpperCase();

    const existing = await Admin.findOne({
      $or: [{ email: cleanEmail }, { adminId: cleanAdminId }]
    });
    if (existing) {
      return res.status(400).json({
        error: 'ADMIN_EXISTS',
        message: existing.email === cleanEmail
          ? `An administrator with email "${cleanEmail}" already exists in the database.`
          : `An administrator with ID "${cleanAdminId}" already exists in the database.`
      });
    }

    const created = await Admin.create({
      adminId: cleanAdminId,
      name: name.trim(),
      email: cleanEmail,
      passwordHash: hashPassword(password.trim()),
      role: role === 'OPERATIONS' ? 'OPERATIONS' : 'SUPER_ADMIN'
    });

    await recordAuditLog({
      admin: req.admin,
      action: 'ADMIN_ACCOUNT_CREATED',
      targetType: 'ADMIN',
      targetId: created.adminId,
      details: { name: created.name, email: created.email, role: created.role },
      reason: `New ${created.role} (${created.adminId}) created by ${req.admin.name}`,
      ipAddress: req.ip
    });

    res.json({
      success: true,
      admin: {
        adminId: created.adminId,
        name: created.name,
        email: created.email,
        role: created.role,
        createdAt: created.createdAt
      },
      message: `Administrator "${created.name}" (${created.adminId}) created successfully in database.`
    });
  } catch (err) {
    res.status(500).json({ error: 'CREATE_FAILED', message: err.message || 'Failed to create administrator account.' });
  }
});

app.post('/api/admin/auth/logout', requireAdminAuth, async (req, res) => {
  try {
    await AdminSession.deleteOne({ token: req.adminToken });
    await recordAuditLog({
      admin: req.admin,
      action: 'ADMIN_LOGOUT',
      targetType: 'ADMIN',
      targetId: req.admin.adminId,
      reason: 'Administrator terminated session',
      ipAddress: req.ip
    });
    res.json({ success: true, message: 'Admin session terminated.' });
  } catch (err) {
    res.status(500).json({ error: 'LOGOUT_FAILED', message: 'Failed to logout admin.' });
  }
});

// 10.2 Master Event Phases & Countdown Matrix
app.get('/api/admin/phases', requireAdminAuth, async (req, res) => {
  try {
    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) {
      phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    }
    res.json({ phases });
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Failed to load event phases.' });
  }
});

app.patch('/api/admin/phases/toggle', requireAdminAuth, async (req, res) => {
  try {
    const { phaseKey, value, reason } = req.body;
    const validKeys = [
      'registrationsOpen',
      'problemStatementsReleased',
      'submissionPortalUnlocked',
      'round1Active',
      'round2Active',
      'round3Active',
      'finalistsLive',
      'certificatesEnabled',
      'publicLeaderboardLive'
    ];
    if (!validKeys.includes(phaseKey)) {
      return res.status(400).json({ error: 'INVALID_PHASE_KEY', message: `Invalid phase key: ${phaseKey}` });
    }
    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    const previousValue = phases[phaseKey];
    phases[phaseKey] = Boolean(value);
    phases.lastModifiedBy = { adminId: req.admin.adminId, adminName: req.admin.name };
    phases.lastModifiedAt = new Date();
    phases.history.push({
      phaseKey,
      previousValue,
      newValue: Boolean(value),
      changedBy: { adminId: req.admin.adminId, adminName: req.admin.name },
      reason: reason || 'Administrative phase update',
      timestamp: new Date()
    });
    await phases.save();
    await recordAuditLog({
      admin: req.admin,
      action: 'PHASE_TOGGLED',
      targetType: 'EVENT_PHASES',
      targetId: phaseKey,
      details: { phaseKey, previousValue, newValue: Boolean(value) },
      reason: reason || 'Administrative phase toggle',
      ipAddress: req.ip
    });
    io.emit('phases:updated', phases);
    res.json({ success: true, phases, message: `Phase ${phaseKey} updated to ${Boolean(value)}.` });
  } catch (err) {
    res.status(500).json({ error: 'TOGGLE_FAILED', message: 'Failed to toggle event phase.' });
  }
});

app.post('/api/admin/phases/countdown', requireAdminAuth, async (req, res) => {
  try {
    const { countdownTarget, submissionDeadline, reason } = req.body;
    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    if (countdownTarget) phases.countdownTarget = new Date(countdownTarget);
    if (submissionDeadline) phases.submissionDeadline = new Date(submissionDeadline);
    phases.lastModifiedBy = { adminId: req.admin.adminId, adminName: req.admin.name };
    phases.lastModifiedAt = new Date();
    await phases.save();
    await recordAuditLog({
      admin: req.admin,
      action: 'DEADLINE_EXTENDED',
      targetType: 'EVENT_PHASES',
      targetId: 'COUNTDOWN_MATRIX',
      details: { countdownTarget: phases.countdownTarget, submissionDeadline: phases.submissionDeadline },
      reason: reason || 'Global countdown/deadline configuration update',
      ipAddress: req.ip
    });
    io.emit('phases:updated', phases);
    res.json({ success: true, phases });
  } catch (err) {
    res.status(500).json({ error: 'COUNTDOWN_FAILED', message: 'Failed to update countdown.' });
  }
});

app.post('/api/admin/phases/extend-deadline', requireAdminAuth, async (req, res) => {
  try {
    const minutes = Number(req.body.minutes || 15);
    const reason = req.body.reason || `Grace extension: +${minutes} minutes`;
    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    const current = phases.submissionDeadline ? new Date(phases.submissionDeadline).getTime() : Date.now();
    phases.submissionDeadline = new Date(current + minutes * 60 * 1000);
    phases.lastModifiedBy = { adminId: req.admin.adminId, adminName: req.admin.name };
    phases.lastModifiedAt = new Date();
    await phases.save();
    await recordAuditLog({
      admin: req.admin,
      action: 'DEADLINE_EXTENDED',
      targetType: 'EVENT_PHASES',
      targetId: 'SUBMISSION_DEADLINE',
      details: { addedMinutes: minutes, newDeadline: phases.submissionDeadline },
      reason,
      ipAddress: req.ip
    });
    io.emit('phases:updated', phases);
    res.json({ success: true, phases, message: `Submission deadline extended by ${minutes} minutes.` });
  } catch (err) {
    res.status(500).json({ error: 'EXTEND_FAILED', message: 'Failed to extend deadline.' });
  }
});

app.post('/api/admin/phases/force-close-submissions', requireAdminAuth, async (req, res) => {
  try {
    const { reason } = req.body;
    let phases = await EventPhases.findOne({ key: 'GLOBAL_EVENT_STATE' });
    if (!phases) phases = await EventPhases.create({ key: 'GLOBAL_EVENT_STATE' });
    phases.submissionPortalUnlocked = false;
    phases.lastModifiedBy = { adminId: req.admin.adminId, adminName: req.admin.name };
    phases.lastModifiedAt = new Date();
    await phases.save();
    await recordAuditLog({
      admin: req.admin,
      action: 'FORCE_CLOSE_SUBMISSIONS',
      targetType: 'EVENT_PHASES',
      targetId: 'SUBMISSION_PORTAL',
      details: { submissionPortalUnlocked: false },
      reason: reason || 'Submissions forcibly closed by administrator',
      ipAddress: req.ip
    });
    io.emit('phases:updated', phases);
    res.json({ success: true, phases, message: 'Submission portal forcibly closed.' });
  } catch (err) {
    res.status(500).json({ error: 'CLOSE_FAILED', message: 'Failed to force-close submission portal.' });
  }
});

// 10.3 Global Telemetry & Pulse
app.get('/api/admin/telemetry', requireAdminAuth, async (req, res) => {
  try {
    const totalTeams = await Team.countDocuments({ status: { $ne: 'deleted' } });
    const activeTeams = await Team.countDocuments({ status: 'active' });
    const disqualifiedTeams = await Team.countDocuments({ status: 'disqualified' });
    const deletedTeams = await Team.countDocuments({ status: 'deleted' });

    const problemSelected = await Team.countDocuments({
      problemStatementId: { $ne: null },
      status: { $ne: 'deleted' }
    });
    const draftSubmissions = await Team.countDocuments({
      'submission.isDraft': true,
      'submission.isLocked': false,
      status: { $ne: 'deleted' }
    });
    const lockedSubmissions = await Team.countDocuments({
      'submission.isLocked': true,
      status: { $ne: 'deleted' }
    });

    const openSos = await HelpTicket.countDocuments({ status: { $in: ['OPEN', 'PENDING'] } });
    const inProgressSos = await HelpTicket.countDocuments({ status: { $in: ['CLAIMED', 'EN_ROUTE'] } });
    const resolvedSos = await HelpTicket.countDocuments({ status: 'RESOLVED' });

    const problemDist = await Team.aggregate([
      { $match: { status: { $ne: 'deleted' }, problemStatementId: { $ne: null } } },
      { $group: { _id: '$problemStatementId', count: { $sum: 1 } } }
    ]);

    const r1Count = await Team.countDocuments({ 'scores.round1.isLocked': true, status: 'active' });
    const r2Count = await Team.countDocuments({ 'scores.round2.isLocked': true, status: 'active' });
    const r3Count = await Team.countDocuments({ 'scores.round3.isLocked': true, status: 'active' });

    const mentorCount = await Mentor.countDocuments();

    res.json({
      totalTeams,
      activeTeams,
      disqualifiedTeams,
      deletedTeams,
      problemSelected,
      draftSubmissions,
      lockedSubmissions,
      sos: {
        open: openSos,
        inProgress: inProgressSos,
        resolved: resolvedSos,
        total: openSos + inProgressSos + resolvedSos
      },
      problemDistribution: problemDist.map(p => ({ problemId: p._id, count: p.count })),
      roundProgress: {
        round1: { evaluated: r1Count, total: activeTeams, percentage: activeTeams ? Math.round((r1Count / activeTeams) * 100) : 0 },
        round2: { evaluated: r2Count, total: activeTeams, percentage: activeTeams ? Math.round((r2Count / activeTeams) * 100) : 0 },
        round3: { evaluated: r3Count, total: activeTeams, percentage: activeTeams ? Math.round((r3Count / activeTeams) * 100) : 0 }
      },
      mentorCount
    });
  } catch (err) {
    console.error('Telemetry error:', err);
    res.status(500).json({ error: 'TELEMETRY_FAILED', message: 'Failed to aggregate telemetry data.' });
  }
});

// 10.4 Problem Statement Management
app.get('/api/admin/problem-statements', requireAdminAuth, async (req, res) => {
  try {
    const statements = await ProblemStatement.find().sort({ problemId: 1 }).lean();
    const counts = await Team.aggregate([
      { $match: { status: { $ne: 'deleted' }, problemStatementId: { $ne: null } } },
      { $group: { _id: '$problemStatementId', count: { $sum: 1 } } }
    ]);
    const countMap = {};
    counts.forEach(c => { countMap[c._id] = c.count; });
    const statementsWithCount = statements.map(s => ({
      ...s,
      teamCount: countMap[s.problemId] || 0
    }));
    res.json({ statements: statementsWithCount });
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Failed to fetch problem statements.' });
  }
});

app.post('/api/admin/problem-statements', requireAdminAuth, async (req, res) => {
  try {
    const { problemId, title, track, category, description, specs, deliverables, tags, isLocked } = req.body;
    if (!problemId || !title || !track) {
      return res.status(400).json({ error: 'MISSING_FIELDS', message: 'Problem ID, title, and track are required.' });
    }
    const existing = await ProblemStatement.findOne({ problemId: problemId.trim().toUpperCase() });
    if (existing) {
      return res.status(400).json({ error: 'DUPLICATE_ID', message: `Problem statement with ID ${problemId} already exists.` });
    }
    const created = await ProblemStatement.create({
      problemId: problemId.trim().toUpperCase(),
      title: title.trim(),
      track: track.trim(),
      category: category?.trim() || 'General',
      description: description?.trim() || '',
      specs: Array.isArray(specs) ? specs : (specs ? specs.split('\n').filter(Boolean) : []),
      deliverables: Array.isArray(deliverables) ? deliverables : (deliverables ? deliverables.split('\n').filter(Boolean) : []),
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : []),
      isLocked: Boolean(isLocked)
    });
    await recordAuditLog({
      admin: req.admin,
      action: 'PROBLEM_STATEMENT_CREATED',
      targetType: 'PROBLEM_STATEMENT',
      targetId: created.problemId,
      details: { title: created.title, track: created.track },
      reason: 'New problem statement created by administrator',
      ipAddress: req.ip
    });
    res.json({ success: true, statement: created });
  } catch (err) {
    res.status(500).json({ error: 'CREATE_FAILED', message: err.message || 'Failed to create problem statement.' });
  }
});

app.put('/api/admin/problem-statements/:problemId', requireAdminAuth, async (req, res) => {
  try {
    const statement = await ProblemStatement.findOne({ problemId: req.params.problemId.toUpperCase() });
    if (!statement) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Problem statement not found.' });
    }
    const { title, track, category, description, specs, deliverables, tags, isLocked } = req.body;
    if (title) statement.title = title.trim();
    if (track) statement.track = track.trim();
    if (category) statement.category = category.trim();
    if (description !== undefined) statement.description = description.trim();
    if (specs !== undefined) statement.specs = Array.isArray(specs) ? specs : specs.split('\n').filter(Boolean);
    if (deliverables !== undefined) statement.deliverables = Array.isArray(deliverables) ? deliverables : deliverables.split('\n').filter(Boolean);
    if (tags !== undefined) statement.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim()).filter(Boolean);
    if (isLocked !== undefined) statement.isLocked = Boolean(isLocked);
    await statement.save();
    await recordAuditLog({
      admin: req.admin,
      action: 'PROBLEM_STATEMENT_UPDATED',
      targetType: 'PROBLEM_STATEMENT',
      targetId: statement.problemId,
      details: { title: statement.title },
      reason: 'Problem statement specifications updated',
      ipAddress: req.ip
    });
    res.json({ success: true, statement });
  } catch (err) {
    res.status(500).json({ error: 'UPDATE_FAILED', message: 'Failed to update problem statement.' });
  }
});

app.patch('/api/admin/problem-statements/:problemId/toggle-lock', requireAdminAuth, async (req, res) => {
  try {
    const statement = await ProblemStatement.findOne({ problemId: req.params.problemId.toUpperCase() });
    if (!statement) return res.status(404).json({ error: 'NOT_FOUND', message: 'Problem statement not found.' });
    statement.isLocked = !statement.isLocked;
    await statement.save();
    await recordAuditLog({
      admin: req.admin,
      action: 'PROBLEM_STATEMENT_UPDATED',
      targetType: 'PROBLEM_STATEMENT',
      targetId: statement.problemId,
      details: { isLocked: statement.isLocked },
      reason: `Problem statement ${statement.isLocked ? 'locked' : 'unlocked'}`,
      ipAddress: req.ip
    });
    res.json({ success: true, isLocked: statement.isLocked, statement });
  } catch (err) {
    res.status(500).json({ error: 'TOGGLE_FAILED', message: 'Failed to toggle lock.' });
  }
});

app.post('/api/admin/problem-statements/:problemId/upload-pdf', requireAdminAuth, upload.single('pdf'), async (req, res) => {
  try {
    const statement = await ProblemStatement.findOne({ problemId: req.params.problemId.toUpperCase() });
    if (!statement) return res.status(404).json({ error: 'NOT_FOUND', message: 'Problem statement not found.' });
    if (!req.file) {
      return res.status(400).json({ error: 'NO_FILE', message: 'No file uploaded.' });
    }
    const validation = validatePdfMagicBytes(req.file.buffer);
    if (!validation.isValid) {
      return res.status(400).json({
        error: 'INVALID_FILE_HEADER',
        message: validation.error || 'Security validation failed: File binary header does not match %PDF- signature.'
      });
    }
    const safeFilename = sanitizeFilename(req.file.originalname);
    const storageName = `${statement.problemId}_${Date.now()}_${safeFilename}`;
    const filePath = path.join(UPLOAD_DIR, storageName);
    fs.writeFileSync(filePath, req.file.buffer);

    statement.pdfAttachment = {
      filename: storageName,
      originalName: req.file.originalname,
      size: req.file.size,
      mimeType: 'application/pdf',
      uploadedAt: new Date(),
      url: `/uploads/problem-statements/${storageName}`
    };
    await statement.save();

    await recordAuditLog({
      admin: req.admin,
      action: 'PDF_ATTACHED',
      targetType: 'PROBLEM_STATEMENT',
      targetId: statement.problemId,
      details: { originalName: req.file.originalname, size: req.file.size, storageName },
      reason: 'Binary magic-byte verified PDF attached to problem statement',
      ipAddress: req.ip
    });

    res.json({ success: true, statement, message: 'PDF specification uploaded and verified.' });
  } catch (err) {
    console.error('PDF upload error:', err);
    res.status(500).json({ error: 'UPLOAD_FAILED', message: err.message || 'Failed to upload PDF attachment.' });
  }
});

// 10.5 Mentor Orchestration
app.get('/api/admin/mentors', requireAdminAuth, async (req, res) => {
  try {
    const mentors = await Mentor.find().sort({ mentorId: 1 }).lean();
    const allTeams = await Team.find({ status: { $ne: 'deleted' } }).select('teamId teamName deskNumber assignedMentor track problemStatementId activeSos submission scores university').lean();
    
    const teamMap = {};
    allTeams.forEach(t => { teamMap[t.teamId] = t; });

    const mentorsWithTeams = mentors.map((m, idx) => {
      const assigned = (m.assignedTeams || []).map(id => teamMap[id] || { teamId: id, teamName: 'Unknown Team' });
      
      // Calculate reviewed rounds (locked scores) across assigned teams
      let reviewedCount = 0;
      assigned.forEach(team => {
        if (team.scores?.round1?.isLocked) reviewedCount++;
        if (team.scores?.round2?.isLocked) reviewedCount++;
        if (team.scores?.round3?.isLocked) reviewedCount++;
      });

      const totalExpectedReviews = assigned.length * 3;
      const pendingCount = Math.max(0, totalExpectedReviews - reviewedCount);

      // Seed avatar illustration or custom avatar
      const avatarSeed = encodeURIComponent(m.name || `Mentor-${idx}`);
      const fallbackAvatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${avatarSeed}`;
      const avatarUrl = m.avatar || fallbackAvatar;

      return {
        ...m,
        university: m.university || 'SU',
        avatar: m.avatar || '',
        avatarUrl,
        assignedTeamObjects: assigned,
        teamCount: assigned.length,
        assignedCount: assigned.length,
        reviewedCount,
        pendingCount,
        capacityPercentage: Math.min(100, Math.round((assigned.length / 5) * 100))
      };
    });

    res.json({ mentors: mentorsWithTeams });
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Failed to fetch mentors.' });
  }
});

app.post('/api/admin/mentors/onboard', requireAdminAuth, async (req, res) => {
  try {
    const { mentorId, name, email, password, track, zone, avatar, university } = req.body;
    if (!name || !email || !password || !mentorId || !university) {
      return res.status(400).json({ error: 'MISSING_FIELDS', message: 'Mentor ID, full name, email, password, and university are all required.' });
    }
    const cleanEmail = email.trim().toLowerCase();
    const cleanMentorId = mentorId.trim().toUpperCase();
    const cleanUniversity = university.trim() === 'Swarnim' ? 'Swarnim' : 'SU';

    const existing = await Mentor.findOne({
      $or: [{ email: cleanEmail }, { mentorId: cleanMentorId }]
    });
    if (existing) {
      return res.status(400).json({
        error: 'MENTOR_EXISTS',
        message: existing.email === cleanEmail
          ? `Mentor with email "${cleanEmail}" already exists.`
          : `Mentor with ID "${cleanMentorId}" already exists.`
      });
    }

    const created = await Mentor.create({
      mentorId: cleanMentorId,
      name: name.trim(),
      email: cleanEmail,
      passwordHash: hashPassword(password.trim()),
      track: track?.trim() || 'UI Architecture & Frontend Systems',
      university: cleanUniversity,
      zone: zone?.trim() || 'Lab 03 — Main Campus',
      avatar: (avatar || '').trim(),
      assignedTeams: []
    });

    await sendMentorWelcomeEmail(created.email, {
      name: created.name,
      mentorId: created.mentorId,
      email: created.email,
      password: password.trim(),
      portalUrl: 'http://localhost:5173/pixelmento/login'
    });

    await recordAuditLog({
      admin: req.admin,
      action: 'MENTOR_ONBOARDED',
      targetType: 'MENTOR',
      targetId: created.mentorId,
      details: { name: created.name, email: created.email, track: created.track, university: created.university, avatar: created.avatar },
      reason: `Mentor onboarded with custom ID "${created.mentorId}" from ${created.university}`,
      ipAddress: req.ip
    });

    res.json({ success: true, mentor: created });
  } catch (err) {
    res.status(500).json({ error: 'ONBOARD_FAILED', message: err.message || 'Failed to onboard mentor.' });
  }
});

app.delete('/api/admin/mentors/:mentorId', requireAdminAuth, async (req, res) => {
  try {
    const { mentorId } = req.params;
    const mentor = await Mentor.findOne({ mentorId: mentorId.trim().toUpperCase() });
    if (!mentor) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Mentor not found.' });
    }

    // Unassign mentor from all active teams
    if (mentor.assignedTeams && mentor.assignedTeams.length > 0) {
      await Team.updateMany(
        { teamId: { $in: mentor.assignedTeams } },
        { $unset: { assignedMentor: "" } }
      );
    }

    await Mentor.deleteOne({ mentorId: mentor.mentorId });

    await recordAuditLog({
      admin: req.admin,
      action: 'MENTOR_DELETED',
      targetType: 'MENTOR',
      targetId: mentor.mentorId,
      details: { name: mentor.name, email: mentor.email },
      reason: `Mentor ${mentor.name} (${mentor.mentorId}) removed by administrator`,
      ipAddress: req.ip
    });

    res.json({ success: true, message: `Mentor ${mentor.name} removed successfully.` });
  } catch (err) {
    res.status(500).json({ error: 'DELETE_FAILED', message: err.message || 'Failed to delete mentor.' });
  }
});

app.post('/api/admin/mentors/bulk-assign', requireAdminAuth, async (req, res) => {
  try {
    const { mentorId, teamIds, reason } = req.body;
    if (!mentorId || !Array.isArray(teamIds) || teamIds.length === 0) {
      return res.status(400).json({ error: 'INVALID_PAYLOAD', message: 'mentorId and non-empty teamIds array are required.' });
    }
    const mentor = await Mentor.findOne({ mentorId: mentorId.trim().toUpperCase() });
    if (!mentor) {
      return res.status(404).json({ error: 'MENTOR_NOT_FOUND', message: 'Target mentor not found.' });
    }

    const cleanTeamIds = teamIds.map(t => t.trim().toUpperCase());

    await Mentor.updateMany(
      { mentorId: { $ne: mentor.mentorId } },
      { $pull: { assignedTeams: { $in: cleanTeamIds } } }
    );

    const currentAssigned = new Set(mentor.assignedTeams || []);
    cleanTeamIds.forEach(id => currentAssigned.add(id));
    mentor.assignedTeams = Array.from(currentAssigned);
    await mentor.save();

    await Team.updateMany(
      { teamId: { $in: cleanTeamIds } },
      {
        $set: {
          assignedMentor: {
            mentorId: mentor.mentorId,
            name: mentor.name,
            track: mentor.track
          }
        }
      }
    );

    await sendTeamAssignmentNotification(mentor.email, {
      mentorName: mentor.name,
      assignedTeams: cleanTeamIds
    });

    await recordAuditLog({
      admin: req.admin,
      action: 'MENTOR_BULK_ASSIGN',
      targetType: 'MENTOR',
      targetId: mentor.mentorId,
      details: { teamIds: cleanTeamIds, count: cleanTeamIds.length },
      reason: reason || 'Manual mentor batch allocation',
      ipAddress: req.ip
    });

    io.emit('mentors:updated');
    res.json({
      success: true,
      message: `Successfully allocated ${cleanTeamIds.length} teams to ${mentor.name}.`,
      mentor
    });
  } catch (err) {
    res.status(500).json({ error: 'ASSIGN_FAILED', message: err.message || 'Failed to bulk-assign teams.' });
  }
});

app.post('/api/admin/mentors/auto-assign', requireAdminAuth, async (req, res) => {
  try {
    const { rebalanceAll = false, reason = 'Automated desk and track allocation algorithm synchronized' } = req.body;
    const mentors = await Mentor.find().sort({ mentorId: 1 });
    if (!mentors || mentors.length === 0) {
      return res.status(400).json({ error: 'NO_MENTORS', message: 'No registered mentors available for auto-assignment.' });
    }

    const activeTeams = await Team.find({ status: 'active' });
    if (!activeTeams || activeTeams.length === 0) {
      return res.status(400).json({ error: 'NO_TEAMS', message: 'No active teams available to assign.' });
    }

    // Determine target teams
    let targetTeams = activeTeams;
    if (!rebalanceAll) {
      const unassigned = activeTeams.filter(t => !t.assignedMentor || !t.assignedMentor.mentorId);
      if (unassigned.length > 0) {
        targetTeams = unassigned;
      }
    }

    // Initialize allocation maps
    const mentorMap = new Map();
    mentors.forEach(m => {
      mentorMap.set(m.mentorId, {
        mentor: m,
        assignedTeams: rebalanceAll ? [] : [...(m.assignedTeams || [])]
      });
    });

    // If rebalancing all, clear existing mentor assignments on teams
    if (rebalanceAll) {
      for (const m of mentors) {
        m.assignedTeams = [];
        await m.save();
      }
    }

    const assignedResults = [];

    for (const team of targetTeams) {
      // Find eligible mentors, prioritizing track match
      const trackMatches = mentors.filter(m => {
        const teamTrack = (team.track || team.problemStatementId || '').toLowerCase();
        const mentorTrack = (m.track || '').toLowerCase();
        return teamTrack.includes(mentorTrack) || mentorTrack.includes(teamTrack);
      });

      const pool = trackMatches.length > 0 ? trackMatches : mentors;

      // Sort candidate mentors by current assigned count ascending
      pool.sort((a, b) => {
        const countA = (mentorMap.get(a.mentorId)?.assignedTeams.length) || 0;
        const countB = (mentorMap.get(b.mentorId)?.assignedTeams.length) || 0;
        return countA - countB;
      });

      const chosen = pool[0];
      const entry = mentorMap.get(chosen.mentorId);
      if (!entry.assignedTeams.includes(team.teamId)) {
        entry.assignedTeams.push(team.teamId);
      }

      team.assignedMentor = {
        mentorId: chosen.mentorId,
        name: chosen.name,
        track: chosen.track
      };
      await team.save();

      assignedResults.push({
        teamId: team.teamId,
        teamName: team.teamName,
        mentorId: chosen.mentorId,
        mentorName: chosen.name
      });
    }

    // Save all mentors
    for (const [mentorId, data] of mentorMap.entries()) {
      await Mentor.updateOne({ mentorId }, { $set: { assignedTeams: data.assignedTeams } });
    }

    await recordAuditLog({
      admin: req.admin,
      action: 'MENTOR_AUTO_ASSIGN',
      targetType: 'MENTOR',
      targetId: 'ALL',
      details: {
        totalAssigned: assignedResults.length,
        mentorsCount: mentors.length,
        rebalanced: rebalanceAll
      },
      reason,
      ipAddress: req.ip
    });

    io.emit('mentors:updated');
    io.emit('teams:updated');

    res.json({
      success: true,
      message: `Mentor auto-assignment algorithm desk synchronized. Assigned ${assignedResults.length} teams across ${mentors.length} mentors.`,
      assignedCount: assignedResults.length,
      assignments: assignedResults
    });
  } catch (err) {
    console.error('Auto-assign error:', err);
    res.status(500).json({ error: 'AUTO_ASSIGN_FAILED', message: err.message || 'Failed to auto-assign mentors.' });
  }
});


// 10.6 Evaluation Overrides & Score Inspections
app.get(['/api/admin/evaluations', '/api/admin/evaluations/overview'], requireAdminAuth, async (req, res) => {
  try {
    const teams = await Team.find({ status: { $ne: 'deleted' } }).select('teamId teamName deskNumber assignedMentor track scores flags').lean();
    
    const evaluationOverview = teams.map(t => {
      const r1 = t.scores?.round1;
      const r2 = t.scores?.round2;
      const r3 = t.scores?.round3;

      const r1Locked = !!r1?.isLocked;
      const r2Locked = !!r2?.isLocked;
      const r3Locked = !!r3?.isLocked;

      const evaluatedScores = [
        r1Locked ? r1.total : null,
        r2Locked ? r2.total : null,
        r3Locked ? r3.total : null
      ].filter(s => s !== null);

      let highVariance = false;
      if (evaluatedScores.length >= 2) {
        const min = Math.min(...evaluatedScores);
        const max = Math.max(...evaluatedScores);
        if (max - min > 20) {
          highVariance = true;
        }
      }

      const grandTotal = (r1Locked ? r1.total : 0) + (r2Locked ? r2.total : 0) + (r3Locked ? r3.total : 0);

      return {
        teamId: t.teamId,
        teamName: t.teamName,
        deskNumber: t.deskNumber,
        assignedMentor: t.assignedMentor,
        track: t.track || t.assignedMentor?.track || 'General',
        round1: r1 ? { ...r1, status: r1Locked ? 'LOCKED' : 'UNLOCKED' } : null,
        round2: r2 ? { ...r2, status: r2Locked ? 'LOCKED' : 'UNLOCKED' } : null,
        round3: r3 ? { ...r3, status: r3Locked ? 'LOCKED' : 'UNLOCKED' } : null,
        grandTotal,
        highVariance,
        flagsCount: (t.flags || []).length
      };
    });

    res.json({ evaluations: evaluationOverview });
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Failed to fetch evaluation overview.' });
  }
});

app.post('/api/admin/evaluations/unlock-round', requireAdminAuth, async (req, res) => {
  try {
    const { teamId, roundKey, reason } = req.body;
    if (!teamId || !roundKey || !reason) {
      return res.status(400).json({ error: 'MISSING_FIELDS', message: 'teamId, roundKey, and mandatory reason are required.' });
    }
    const validRounds = ['round1', 'round2', 'round3'];
    if (!validRounds.includes(roundKey)) {
      return res.status(400).json({ error: 'INVALID_ROUND', message: 'Invalid round identifier.' });
    }
    const team = await Team.findOne({ teamId: teamId.trim().toUpperCase() });
    if (!team) return res.status(404).json({ error: 'NOT_FOUND', message: 'Team not found.' });

    if (!team.scores || !team.scores[roundKey]) {
      return res.status(400).json({ error: 'NO_SCORE', message: `No evaluation record found for ${roundKey}.` });
    }

    const previousScore = team.scores[roundKey].toObject ? team.scores[roundKey].toObject() : team.scores[roundKey];
    team.scores[roundKey].isLocked = false;
    await team.save();

    await recordAuditLog({
      admin: req.admin,
      action: 'ROUND_UNLOCKED',
      targetType: 'EVALUATION',
      targetId: `${team.teamId}:${roundKey}`,
      details: { teamId: team.teamId, roundKey, previousTotal: previousScore.total },
      reason,
      ipAddress: req.ip
    });

    io.emit('evaluation:unlocked', { teamId: team.teamId, roundKey });

    res.json({
      success: true,
      message: `${roundKey.toUpperCase()} unlocked for team ${team.teamId}. Previous score retained for mentor revision.`,
      round: team.scores[roundKey]
    });
  } catch (err) {
    res.status(500).json({ error: 'UNLOCK_FAILED', message: err.message || 'Failed to unlock round.' });
  }
});

app.post('/api/admin/evaluations/override-score', requireAdminAuth, async (req, res) => {
  try {
    const { teamId, roundKey, categories, notes, reason } = req.body;
    if (!teamId || !roundKey || !categories || !reason) {
      return res.status(400).json({ error: 'MISSING_FIELDS', message: 'teamId, roundKey, categories, and reason are required.' });
    }
    const validRounds = ['round1', 'round2', 'round3'];
    if (!validRounds.includes(roundKey)) {
      return res.status(400).json({ error: 'INVALID_ROUND', message: 'Invalid round identifier.' });
    }
    const team = await Team.findOne({ teamId: teamId.trim().toUpperCase() });
    if (!team) return res.status(404).json({ error: 'NOT_FOUND', message: 'Team not found.' });

    const caps = CATEGORY_CAPS[roundKey];
    let total = 0;
    const validatedCats = {};

    for (const key of Object.keys(caps)) {
      const val = Number(categories[key] || 0);
      if (val < 0 || val > caps[key]) {
        return res.status(400).json({ error: 'CAP_EXCEEDED', message: `${key} exceeds allowed cap of ${caps[key]}.` });
      }
      validatedCats[key] = val;
      total += val;
    }

    if (!team.scores) team.scores = {};
    const prevScore = team.scores[roundKey] ? (team.scores[roundKey].total || 0) : 0;

    team.scores[roundKey] = {
      categories: validatedCats,
      total,
      notes: notes !== undefined ? String(notes).trim() : (team.scores[roundKey]?.notes || ''),
      isLocked: true,
      mentorId: req.admin.adminId,
      mentorName: `ADMIN OVERRIDE (${req.admin.name})`,
      lockedAt: new Date()
    };

    await team.save();

    await recordAuditLog({
      admin: req.admin,
      action: 'SCORE_OVERRIDDEN',
      targetType: 'EVALUATION',
      targetId: `${team.teamId}:${roundKey}`,
      details: { teamId: team.teamId, roundKey, previousTotal: prevScore, newTotal: total, categories: validatedCats },
      reason,
      ipAddress: req.ip
    });

    io.emit('evaluation:updated', { teamId: team.teamId, roundKey });

    res.json({
      success: true,
      message: `Evaluation overridden for ${team.teamId} (${roundKey}). Total: ${total}/100.`,
      score: team.scores[roundKey]
    });
  } catch (err) {
    res.status(500).json({ error: 'OVERRIDE_FAILED', message: err.message || 'Failed to override evaluation.' });
  }
});

app.post('/api/admin/evaluations/update-feedback', requireAdminAuth, async (req, res) => {
  try {
    const { teamId, roundKey, feedback, notes: rawNotes, reason } = req.body;
    const finalFeedback = feedback !== undefined ? feedback : (rawNotes !== undefined ? rawNotes : '');

    if (!teamId || !roundKey) {
      return res.status(400).json({ error: 'MISSING_FIELDS', message: 'teamId and roundKey are required.' });
    }
    const validRounds = ['round1', 'round2', 'round3'];
    if (!validRounds.includes(roundKey)) {
      return res.status(400).json({ error: 'INVALID_ROUND', message: 'Invalid round identifier.' });
    }

    const team = await Team.findOne({ teamId: teamId.trim().toUpperCase() });
    if (!team) return res.status(404).json({ error: 'NOT_FOUND', message: 'Team not found.' });

    if (!team.scores) team.scores = {};
    if (!team.scores[roundKey]) {
      team.scores[roundKey] = {
        categories: {},
        total: 0,
        notes: '',
        isLocked: false
      };
    }

    const previousFeedback = team.scores[roundKey].notes || '';
    const trimmedFeedback = String(finalFeedback || '').trim();

    team.scores[roundKey].notes = trimmedFeedback;
    team.scores[roundKey].lastFeedbackEditedBy = `ADMIN (${req.admin.name})`;
    team.scores[roundKey].feedbackEditedAt = new Date();
    team.markModified('scores');

    await team.save();

    await recordAuditLog({
      admin: req.admin,
      action: 'FEEDBACK_UPDATED',
      targetType: 'EVALUATION',
      targetId: `${team.teamId}:${roundKey}`,
      details: {
        teamId: team.teamId,
        roundKey,
        previousFeedback,
        newFeedback: trimmedFeedback
      },
      reason: reason || 'Administrative feedback review and revision',
      ipAddress: req.ip
    });

    io.emit('evaluation:updated', { teamId: team.teamId, roundKey, notes: trimmedFeedback });

    res.json({
      success: true,
      message: `Feedback updated successfully for ${team.teamId} (${roundKey.toUpperCase()}).`,
      notes: trimmedFeedback,
      round: team.scores[roundKey]
    });
  } catch (err) {
    res.status(500).json({ error: 'UPDATE_FEEDBACK_FAILED', message: err.message || 'Failed to update feedback.' });
  }
});

// 10.7 Team Governance & Administrative Controls
app.get('/api/admin/teams', requireAdminAuth, async (req, res) => {
  try {
    const { status, search, university } = req.query;
    const query = {};
    if (status && status !== 'all') {
      query.status = status;
    }
    if (university && university !== 'all') {
      query.university = university;
    }
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { teamId: regex },
        { teamName: regex },
        { deskNumber: regex },
        { 'members.name': regex },
        { 'members.email': regex }
      ];
    }
    const teams = await Team.find(query).sort({ teamId: 1 }).lean();
    res.json({ teams });
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Failed to fetch teams.' });
  }
});

app.post('/api/admin/teams', requireAdminAuth, async (req, res) => {
  try {
    const { teamName, university, leaderName, leaderEmail, leaderGithub, leaderPhone, deskNumber, track, password, problemStatementId } = req.body;
    if (!teamName || !leaderName || !leaderEmail || !university) {
      return res.status(400).json({ error: 'MISSING_FIELDS', message: 'Team name, university, leader name, and leader email are required.' });
    }
    const cleanUniversity = university.trim() === 'Swarnim' ? 'Swarnim' : 'SU';

    // Generate unique Team ID
    const count = await Team.countDocuments();
    const teamSeq = String(count + 1).padStart(3, '0');
    const teamId = `PR-2026-${teamSeq}`;

    const rawPasscode = password && password.trim() ? password.trim() : `PR-${crypto.randomBytes(2).toString('hex').toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const newTeam = await Team.create({
      teamId,
      teamName: teamName.trim(),
      university: cleanUniversity,
      passwordHash: hashPassword(rawPasscode),
      deskNumber: deskNumber ? deskNumber.trim() : `Desk ${count + 1}`,
      track: track ? track.trim() : 'UI Architecture & Frontend Systems',
      problemStatementId: problemStatementId || null,
      status: 'active',
      members: [
        {
          name: leaderName.trim(),
          email: leaderEmail.trim().toLowerCase(),
          github: leaderGithub ? leaderGithub.trim() : '',
          role: 'LEADER'
        }
      ],
      scores: {
        round1: { total: 0, isLocked: false },
        round2: { total: 0, isLocked: false },
        round3: { total: 0, isLocked: false }
      }
    });

    await recordAuditLog({
      admin: req.admin,
      action: 'TEAM_CREATED',
      targetType: 'TEAM',
      targetId: newTeam.teamId,
      details: { teamName: newTeam.teamName, university: newTeam.university, leaderName, leaderEmail, deskNumber: newTeam.deskNumber },
      reason: `Administrator registered team ${newTeam.teamName} (${newTeam.teamId}) from ${newTeam.university}`,
      ipAddress: req.ip
    });

    io.emit('teams:updated');

    res.json({
      success: true,
      team: newTeam,
      passcode: rawPasscode,
      message: `Team ${newTeam.teamName} (${newTeam.teamId}) successfully registered.`
    });
  } catch (err) {
    console.error('Create team error:', err);
    res.status(500).json({ error: 'CREATE_FAILED', message: err.message || 'Failed to create team.' });
  }
});

app.post('/api/admin/teams/:teamId/reset-problem', requireAdminAuth, async (req, res) => {
  try {
    const { reason } = req.body;
    const team = await Team.findOne({ teamId: req.params.teamId.toUpperCase() });
    if (!team) return res.status(404).json({ error: 'NOT_FOUND', message: 'Team not found.' });

    const prevPs = team.problemStatementId;
    team.problemStatementId = null;
    team.problemStatementLocked = false;
    team.problemStatementLockedAt = null;
    if (!team.university) team.university = 'SU';
    await team.save();

    await recordAuditLog({
      admin: req.admin,
      action: 'PROBLEM_STATEMENT_RESET',
      targetType: 'TEAM',
      targetId: team.teamId,
      details: { previousProblemId: prevPs },
      reason: reason || 'Problem statement unlocked and reset by administrator',
      ipAddress: req.ip
    });

    res.json({ success: true, message: `Problem statement selection reset for team ${team.teamId}.` });
  } catch (err) {
    console.error(`Reset problem error for ${req.params.teamId}:`, err);
    res.status(500).json({ error: 'RESET_FAILED', message: err.message || 'Failed to reset problem selection.' });
  }
});

app.post('/api/admin/teams/:teamId/force-passcode-reset', requireAdminAuth, async (req, res) => {
  try {
    const { newPassword, reason } = req.body;
    const team = await Team.findOne({ teamId: req.params.teamId.toUpperCase() });
    if (!team) return res.status(404).json({ error: 'NOT_FOUND', message: 'Team not found.' });

    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let generated = '';
    for (let i = 0; i < 8; i++) {
      generated += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const finalPasscode = (newPassword && newPassword.trim()) ? newPassword.trim() : `PR-${generated.slice(0, 4)}-${generated.slice(4)}`;

    team.passwordHash = hashPassword(finalPasscode);
    if (!team.university) team.university = 'SU';
    await team.save();

    await Session.deleteMany({ teamId: team.teamId });

    await recordAuditLog({
      admin: req.admin,
      action: 'FORCE_PASSCODE_RESET',
      targetType: 'TEAM',
      targetId: team.teamId,
      details: { newPasscode: finalPasscode },
      reason: reason || 'Passcode administratively regenerated',
      ipAddress: req.ip
    });

    io.to(`team:${team.teamId}`).emit('team:force_logout', { reason: 'Passcode was regenerated by administration.' });

    res.json({ success: true, newPasscode: finalPasscode, message: `Passcode updated for team ${team.teamId}.` });
  } catch (err) {
    console.error(`Passcode reset error for ${req.params.teamId}:`, err);
    res.status(500).json({ error: 'PASSCODE_FAILED', message: err.message || 'Failed to reset team passcode.' });
  }
});

app.post('/api/admin/teams/:teamId/disqualify', requireAdminAuth, async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason) return res.status(400).json({ error: 'REASON_REQUIRED', message: 'A mandatory reason is required for disqualification.' });
    const cleanTeamId = req.params.teamId.toUpperCase();
    const team = await Team.findOne({ teamId: cleanTeamId });
    if (!team) return res.status(404).json({ error: 'NOT_FOUND', message: 'Team not found.' });

    team.status = 'disqualified';
    team.disqualifiedReason = reason.trim();
    team.disqualifiedAt = new Date();
    if (!team.university) team.university = 'SU';
    await team.save();

    await recordAuditLog({
      admin: req.admin,
      action: 'TEAM_DISQUALIFIED',
      targetType: 'TEAM',
      targetId: team.teamId,
      details: { reason: team.disqualifiedReason },
      reason,
      ipAddress: req.ip
    });

    const sosPayload = {
      teamId: team.teamId,
      teamName: team.teamName,
      deskNumber: team.deskNumber || 'Unassigned',
      reason: team.disqualifiedReason,
      disqualifiedAt: team.disqualifiedAt
    };

    // Broadcast full-screen SOS disqualification alert to student UI
    io.to(`team:${team.teamId}`).emit('team:disqualified', sosPayload);
    io.emit('team:disqualified', sosPayload);
    io.emit('teams:updated');

    res.json({ success: true, team, message: `Team ${team.teamId} has been disqualified.` });
  } catch (err) {
    console.error(`Disqualify team error for ${req.params.teamId}:`, err);
    res.status(500).json({ error: 'DISQUALIFY_FAILED', message: err.message || 'Failed to disqualify team.' });
  }
});


app.post('/api/admin/teams/:teamId/soft-delete', requireAdminAuth, async (req, res) => {
  try {
    const { confirmation, reason } = req.body;
    const cleanTeamId = req.params.teamId.toUpperCase();
    if (confirmation !== cleanTeamId) {
      return res.status(400).json({ error: 'CONFIRMATION_MISMATCH', message: `Confirmation must exactly match "${cleanTeamId}".` });
    }
    const team = await Team.findOne({ teamId: cleanTeamId });
    if (!team) return res.status(404).json({ error: 'NOT_FOUND', message: 'Team not found.' });

    team.status = 'deleted';
    team.deletedAt = new Date();
    if (!team.university) team.university = 'SU';
    await team.save();

    await Session.deleteMany({ teamId: cleanTeamId });

    await recordAuditLog({
      admin: req.admin,
      action: 'TEAM_SOFT_DELETED',
      targetType: 'TEAM',
      targetId: cleanTeamId,
      details: { previousStatus: team.status },
      reason: reason || 'Soft-deleted by administrator during event operations',
      ipAddress: req.ip
    });

    res.json({ success: true, message: `Team ${cleanTeamId} soft-deleted. Audit trail and scores preserved.` });
  } catch (err) {
    console.error(`Soft delete team error for ${req.params.teamId}:`, err);
    res.status(500).json({ error: 'DELETE_FAILED', message: err.message || 'Failed to soft delete team.' });
  }
});

app.post('/api/admin/teams/:teamId/restore', requireAdminAuth, async (req, res) => {
  try {
    const cleanTeamId = req.params.teamId.toUpperCase();
    const team = await Team.findOne({ teamId: cleanTeamId });
    if (!team) return res.status(404).json({ error: 'NOT_FOUND', message: 'Team not found.' });

    team.status = 'active';
    team.disqualifiedReason = null;
    team.disqualifiedAt = null;
    team.deletedAt = null;
    if (!team.university) team.university = 'SU';
    await team.save();

    await recordAuditLog({
      admin: req.admin,
      action: 'TEAM_RESTORED',
      targetType: 'TEAM',
      targetId: team.teamId,
      reason: 'Restored to active status by administrator',
      ipAddress: req.ip
    });

    res.json({ success: true, team, message: `Team ${team.teamId} restored to active status.` });
  } catch (err) {
    console.error(`Restore team error for ${req.params.teamId}:`, err);
    res.status(500).json({ error: 'RESTORE_FAILED', message: err.message || 'Failed to restore team.' });
  }
});

// 10.8 Jury Leaderboard (Standings with Variance & Revision Flags)
app.get('/api/admin/jury-leaderboard', requireAdminAuth, async (req, res) => {
  try {
    const teams = await Team.find({ status: { $ne: 'deleted' } }).lean();

    const ranked = teams.map(t => {
      const r1 = t.scores?.round1;
      const r2 = t.scores?.round2;
      const r3 = t.scores?.round3;

      const r1Locked = !!r1?.isLocked;
      const r2Locked = !!r2?.isLocked;
      const r3Locked = !!r3?.isLocked;

      // Sum ONLY locked rounds
      const total = (r1Locked ? (r1.total || 0) : 0) +
                    (r2Locked ? (r2.total || 0) : 0) +
                    (r3Locked ? (r3.total || 0) : 0);

      const lockedCount = (r1Locked ? 1 : 0) + (r2Locked ? 1 : 0) + (r3Locked ? 1 : 0);

      const evaluatedScores = [
        r1Locked ? r1.total : null,
        r2Locked ? r2.total : null,
        r3Locked ? r3.total : null
      ].filter(s => s !== null);

      let discrepancy = null;
      if (evaluatedScores.length >= 2) {
        const min = Math.min(...evaluatedScores);
        const max = Math.max(...evaluatedScores);
        if (max - min > 20) {
          discrepancy = `High variance (${max - min} pt delta across rounds)`;
        }
      }

      return {
        teamId: t.teamId,
        teamName: t.teamName,
        university: t.university || 'SU',
        deskNumber: t.deskNumber || 'Unassigned',
        track: t.track || t.assignedMentor?.track || t.problemStatementId || 'General Track',
        status: t.status,
        round1: r1 ? { total: r1.total, isLocked: r1Locked, mentor: r1.mentorName } : null,
        round2: r2 ? { total: r2.total, isLocked: r2Locked, mentor: r2.mentorName } : null,
        round3: r3 ? { total: r3.total, isLocked: r3Locked, mentor: r3.mentorName } : null,
        grandTotal: total,
        lockedRoundsCount: lockedCount,
        discrepancy,
        submission: t.submission || {}
      };
    });

    ranked.sort((a, b) => {
      if (b.grandTotal !== a.grandTotal) return b.grandTotal - a.grandTotal;
      return b.lockedRoundsCount - a.lockedRoundsCount;
    });

    const juryStandings = ranked.map((item, idx) => ({
      rank: idx + 1,
      ...item
    }));

    res.json({ leaderboard: juryStandings, lastUpdated: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: 'LEADERBOARD_FAILED', message: 'Failed to compute jury leaderboard.' });
  }
});

// 10.9 Broadcast Dispatch Center
app.post('/api/admin/broadcast', requireAdminAuth, async (req, res) => {
  try {
    const { title, message, level = 'INFO', target = 'ALL' } = req.body;
    if (!title || !message) {
      return res.status(400).json({ error: 'MISSING_FIELDS', message: 'Title and message are required.' });
    }
    const validLevels = ['INFO', 'WARNING', 'CRITICAL'];
    const finalLevel = validLevels.includes(level) ? level : 'INFO';

    const announcementId = `ANN-${Date.now().toString().slice(-6)}`;
    const announcement = await Announcement.create({
      id: announcementId,
      title: title.trim(),
      message: message.trim(),
      level: finalLevel,
      author: `ADMIN (${req.admin.name})`,
      timestamp: 'Just now'
    });

    if (target === 'MENTORS') {
      io.to('mentors').emit('announcement:new', announcement);
    } else {
      io.emit('announcement:new', announcement);
    }

    await recordAuditLog({
      admin: req.admin,
      action: 'BROADCAST_SENT',
      targetType: 'BROADCAST',
      targetId: announcementId,
      details: { title, level: finalLevel, target },
      reason: 'Real-time broadcast dispatched to network',
      ipAddress: req.ip
    });

    res.json({ success: true, announcement, message: `Broadcast emitted to ${target}.` });
  } catch (err) {
    res.status(500).json({ error: 'BROADCAST_FAILED', message: 'Failed to publish broadcast.' });
  }
});

app.get('/api/admin/broadcast/history', requireAdminAuth, async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 }).limit(50);
    res.json({ announcements });
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Failed to fetch broadcast history.' });
  }
});

// 10.10 Audit Trail
app.get('/api/admin/audit-logs', requireAdminAuth, async (req, res) => {
  try {
    const { action, adminId } = req.query;
    const query = {};
    if (action) {
      if (action === 'ALL_LOGINS') {
        query.action = { $in: ['STUDENT_LOGIN', 'MENTOR_LOGIN', 'ADMIN_LOGIN', 'STUDENT_LOGIN_FAILED', 'STUDENT_LOGIN_BLOCKED', 'MENTOR_LOGIN_FAILED', 'ADMIN_LOGIN_FAILED'] };
      } else if (action === 'ALL_LOGOUTS') {
        query.action = { $in: ['STUDENT_LOGOUT', 'MENTOR_LOGOUT', 'ADMIN_LOGOUT'] };
      } else {
        query.action = action;
      }
    }
    if (adminId) query.adminId = adminId;
    const logs = await AuditLog.find(query).sort({ timestamp: -1 }).limit(300).lean();
    res.json({ logs });
  } catch (err) {
    res.status(500).json({ error: 'FETCH_FAILED', message: 'Failed to fetch audit logs.' });
  }
});

// Centralized Production Error Handler
app.use((err, req, res, next) => {
  if (err.message && err.message.includes('Cross-Origin Request Blocked')) {
    return res.status(403).json({ error: 'CORS_ERROR', message: err.message });
  }
  console.error('[UNHANDLED_EXCEPTION]', err);
  if (res.headersSent) {
    return next(err);
  }
  const isProd = process.env.NODE_ENV === 'production';
  res.status(err.status || 500).json({
    error: err.code || 'INTERNAL_SERVER_ERROR',
    message: isProd ? 'An unexpected internal error occurred. Please contact the hackathon committee.' : (err.message || 'Internal server error')
  });
});

/* ══════════════════════════════════════════════════
   DATABASE CONNECTION & SERVER INITIALIZATION
══════════════════════════════════════════════════ */

async function startServer() {
  try {
    console.log('Connecting to MongoDB Atlas...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected successfully.');

    // Seed database with team, mentors, problem statements, announcements
    await seedDatabase();

    server.listen(PORT, () => {
      console.log(`🚀 PixelRush Core API & Socket.io Server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Fatal Server Error:', err);
    process.exit(1);
  }
}

startServer();
