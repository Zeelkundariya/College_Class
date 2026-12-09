import { AdminSession } from '../models/AdminSession.js';
import { Admin } from '../models/Admin.js';
import { Session } from '../models/Session.js';
import { MentorSession } from '../models/MentorSession.js';

export async function requireAdminAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'AUTH_REQUIRED',
        message: 'Admin authorization header required.'
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        error: 'TOKEN_MISSING',
        message: 'Admin bearer token missing.'
      });
    }

    // 1. Verify against AdminSession
    const adminSession = await AdminSession.findOne({ token });
    if (adminSession) {
      const admin = await Admin.findOne({ adminId: adminSession.adminId });
      if (!admin) {
        return res.status(401).json({
          error: 'ADMIN_NOT_FOUND',
          message: 'Admin account associated with session does not exist.'
        });
      }

      req.admin = admin;
      req.adminSession = adminSession;
      return next();
    }

    // 2. Strict Role Isolation Check:
    // If token belongs to a student or mentor session, explicitly reject with 403 Forbidden!
    const isStudentSession = await Session.findOne({ token });
    const isMentorSession = await MentorSession.findOne({ token });

    if (isStudentSession || isMentorSession) {
      return res.status(403).json({
        error: 'FORBIDDEN_ROLE',
        message: 'Access denied: Admin credentials required. Student and mentor sessions are strictly prohibited from executive command endpoints.'
      });
    }

    return res.status(401).json({
      error: 'INVALID_TOKEN',
      message: 'Admin session is invalid or expired. Please re-authenticate.'
    });
  } catch (err) {
    console.error('Admin auth middleware error:', err);
    res.status(500).json({
      error: 'AUTH_FAILED',
      message: 'Internal server error validating administrative session.'
    });
  }
}
