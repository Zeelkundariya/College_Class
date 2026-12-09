import mongoose from 'mongoose';

const SessionSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true, index: true },
  teamId: { type: String, required: true },
  memberEmail: { type: String, required: true },
  memberName: { type: String, required: true },
  role: { type: String, enum: ['LEADER', 'MEMBER'], required: true },
  createdAt: { type: Date, default: Date.now, expires: '7d' }
});

export const Session = mongoose.models.Session || mongoose.model('Session', SessionSchema);
