import express from 'express';
import { updateProgress, getUserProgress } from '../controllers/progressController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All progress routes are private to the logged in user
router.use(protect);

router.route('/')
  .get(getUserProgress);

router.route('/:videoId')
  .post(updateProgress);

export default router;
