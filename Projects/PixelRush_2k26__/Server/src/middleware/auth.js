import { Session } from '../models/Session.js';
import { Team } from '../models/Team.js';

export async function requireAuth(req, res, next) {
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
        error: 'UNAUTHORIZED',
        message: 'Authentication required. No session token provided.'
      });
    }

    const session = await Session.findOne({ token });
    if (!session) {
      return res.status(401).json({
        error: 'SESSION_EXPIRED',
        message: 'Session has expired or is invalid. Please log in again.'
      });
    }

    const team = await Team.findOne({ teamId: session.teamId });
    if (!team) {
      return res.status(404).json({
        error: 'TEAM_NOT_FOUND',
        message: 'Team record not found for this session.'
      });
    }

    if (team.status === 'disqualified') {
      return res.status(403).json({
        error: 'TEAM_DISQUALIFIED',
        message: `Team ${team.teamId} has been disqualified: ${team.disqualifiedReason || 'Administrative revocation'}.`,
        teamId: team.teamId,
        teamName: team.teamName,
        deskNumber: team.deskNumber,
        disqualifiedReason: team.disqualifiedReason || 'Administrative revocation by hackathon committee'
      });
    }


    if (team.status === 'deleted') {
      return res.status(403).json({
        error: 'TEAM_DELETED',
        message: `Team ${team.teamId} record has been decommissioned.`
      });
    }

    req.session = session;
    req.team = team;
    next();
  } catch (err) {
    console.error('requireAuth error:', err);
    res.status(500).json({ error: 'INTERNAL_ERROR', message: 'Authentication verification failed.' });
  }
}

export function requireLeader(req, res, next) {
  if (!req.session || req.session.role !== 'LEADER') {
    return res.status(403).json({
      error: 'LEADER_EXCLUSIVE_ACTION',
      message: 'Access denied: Only the designated Team Leader can perform this action.'
    });
  }
  next();
}
