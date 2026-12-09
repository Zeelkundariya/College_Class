import Progress from '../models/Progress.js';
import Video from '../models/Video.js';

// @desc    Update or create progress/notes for a video
// @route   POST /api/v1/progress/:videoId
// @access  Private
export const updateProgress = async (req, res, next) => {
  try {
    const { videoId } = req.params;
    const { isCompleted, notes } = req.body;
    const userId = req.user.id;

    // First, verify the video exists to get the subjectId
    const video = await Video.findById(videoId);
    if (!video) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Video not found' } });
    }

    // Upsert (Update if exists, Create if it doesn't)
    const progress = await Progress.findOneAndUpdate(
      { userId, videoId },
      { 
        userId, 
        videoId, 
        subjectId: video.subjectId,
        $set: {
          ...(isCompleted !== undefined && { isCompleted }),
          ...(notes !== undefined && { notes }),
          lastAccessedAt: Date.now()
        }
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: progress
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's progress for all videos (for dashboard)
// @route   GET /api/v1/progress
// @access  Private
export const getUserProgress = async (req, res, next) => {
  try {
    // Populate video info so dashboard can show "Continue Learning"
    const progress = await Progress.find({ userId: req.user.id })
      .sort('-lastAccessedAt')
      .populate({
        path: 'videoId',
        select: 'title thumbnail duration subjectId',
        populate: {
          path: 'subjectId',
          select: 'name'
        }
      });

    res.status(200).json({
      success: true,
      count: progress.length,
      data: progress
    });
  } catch (error) {
    next(error);
  }
};
