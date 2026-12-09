const express = require('express');
const Meeting = require('../models/Meeting');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/meetings
// @desc    Get all meetings
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { status, upcoming, myMeetings } = req.query;
    
    // Build query
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (upcoming === 'true') {
      query.scheduledDate = { $gte: new Date() };
      query.status = 'scheduled';
    }
    
    if (myMeetings === 'true') {
      query.$or = [
        { organizer: req.user._id },
        { attendees: req.user._id }
      ];
    }
    
    const meetings = await Meeting.find(query)
      .populate('organizer', 'name email')
      .populate('book', 'title author')
      .populate('attendees', 'name email')
      .sort({ scheduledDate: 1 });
    
    res.json(meetings);
  } catch (error) {
    console.error('Get meetings error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/meetings/:id
// @desc    Get single meeting
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id)
      .populate('organizer', 'name email')
      .populate('book', 'title author')
      .populate('attendees', 'name email');
    
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }
    
    res.json(meeting);
  } catch (error) {
    console.error('Get meeting error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Meeting not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/meetings
// @desc    Create new meeting
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { 
      title, 
      description, 
      bookId, 
      scheduledDate, 
      duration,
      location, 
      meetingLink, 
      maxAttendees,
      agenda
    } = req.body;

    // Validation
    if (!title || !description || !scheduledDate) {
      return res.status(400).json({ message: 'Please provide title, description, and scheduled date' });
    }

    // Validate date is not in the past
    if (new Date(scheduledDate) < new Date()) {
      return res.status(400).json({ message: 'Meeting date cannot be in the past' });
    }

    // Create meeting
    const meeting = new Meeting({
      title,
      description,
      book: bookId || null,
      organizer: req.user._id,
      scheduledDate,
      duration: duration || 60,
      location: location || 'Online',
      meetingLink: meetingLink || '',
      maxAttendees: maxAttendees || 50,
      agenda: agenda || '',
      attendees: [req.user._id] // Organizer automatically joins
    });

    await meeting.save();
    await meeting.populate('organizer', 'name email');
    
    if (meeting.book) {
      await meeting.populate('book', 'title author');
    }
    
    await meeting.populate('attendees', 'name email');

    res.status(201).json(meeting);
  } catch (error) {
    console.error('Create meeting error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/meetings/:id
// @desc    Update meeting
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    // Check if user is organizer
    if (meeting.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this meeting' });
    }

    const { 
      title, 
      description, 
      scheduledDate, 
      duration,
      location, 
      meetingLink, 
      status, 
      agenda,
      notes 
    } = req.body;

    // Update fields
    if (title) meeting.title = title;
    if (description) meeting.description = description;
    if (scheduledDate) {
      if (new Date(scheduledDate) < new Date()) {
        return res.status(400).json({ message: 'Meeting date cannot be in the past' });
      }
      meeting.scheduledDate = scheduledDate;
    }
    if (duration) meeting.duration = duration;
    if (location) meeting.location = location;
    if (meetingLink !== undefined) meeting.meetingLink = meetingLink;
    if (status) meeting.status = status;
    if (agenda !== undefined) meeting.agenda = agenda;
    if (notes !== undefined) meeting.notes = notes;

    await meeting.save();
    await meeting.populate('organizer', 'name email');
    await meeting.populate('attendees', 'name email');
    
    if (meeting.book) {
      await meeting.populate('book', 'title author');
    }

    res.json(meeting);
  } catch (error) {
    console.error('Update meeting error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Meeting not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/meetings/:id/join
// @desc    Join meeting
// @access  Private
router.put('/:id/join', auth, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    // Check if already attending
    if (meeting.attendees.some(id => id.toString() === req.user._id.toString())) {
      return res.status(400).json({ message: 'Already joined this meeting' });
    }

    // Check if meeting is full
    if (meeting.attendees.length >= meeting.maxAttendees) {
      return res.status(400).json({ message: 'Meeting is full' });
    }

    // Check if meeting is in the past
    if (meeting.scheduledDate < new Date()) {
      return res.status(400).json({ message: 'Cannot join a past meeting' });
    }

    // Check if meeting is cancelled
    if (meeting.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot join a cancelled meeting' });
    }

    // Add attendee
    meeting.attendees.push(req.user._id);
    await meeting.save();
    await meeting.populate('attendees', 'name email');
    await meeting.populate('organizer', 'name email');

    res.json(meeting);
  } catch (error) {
    console.error('Join meeting error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Meeting not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/meetings/:id/leave
// @desc    Leave meeting
// @access  Private
router.put('/:id/leave', auth, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    // Check if organizer
    if (meeting.organizer.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Organizer cannot leave the meeting' });
    }

    // Check if attending
    if (!meeting.attendees.some(id => id.toString() === req.user._id.toString())) {
      return res.status(400).json({ message: 'Not attending this meeting' });
    }

    // Remove attendee
    meeting.attendees = meeting.attendees.filter(
      id => id.toString() !== req.user._id.toString()
    );

    await meeting.save();
    await meeting.populate('attendees', 'name email');

    res.json(meeting);
  } catch (error) {
    console.error('Leave meeting error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Meeting not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/meetings/:id
// @desc    Delete meeting
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    // Check if user is organizer
    if (meeting.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this meeting' });
    }

    await meeting.deleteOne();
    res.json({ message: 'Meeting deleted successfully' });
  } catch (error) {
    console.error('Delete meeting error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Meeting not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/meetings/:id/cancel
// @desc    Cancel meeting
// @access  Private
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    // Check if user is organizer
    if (meeting.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this meeting' });
    }

    meeting.status = 'cancelled';
    await meeting.save();
    await meeting.populate('organizer', 'name email');
    await meeting.populate('attendees', 'name email');

    res.json(meeting);
  } catch (error) {
    console.error('Cancel meeting error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Meeting not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;