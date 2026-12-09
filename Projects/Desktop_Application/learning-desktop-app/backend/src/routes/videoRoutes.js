import express from 'express';
import { getVideo, createVideo } from '../controllers/videoController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('admin'), createVideo);

router.route('/:id')
  .get(protect, getVideo);

export default router;
