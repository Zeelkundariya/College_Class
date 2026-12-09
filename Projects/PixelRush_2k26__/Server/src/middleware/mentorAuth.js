import { MentorSession } from '../models/MentorSession.js';
import { Mentor } from '../models/Mentor.js';

export async function requireMentorAuth(req, res, next) {
  try {
    let token = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.query.token) {
      token = req.query.token;
    }

    if (!token) {
      return res.status(401).json({
        error: 'MENTOR_UNAUTHORIZED',
        message: 'Mentor authentication required. No session token provided.'
      });
    }

    const session = await MentorSession.findOne({ token });
    if (!session) {
      return res.status(401).json({
        error: 'MENTOR_SESSION_EXPIRED',
        message: 'Mentor session has expired or is invalid. Please log in at /mentor/login.'
      });
    }

    const mentor = await Mentor.findOne({ mentorId: session.mentorId });
    if (!mentor) {
      return res.status(404).json({
        error: 'MENTOR_NOT_FOUND',
        message: 'Mentor record not found for this session.'
      });
    }

    req.mentorSession = session;
    req.mentor = mentor;
    next();
  } catch (err) {
    console.error('requireMentorAuth error:', err);
    res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Mentor verification failed.' });
  }
}
