import mongoose from 'mongoose';

const MentorSchema = new mongoose.Schema({
  mentorId: { type: String, required: true, unique: true, uppercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: function() { return this.isNew; }, select: false },
  track: { type: String, required: true },
  university: { type: String, enum: ['SU', 'Swarnim'], required: true, trim: true },
  zone: { type: String, default: 'Lab 03 — Main Campus' },
  avatar: { type: String, default: '' },
  assignedTeams: [{ type: String, uppercase: true, trim: true }]
}, { timestamps: true });

export const Mentor = mongoose.models.Mentor || mongoose.model('Mentor', MentorSchema);
