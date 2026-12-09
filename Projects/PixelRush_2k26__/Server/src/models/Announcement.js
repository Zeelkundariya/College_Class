import mongoose from 'mongoose';

const AnnouncementSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  timestamp: { type: String, required: true },
  level: { type: String, enum: ['INFO', 'WARNING', 'CRITICAL'], default: 'INFO' },
  author: { type: String, default: 'Hackathon Committee' }
}, { timestamps: true });

export const Announcement = mongoose.models.Announcement || mongoose.model('Announcement', AnnouncementSchema);
