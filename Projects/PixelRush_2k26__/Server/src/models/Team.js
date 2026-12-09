import mongoose from 'mongoose';

const MemberSchema = new mongoose.Schema({
  fullName: { type: String, trim: true },
  name: { type: String, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  githubUsername: { type: String, trim: true },
  github: { type: String, trim: true },
  role: { type: String, enum: ['LEADER', 'MEMBER'], default: 'MEMBER' }
}, { _id: false });

const LeaderSchema = new mongoose.Schema({
  fullName: { type: String, trim: true },
  name: { type: String, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  githubUsername: { type: String, trim: true },
  github: { type: String, trim: true },
  phoneNumber: { type: String, trim: true }
}, { _id: false });

const Round1ScoresSchema = new mongoose.Schema({
  categories: {
    problemUnderstanding: { type: Number, default: 0, min: 0, max: 30 },
    approachPlanning: { type: Number, default: 0, min: 0, max: 30 },
    teamCoordination: { type: Number, default: 0, min: 0, max: 20 },
    progressSoFar: { type: Number, default: 0, min: 0, max: 20 },
  },
  total: { type: Number, default: 0, min: 0, max: 100 },
  notes: { type: String, default: '' },
  isLocked: { type: Boolean, default: false },
  lockedAt: { type: Date, default: null },
  mentorId: { type: String, default: null },
  mentorName: { type: String, default: null },
  updatedAt: { type: Date, default: Date.now }
}, { _id: false });

const Round2ScoresSchema = new mongoose.Schema({
  categories: {
    designCompleteness: { type: Number, default: 0, min: 0, max: 30 },
    uxQuality: { type: Number, default: 0, min: 0, max: 25 },
    visualQuality: { type: Number, default: 0, min: 0, max: 20 },
    designDecisions: { type: Number, default: 0, min: 0, max: 25 },
  },
  total: { type: Number, default: 0, min: 0, max: 100 },
  notes: { type: String, default: '' },
  isLocked: { type: Boolean, default: false },
  lockedAt: { type: Date, default: null },
  mentorId: { type: String, default: null },
  mentorName: { type: String, default: null },
  updatedAt: { type: Date, default: Date.now }
}, { _id: false });

const Round3ScoresSchema = new mongoose.Schema({
  categories: {
    problemRelevance: { type: Number, default: 0, min: 0, max: 20 },
    implementation: { type: Number, default: 0, min: 0, max: 30 },
    designFidelity: { type: Number, default: 0, min: 0, max: 25 },
    executionPolish: { type: Number, default: 0, min: 0, max: 25 },
  },
  total: { type: Number, default: 0, min: 0, max: 100 },
  notes: { type: String, default: '' },
  isLocked: { type: Boolean, default: false },
  lockedAt: { type: Date, default: null },
  mentorId: { type: String, default: null },
  mentorName: { type: String, default: null },
  updatedAt: { type: Date, default: Date.now }
}, { _id: false });

const TeamFlagSchema = new mongoose.Schema({
  flaggedBy: { type: String, required: true },
  mentorName: { type: String, required: true },
  reason: { type: String, required: true },
  note: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now }
}, { _id: false });

const TeamSchema = new mongoose.Schema({
  teamId: { type: String, required: true, unique: true, uppercase: true, trim: true },
  teamName: { type: String, required: true, trim: true },
  university: { type: String, enum: ['SU', 'Swarnim'], default: 'SU', trim: true },
  deskNumber: { type: String, default: 'Desk 14 (Lab 03)' },
  passwordHash: { type: String, required: function() { return this.isNew; }, select: false },
  assignedMentor: {
    name: { type: String, default: 'Prof. Devang Patel' },
    track: { type: String, default: 'UI Architecture & Frontend Systems' }
  },
  leader: { type: LeaderSchema, default: null },
  members: [MemberSchema],
  formSubmittedAt: { type: Date, default: null },
  problemStatementId: { type: String, default: null },
  problemStatementLocked: { type: Boolean, default: false },
  problemStatementLockedAt: { type: Date, default: null },
  submission: {
    figmaUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    deployUrl: { type: String, default: '' },
    notes: { type: String, default: '' },
    isDraft: { type: Boolean, default: true },
    isLocked: { type: Boolean, default: false },
    submittedAt: { type: Date, default: null },
    submittedBy: { type: String, default: null },
    receiptCode: { type: String, default: null }
  },
  activeSos: {
    requestedBy: { type: String, default: null },
    requestedByName: { type: String, default: null },
    status: { type: String, enum: ['NONE', 'PENDING', 'ON_THE_WAY', 'RESOLVED'], default: 'NONE' },
    requestedAt: { type: Date, default: null },
    resolvedBy: { type: String, default: null },
    resolvedByName: { type: String, default: null },
    resolvedAt: { type: Date, default: null },
    resolvedRole: { type: String, default: null }
  },
  scores: {
    round1: { type: Round1ScoresSchema, default: () => ({}) },
    round2: { type: Round2ScoresSchema, default: () => ({}) },
    round3: { type: Round3ScoresSchema, default: () => ({}) },
  },
  flags: [TeamFlagSchema],
  status: {
    type: String,
    enum: ['active', 'disqualified', 'deleted'],
    default: 'active'
  },
  disqualifiedReason: {
    type: String,
    default: ''
  },
  disqualifiedAt: {
    type: Date,
    default: null
  },
  deletedAt: {
    type: Date,
    default: null
  },
  tags: {
    type: [String],
    default: []
  }
}, { timestamps: true });

export const Team = mongoose.models.Team || mongoose.model('Team', TeamSchema);
