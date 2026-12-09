const express = require('express');
const Discussion = require('../models/Discussion');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/discussions
// @desc    Get all discussions
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { tag, bookId, search } = req.query;
    
    // Build query
    let query = { isActive: true };
    
    if (tag) {
      query.tags = tag;
    }
    
    if (bookId) {
      query.book = bookId;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }
    
    const discussions = await Discussion.find(query)
      .populate('createdBy', 'name email')
      .populate('book', 'title author')
      .populate('comments.user', 'name')
      .sort({ isPinned: -1, createdAt: -1 });
    
    res.json(discussions);
  } catch (error) {
    console.error('Get discussions error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/discussions/:id
// @desc    Get single discussion
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('book', 'title author')
      .populate('comments.user', 'name');
    
    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    // Increment views
    discussion.views += 1;
    await discussion.save();
    
    res.json(discussion);
  } catch (error) {
    console.error('Get discussion error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/discussions
// @desc    Create new discussion
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { title, content, bookId, tags } = req.body;

    // Validation
    if (!title || !content) {
      return res.status(400).json({ message: 'Please provide title and content' });
    }

    // Create discussion
    const discussion = new Discussion({
      title,
      content,
      book: bookId || null,
      createdBy: req.user._id,
      tags: tags || []
    });

    await discussion.save();
    await discussion.populate('createdBy', 'name email');
    
    if (discussion.book) {
      await discussion.populate('book', 'title author');
    }

    res.status(201).json(discussion);
  } catch (error) {
    console.error('Create discussion error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/discussions/:id
// @desc    Update discussion
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }

    // Check if user created the discussion
    if (discussion.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this discussion' });
    }

    const { title, content, tags } = req.body;

    // Update fields
    if (title) discussion.title = title;
    if (content) discussion.content = content;
    if (tags) discussion.tags = tags;

    await discussion.save();
    await discussion.populate('createdBy', 'name email');
    await discussion.populate('book', 'title author');

    res.json(discussion);
  } catch (error) {
    console.error('Update discussion error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/discussions/:id/comments
// @desc    Add comment to discussion
// @access  Private
router.post('/:id/comments', auth, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Please provide comment content' });
    }

    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }

    // Add comment
    discussion.comments.push({
      user: req.user._id,
      content
    });

    await discussion.save();
    await discussion.populate('comments.user', 'name');
    await discussion.populate('createdBy', 'name email');

    res.json(discussion);
  } catch (error) {
    console.error('Add comment error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/discussions/:id/comments/:commentId
// @desc    Update comment
// @access  Private
router.put('/:id/comments/:commentId', auth, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Please provide comment content' });
    }

    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }

    // Find comment
    const comment = discussion.comments.id(req.params.commentId);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check if user owns the comment
    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this comment' });
    }

    // Update comment
    comment.content = content;

    await discussion.save();
    await discussion.populate('comments.user', 'name');

    res.json(discussion);
  } catch (error) {
    console.error('Update comment error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Discussion or comment not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/discussions/:id/comments/:commentId
// @desc    Delete comment
// @access  Private
router.delete('/:id/comments/:commentId', auth, async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }

    // Find comment
    const comment = discussion.comments.id(req.params.commentId);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check if user owns the comment
    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    // Remove comment
    discussion.comments.pull(req.params.commentId);
    await discussion.save();

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Delete comment error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Discussion or comment not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/discussions/:id
// @desc    Delete discussion
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }

    // Check if user created the discussion
    if (discussion.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this discussion' });
    }

    await discussion.deleteOne();
    res.json({ message: 'Discussion deleted successfully' });
  } catch (error) {
    console.error('Delete discussion error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/discussions/:id/pin
// @desc    Pin/unpin discussion (admin only - simplified)
// @access  Private
router.put('/:id/pin', auth, async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }

    // Check if user created the discussion
    if (discussion.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to pin this discussion' });
    }

    discussion.isPinned = !discussion.isPinned;
    await discussion.save();

    res.json(discussion);
  } catch (error) {
    console.error('Pin discussion error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Discussion not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;