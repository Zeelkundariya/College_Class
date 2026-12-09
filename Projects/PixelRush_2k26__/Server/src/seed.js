import crypto from 'node:crypto';
import { Team } from './models/Team.js';
import { ProblemStatement } from './models/ProblemStatement.js';
import { Announcement } from './models/Announcement.js';
import { Mentor } from './models/Mentor.js';
import { Admin } from './models/Admin.js';
import { EventPhases } from './models/EventPhases.js';

export function hashPassword(password) {
  const salt = process.env.PASSWORD_SALT || '_pixelrush_salt_2026';
  return crypto.createHash('sha256').update(password + salt).digest('hex');
}

export async function seedDatabase() {
  try {
    // 0. Seed Official Administrators
    const officialAdmins = [
      {
        adminId: 'ADM-01',
        name: 'Rachit Kakkad',
        email: 'kakkadrachit1@gmail.com',
        passwordHash: hashPassword('rachitkakk@2957'),
        role: 'SUPER_ADMIN'
      },
      {
        adminId: 'ADM-02',
        name: 'Operations Director',
        email: 'ops@codinggita.com',
        passwordHash: hashPassword('password123'),
        role: 'OPERATIONS'
      },
      {
        adminId: 'ADM-03',
        name: 'Zeel Kundariya',
        email: 'zeelkundariya1316@gmail.com',
        passwordHash: hashPassword('zeelkundariya@codinggita'),
        role: 'SUPER_ADMIN'
      }
    ];

    for (const adminData of officialAdmins) {
      const existing = await Admin.findOne({ email: adminData.email.toLowerCase() });
      if (!existing) {
        await Admin.create(adminData);
        console.log(`✅ Seeded Official Administrator: ${adminData.name} (${adminData.adminId})`);
      }
    }

    // 0.1 Seed Global Event Phases Singleton
    const phasesCount = await EventPhases.countDocuments();
    if (phasesCount === 0) {
      await EventPhases.create({
        key: 'GLOBAL_EVENT_STATE',
        registrationsOpen: false,
        problemStatementsReleased: false,
        submissionPortalUnlocked: false,
        round1Active: false,
        round2Active: false,
        round3Active: false,
        finalistsLive: false,
        certificatesEnabled: false,
        publicLeaderboardLive: false,
        countdownTarget: new Date('2026-10-05T10:00:00+05:30'),
        submissionDeadline: new Date(Date.now() + 18 * 60 * 60 * 1000),
        lastModifiedBy: { adminId: 'ADM-01', adminName: 'Chief Admin' },
        lastModifiedAt: new Date()
      });
      console.log('✅ Initialized Master EventPhases Document with 9-Phase Matrix');
    }

    // 1. Seed Official Mentors
    const mentorCount = await Mentor.countDocuments();
    if (mentorCount === 0) {
      await Mentor.create([
        {
          mentorId: 'MNT-01',
          name: 'Prof. Devang Patel',
          email: 'devang.mentor@codinggita.com',
          passwordHash: hashPassword('password123'),
          track: 'UI Architecture & Frontend Systems',
          university: 'SU',
          zone: 'Lab 03 — Main Campus',
          assignedTeams: ['PR-2026-042', 'PR-2026-001', 'PR-2026-002']
        },
        {
          mentorId: 'MNT-02',
          name: 'Rhea Sharma',
          email: 'rhea.mentor@codinggita.com',
          passwordHash: hashPassword('password123'),
          track: 'Interaction Design & Micro-Interactions',
          university: 'Swarnim',
          zone: 'Lab 02 — West Wing',
          assignedTeams: ['PR-2026-003', 'PR-2026-004', 'PR-2026-005']
        }
      ]);
      console.log('✅ Seeded 2 Official Mentors');
    }

    // 2. Seed Primary Team PR-2026-042 (ByteCrafters)
    const existingTeam = await Team.findOne({ teamId: 'PR-2026-042' });
    if (!existingTeam) {
      await Team.create({
        teamId: 'PR-2026-042',
        teamName: 'ByteCrafters',
        university: 'SU',
        deskNumber: 'Desk 14 (Lab 03)',
        passwordHash: hashPassword('password123'),
        assignedMentor: {
          name: 'Prof. Devang Patel',
          track: 'UI Architecture & Frontend Systems'
        },
        members: [
          { name: 'Alex Vance', email: 'alex.leader@codinggita.com', github: '@alexvance', role: 'LEADER' },
          { name: 'Sarah Chen', email: 'sarah.designer@codinggita.com', github: '@sarahchen', role: 'MEMBER' },
          { name: 'Rohan Sharma', email: 'rohan.dev@codinggita.com', github: '@rohandev', role: 'MEMBER' },
          { name: 'Priya Patel', email: 'priya.ux@codinggita.com', github: '@priyaux', role: 'MEMBER' }
        ],
        problemStatementId: 'PS-01',
        problemStatementLocked: true,
        submission: {
          figmaUrl: 'https://figma.com/file/pixelrush-bytecrafters',
          githubUrl: 'https://github.com/bytecrafters/pixelrush',
          deployUrl: 'https://bytecrafters.vercel.app',
          notes: 'Production design token engine built with CSS custom properties.',
          isDraft: false,
          isLocked: true,
          receiptCode: 'PR-SUB-2026-B829F1A4'
        },
        scores: {
          round1: {
            categories: { problemUnderstanding: 28, approachPlanning: 27, teamCoordination: 18, progressSoFar: 18 },
            total: 91,
            notes: 'Strong grasp of token propagation and clear Figma setup.',
            isLocked: true,
            lockedAt: new Date(),
            mentorId: 'MNT-01',
            mentorName: 'Prof. Devang Patel'
          }
        },
        activeSos: { status: 'NONE' }
      });
      console.log('✅ Seeded Team PR-2026-042 (ByteCrafters)');
    }

    // 3. Seed Additional Teams for Directory and Leaderboard
    const additionalTeams = [
      {
        teamId: 'PR-2026-001',
        teamName: 'VectorVanguard',
        university: 'SU',
        deskNumber: 'Desk 02 (Lab 03)',
        passwordHash: hashPassword('password123'),
        assignedMentor: { name: 'Prof. Devang Patel', track: 'UI Architecture' },
        members: [
          { name: 'Kabir Mehta', email: 'kabir.001@codinggita.com', github: '@kabirmehta', role: 'LEADER' },
          { name: 'Ananya Roy', email: 'ananya.001@codinggita.com', github: '@ananyaroy', role: 'MEMBER' },
          { name: 'Tanya Sen', email: 'tanya.001@codinggita.com', github: '@tanyasen', role: 'MEMBER' },
          { name: 'Dev Joshi', email: 'dev.001@codinggita.com', github: '@devjoshi', role: 'MEMBER' }
        ],
        problemStatementId: 'PS-01',
        problemStatementLocked: true,
        submission: {
          figmaUrl: 'https://figma.com/file/vector-vanguard',
          githubUrl: 'https://github.com/vector-vanguard/tokens',
          deployUrl: 'https://vector-vanguard.vercel.app',
          isDraft: true,
          isLocked: false
        },
        scores: {
          round1: {
            categories: { problemUnderstanding: 26, approachPlanning: 25, teamCoordination: 17, progressSoFar: 16 },
            total: 84,
            notes: 'Figma token library initialized well.',
            isLocked: true,
            mentorId: 'MNT-01',
            mentorName: 'Prof. Devang Patel'
          }
        }
      },
      {
        teamId: 'PR-2026-002',
        teamName: 'LayoutLuminaries',
        university: 'Swarnim',
        deskNumber: 'Desk 07 (Lab 03)',
        passwordHash: hashPassword('password123'),
        assignedMentor: { name: 'Prof. Devang Patel', track: 'UI Architecture' },
        members: [
          { name: 'Manav Shah', email: 'manav.002@codinggita.com', github: '@manavshah', role: 'LEADER' },
          { name: 'Diya Patel', email: 'diya.002@codinggita.com', github: '@diyapatel', role: 'MEMBER' },
          { name: 'Yash Dave', email: 'yash.002@codinggita.com', github: '@yashdave', role: 'MEMBER' },
          { name: 'Kunal Parmar', email: 'kunal.002@codinggita.com', github: '@kunalparmar', role: 'MEMBER' }
        ],
        problemStatementId: 'PS-02',
        problemStatementLocked: true,
        submission: {
          figmaUrl: 'https://figma.com/file/layout-luminaries',
          githubUrl: 'https://github.com/layout-luminaries/inspector',
          deployUrl: 'https://layout-luminaries.netlify.app',
          isDraft: true,
          isLocked: false
        },
        scores: {
          round1: {
            categories: { problemUnderstanding: 29, approachPlanning: 29, teamCoordination: 19, progressSoFar: 19 },
            total: 96,
            notes: 'Exceptional ruler and overlay measurement math in Figma prototype.',
            isLocked: true,
            mentorId: 'MNT-01',
            mentorName: 'Prof. Devang Patel'
          }
        }
      },
      {
        teamId: 'PR-2026-003',
        teamName: 'QuantumCoders',
        university: 'Swarnim',
        deskNumber: 'Desk 21 (Lab 02)',
        passwordHash: hashPassword('password123'),
        assignedMentor: { name: 'Rhea Sharma', track: 'Interaction Design' },
        members: [
          { name: 'Nikhil Verma', email: 'nikhil.003@codinggita.com', github: '@nikhilv', role: 'LEADER' },
          { name: 'Isha Desai', email: 'isha.003@codinggita.com', github: '@ishad', role: 'MEMBER' },
          { name: 'Parth Bhatt', email: 'parth.003@codinggita.com', github: '@parthb', role: 'MEMBER' },
          { name: 'Tanvi Shah', email: 'tanvi.003@codinggita.com', github: '@tanvis', role: 'MEMBER' }
        ],
        problemStatementId: 'PS-03',
        problemStatementLocked: true,
        submission: {
          figmaUrl: 'https://figma.com/file/quantum-coders',
          githubUrl: 'https://github.com/quantum-coders/telemetry',
          deployUrl: 'https://quantum-telemetry.vercel.app',
          isDraft: false,
          isLocked: true,
          receiptCode: 'PR-SUB-2026-Q912K38A'
        },
        scores: {
          round1: {
            categories: { problemUnderstanding: 27, approachPlanning: 26, teamCoordination: 18, progressSoFar: 17 },
            total: 88,
            notes: 'Dense table layout structure is clean.',
            isLocked: true,
            mentorId: 'MNT-02',
            mentorName: 'Rhea Sharma'
          },
          round2: {
            categories: { designCompleteness: 28, uxQuality: 23, visualQuality: 19, designDecisions: 22 },
            total: 92,
            notes: 'Great font sizing decisions for 60fps ticker animations.',
            isLocked: true,
            mentorId: 'MNT-02',
            mentorName: 'Rhea Sharma'
          }
        }
      },
      {
        teamId: 'PR-2026-004',
        teamName: 'GridGuardians',
        university: 'SU',
        deskNumber: 'Desk 26 (Lab 02)',
        passwordHash: hashPassword('password123'),
        assignedMentor: { name: 'Rhea Sharma', track: 'Interaction Design' },
        members: [
          { name: 'Aditya Rao', email: 'aditya.004@codinggita.com', github: '@adityarao', role: 'LEADER' },
          { name: 'Simran Gill', email: 'simran.004@codinggita.com', github: '@simrangill', role: 'MEMBER' },
          { name: 'Harsh Vyas', email: 'harsh.004@codinggita.com', github: '@harshvyas', role: 'MEMBER' },
          { name: 'Sneha Trivedi', email: 'sneha.004@codinggita.com', github: '@snehat', role: 'MEMBER' }
        ],
        problemStatementId: 'PS-04',
        problemStatementLocked: true,
        submission: {
          figmaUrl: 'https://figma.com/file/grid-guardians',
          githubUrl: '',
          deployUrl: '',
          isDraft: true,
          isLocked: false
        }
      },
      {
        teamId: 'PR-2026-005',
        teamName: 'PixelPioneers',
        university: 'Swarnim',
        deskNumber: 'Desk 31 (Lab 02)',
        passwordHash: hashPassword('password123'),
        assignedMentor: { name: 'Rhea Sharma', track: 'Interaction Design' },
        members: [
          { name: 'Dhruv Raval', email: 'dhruv.005@codinggita.com', github: '@dhruvr', role: 'LEADER' },
          { name: 'Pooja Nair', email: 'pooja.005@codinggita.com', github: '@poojan', role: 'MEMBER' },
          { name: 'Chirag Modi', email: 'chirag.005@codinggita.com', github: '@chiragm', role: 'MEMBER' },
          { name: 'Kruti Dave', email: 'kruti.005@codinggita.com', github: '@krutid', role: 'MEMBER' }
        ],
        problemStatementId: null,
        problemStatementLocked: false
      }
    ];

    for (const t of additionalTeams) {
      const exists = await Team.findOne({ teamId: t.teamId });
      if (!exists) {
        await Team.create(t);
        console.log(`✅ Seeded Team ${t.teamId} (${t.teamName})`);
      }
    }

    // 4. Seed Problem Statements
    const psCount = await ProblemStatement.countDocuments();
    if (psCount === 0) {
      await ProblemStatement.create([
        {
          problemId: 'PS-01',
          title: 'Enterprise Component Design Token Engine',
          track: 'UI Systems & Tokens',
          category: 'Architecture',
          description:
            'Architect a production-grade Design Token management engine that synchronizes typographic scales, color palettes, and spacing variables directly from Figma into compile-ready CSS custom properties with live dark/light contrast auditing.',
          specs: [
            'Dynamic token compiler (JSON -> Vanilla CSS)',
            'Strict WCAG 2.1 AAA contrast ratio inspector',
            'Interactive component playground demonstrating token usage'
          ],
          deliverables: [
            'Figma design system documentation with token matrices',
            'Production GitHub repository with zero third-party UI framework dependencies',
            'Live interactive preview deployment URL'
          ],
          tags: ['Tokens', 'Design Systems', 'Vanilla CSS', 'WCAG']
        },
        {
          problemId: 'PS-02',
          title: 'Real-Time Collaborative Canvas Inspector',
          track: 'DevTools & Interaction',
          category: 'Tooling',
          description:
            'Build an in-browser viewport ruler and element inspector allowing design teams to measure pixel margins, kerning distances, and z-index elevations in real time over any rendered web page.',
          specs: [
            'Hairline overlay crosshairs with sub-pixel precision measurement',
            'Live computed style inspection panel (box-model, typography, flexbox/grid)',
            'Export annotations as structured markdown design change orders'
          ],
          deliverables: [
            'Complete Figma layout of inspection hud & tool palettes',
            'Semantic HTML5 & Vanilla CSS inspector chrome with keyboard accessibility',
            'Deployed web application on Vercel/Netlify'
          ],
          tags: ['DevTools', 'Canvas', 'DOM Inspection', 'Measurement']
        },
        {
          problemId: 'PS-03',
          title: 'High-Frequency Financial Telemetry Terminal',
          track: 'Data Density & Performance',
          category: 'Finance UI',
          description:
            'Design and build a dense, high-throughput financial exchange telemetry terminal capable of rendering order books, depth charts, and transaction feeds without layout shifts or dropping frames below 60fps.',
          specs: [
            'Dense tabular layouts with monospace numeric alignments',
            'Real-time ticking indicators with flash animations on delta updates',
            'Customizable widget grid with responsive drawer navigation'
          ],
          deliverables: [
            'High-density Figma blueprints across 1440px and 1920px viewports',
            'CSS Grid layout built from scratch with zero framework libraries',
            'Production deployment with synthetic trade feed simulation'
          ],
          tags: ['Financial UI', 'Data Density', '60 FPS', 'Grid']
        },
        {
          problemId: 'PS-04',
          title: 'Micro-Interaction Gestural Workflow Suite',
          track: 'Frontend Experience & Motion',
          category: 'Interactions',
          description:
            'Craft a multi-stage approval stepper interface featuring physics-based fluid micro-interactions, optimistic UI updates, drag-to-reorder cards, and zero layout thrashing.',
          specs: [
            'Spring-physics animated status badges and progress steppers',
            'Strict keyboard navigation support (Tab, Arrow keys, Enter, Escape)',
            'Offline-first optimistic updates with visual sync queues'
          ],
          deliverables: [
            'Figma motion timeline detailing easing curves and timing tokens',
            'Pure CSS keyframe & transform implementations without external JS animation libs',
            'Live interactive demo URL'
          ],
          tags: ['Micro-Interactions', 'Motion', 'A11y', 'Physics']
        }
      ]);
      console.log('✅ Seeded 4 Official Problem Statements');
    }

    // 5. Seed Announcements
    const annCount = await Announcement.countDocuments();
    if (annCount === 0) {
      await Announcement.create([
        {
          id: 'ANN-01',
          title: 'Round 2 Figma Review Clearance',
          message: 'Round 2 design review is active. Ensure all component tokens and responsive frames are linked in your submission draft before committee checkpoint.',
          timestamp: '10 mins ago',
          level: 'INFO',
          author: 'Hackathon Committee'
        },
        {
          id: 'ANN-02',
          title: 'Mentor Stations Assigned',
          message: 'Track mentors are stationed continuously across the campus innovation lab. Use the Live Feed "Mentor — Need Help" button for on-site assistance.',
          timestamp: '45 mins ago',
          level: 'INFO',
          author: 'Mentor Desk'
        },
        {
          id: 'ANN-03',
          title: 'Submission Window Advisory',
          message: 'Final submissions require both GitHub repository and live deployment link. Passcode resets must be shared promptly with all team members.',
          timestamp: '2 hours ago',
          level: 'WARNING',
          author: 'Evaluation Panel'
        }
      ]);
      console.log('✅ Seeded Announcements');
    }

    // 6. Ensure all legacy teams have university populated
    await Team.updateMany(
      { $or: [{ university: { $exists: false } }, { university: null }] },
      { $set: { university: 'SU' } }
    );
  } catch (err) {
    console.error('Seed error:', err);
  }
}
