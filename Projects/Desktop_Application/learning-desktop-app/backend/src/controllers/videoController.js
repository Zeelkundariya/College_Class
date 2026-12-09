import Video from '../models/Video.js';
import Subject from '../models/Subject.js';

// @desc    Get all active videos for a specific subject
// @route   GET /api/v1/subjects/:subjectId/videos
// @access  Private
export const getVideosForSubject = async (req, res, next) => {
  try {
    const { subjectId } = req.params;

    // Verify subject exists and is active
    const subject = await Subject.findById(subjectId);
    if (!subject || !subject.isActive) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Subject not found' }
      });
    }

    const videos = await Video.find({ subjectId, isActive: true }).sort('order');
    
    res.status(200).json({
      success: true,
      count: videos.length,
      data: videos
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single video details
// @route   GET /api/v1/videos/:id
// @access  Private
export const getVideo = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id).populate('subjectId', 'name isActive');
    
    if (!video || !video.isActive) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Video not found' }
      });
    }

    // Double check that the parent subject is also active
    if (!video.subjectId.isActive) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Parent subject is inactive' }
      });
    }

    res.status(200).json({
      success: true,
      data: video
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new video (Admin only)
// @route   POST /api/v1/videos
// @access  Private/Admin
export const createVideo = async (req, res, next) => {
  try {
    const video = await Video.create(req.body);
    
    res.status(201).json({
      success: true,
      data: video
    });
  } catch (error) {
    next(error);
  }
};
