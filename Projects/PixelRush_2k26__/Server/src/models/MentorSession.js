import mongoose from 'mongoose';

const MentorSessionSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true, index: true },
  mentorId: { type: String, required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  track: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: '7d' }
});

export const MentorSession = mongoose.models.MentorSession || mongoose.model('MentorSession', MentorSessionSchema);
