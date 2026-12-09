import express from 'express';
import { getSubjects, getSubject, createSubject } from '../controllers/subjectController.js';
import { getVideosForSubject } from '../controllers/videoController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Publicly/Privately accessible routes (depending on requirements, keeping private for learning app)
router.route('/')
  .get(protect, getSubjects)
  .post(protect, authorize('admin'), createSubject);

router.route('/:id')
  .get(protect, getSubject);

// Mount video fetch for specific subject
router.route('/:subjectId/videos')
  .get(protect, getVideosForSubject);

export default router;
