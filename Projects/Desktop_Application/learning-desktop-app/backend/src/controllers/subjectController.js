import Subject from '../models/Subject.js';

// @desc    Get all active subjects
// @route   GET /api/v1/subjects
// @access  Private (or Public depending on design, let's say Private)
export const getSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find({ isActive: true });
    
    res.status(200).json({
      success: true,
      count: subjects.length,
      data: subjects
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single subject
// @route   GET /api/v1/subjects/:id
// @access  Private
export const getSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id);
    
    if (!subject || !subject.isActive) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Subject not found' }
      });
    }

    res.status(200).json({
      success: true,
      data: subject
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new subject (Admin only)
// @route   POST /api/v1/subjects
// @access  Private/Admin
export const createSubject = async (req, res, next) => {
  try {
    const subject = await Subject.create(req.body);
    
    res.status(201).json({
      success: true,
      data: subject
    });
  } catch (error) {
    next(error);
  }
};
