import mongoose from 'mongoose';

const HelpTicketSchema = new mongoose.Schema({
  ticketId: { type: String, required: true, unique: true, uppercase: true },
  teamId: { type: String, required: true, uppercase: true },
  teamName: { type: String, required: true },
  deskNumber: { type: String, default: 'Desk Unassigned' },
  callerName: { type: String, required: true },
  callerEmail: { type: String, required: true },
  track: { type: String, default: 'General / UI Architecture' },
  status: {
    type: String,
    enum: ['OPEN', 'CLAIMED', 'EN_ROUTE', 'RESOLVED'],
    default: 'OPEN'
  },
  claimedBy: {
    mentorId: { type: String, default: null },
    mentorName: { type: String, default: null },
    claimedAt: { type: Date, default: null }
  },
  requestedAt: { type: Date, default: Date.now },
  enRouteAt: { type: Date, default: null },
  resolvedAt: { type: Date, default: null },
  resolvedBy: {
    id: { type: String, default: null },
    name: { type: String, default: null },
    role: { type: String, enum: ['MENTOR', 'LEADER'], default: null }
  },
  notes: { type: String, default: '' }
}, { timestamps: true });

export const HelpTicket = mongoose.models.HelpTicket || mongoose.model('HelpTicket', HelpTicketSchema);
