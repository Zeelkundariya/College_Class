import mongoose from 'mongoose';

const eventPhasesSchema = new mongoose.Schema({
  // Singleton identifier
  key: {
    type: String,
    default: 'GLOBAL_EVENT_STATE',
    unique: true
  },
  // 1. Registrations Open
  registrationsOpen: {
    type: Boolean,
    default: false
  },
  // 2. Problem Statements Released
  problemStatementsReleased: {
    type: Boolean,
    default: false
  },
  // 3. Submission Portal Unlocked
  submissionPortalUnlocked: {
    type: Boolean,
    default: false
  },
  // 4. Round 1 Evaluation Active
  round1Active: {
    type: Boolean,
    default: false
  },
  // 5. Round 2 Evaluation Active
  round2Active: {
    type: Boolean,
    default: false
  },
  // 6. Round 3 Evaluation Active
  round3Active: {
    type: Boolean,
    default: false
  },
  // 7. Finalist Announcement Live
  finalistsLive: {
    type: Boolean,
    default: false
  },
  // 8. Certificate Generation Enabled
  certificatesEnabled: {
    type: Boolean,
    default: false
  },
  // 9. Public Live Leaderboard Visibility
  publicLeaderboardLive: {
    type: Boolean,
    default: false
  },
  // Real Global Countdown Target
  countdownTarget: {
    type: Date,
    default: () => new Date('2026-10-05T10:00:00+05:30')
  },
  // Active Submission Deadline
  submissionDeadline: {
    type: Date,
    default: () => new Date(Date.now() + 18 * 60 * 60 * 1000)
  },
  lastModifiedBy: {
    adminId: { type: String, default: 'SYSTEM' },
    adminName: { type: String, default: 'System Initializer' }
  },
  lastModifiedAt: {
    type: Date,
    default: Date.now
  },
  history: [
    {
      phaseKey: String,
      previousValue: Boolean,
      newValue: Boolean,
      changedBy: mongoose.Schema.Types.Mixed,
      reason: String,
      changedAt: { type: Date, default: Date.now }
    }
  ]
});

export const EventPhases = mongoose.model('EventPhases', eventPhasesSchema);
