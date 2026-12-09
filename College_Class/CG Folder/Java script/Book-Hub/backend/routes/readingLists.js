const express = require('express');
const ReadingList = require('../models/ReadingList');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/reading-lists
// @desc    Get all reading lists for user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const lists = await ReadingList.find({ user: req.user._id })
      .populate('books.book')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(lists);
  } catch (error) {
    console.error('Get reading lists error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reading-lists/public
// @desc    Get all public reading lists
// @access  Private
router.get('/public', auth, async (req, res) => {
  try {
    const lists = await ReadingList.find({ isPublic: true })
      .populate('books.book')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(lists);
  } catch (error) {
    console.error('Get public lists error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reading-lists/:id
// @desc    Get single reading list
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const list = await ReadingList.findById(req.params.id)
      .populate('books.book')
      .populate('user', 'name email');
    
    if (!list) {
      return res.status(404).json({ message: 'Reading list not found' });
    }
    
    // Check if user owns the list or if it's public
    if (list.user._id.toString() !== req.user._id.toString() && !list.isPublic) {
      return res.status(403).json({ message: 'Not authorized to view this list' });
    }
    
    res.json(list);
  } catch (error) {
    console.error('Get reading list error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Reading list not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/reading-lists
// @desc    Create new reading list
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, isPublic, category } = req.body;

    // Validation
    if (!name) {
      return res.status(400).json({ message: 'Please provide a list name' });
    }

    // Create list
    const list = new ReadingList({
      name,
      description: description || '',
      isPublic: isPublic || false,
      category: category || 'General',
      user: req.user._id
    });

    await list.save();
    await list.populate('user', 'name email');

    res.status(201).json(list);
  } catch (error) {
    console.error('Create reading list error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/reading-lists/:id
// @desc    Update reading list
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const list = await ReadingList.findById(req.params.id);

    if (!list) {
      return res.status(404).json({ message: 'Reading list not found' });
    }

    // Check if user owns the list
    if (list.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this list' });
    }

    const { name, description, isPublic, category } = req.body;

    // Update fields
    if (name) list.name = name;
    if (description !== undefined) list.description = description;
    if (isPublic !== undefined) list.isPublic = isPublic;
    if (category) list.category = category;

    await list.save();
    await list.populate('books.book');

    res.json(list);
  } catch (error) {
    console.error('Update reading list error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Reading list not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/reading-lists/:id/books
// @desc    Add book to reading list
// @access  Private
router.post('/:id/books', auth, async (req, res) => {
  try {
    const { bookId, status } = req.body;
    
    if (!bookId) {
      return res.status(400).json({ message: 'Please provide a book ID' });
    }

    const list = await ReadingList.findById(req.params.id);

    if (!list) {
      return res.status(404).json({ message: 'Reading list not found' });
    }

    // Check if user owns the list
    if (list.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this list' });
    }

    // Check if book already in list
    const bookExists = list.books.some(b => b.book.toString() === bookId);
    if (bookExists) {
      return res.status(400).json({ message: 'Book already exists in this list' });
    }

    // Add book
    list.books.push({
      book: bookId,
      status: status || 'to-read'
    });

    await list.save();
    await list.populate('books.book');

    res.json(list);
  } catch (error) {
    console.error('Add book to list error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Reading list or book not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/reading-lists/:id/books/:bookId
// @desc    Update book status in reading list
// @access  Private
router.put('/:id/books/:bookId', auth, async (req, res) => {
  try {
    const { status, notes } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Please provide a status' });
    }

    const list = await ReadingList.findById(req.params.id);

    if (!list) {
      return res.status(404).json({ message: 'Reading list not found' });
    }

    // Check if user owns the list
    if (list.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this list' });
    }

    // Find book in list
    const bookIndex = list.books.findIndex(
      b => b.book.toString() === req.params.bookId
    );

    if (bookIndex === -1) {
      return res.status(404).json({ message: 'Book not found in this list' });
    }

    // Update status
    list.books[bookIndex].status = status;
    
    if (notes !== undefined) {
      list.books[bookIndex].notes = notes;
    }

    // Update timestamps based on status
    if (status === 'reading' && !list.books[bookIndex].startedAt) {
      list.books[bookIndex].startedAt = new Date();
    } else if (status === 'completed' && !list.books[bookIndex].completedAt) {
      list.books[bookIndex].completedAt = new Date();
    }

    await list.save();
    await list.populate('books.book');

    res.json(list);
  } catch (error) {
    console.error('Update book status error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Reading list or book not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/reading-lists/:id/books/:bookId
// @desc    Remove book from reading list
// @access  Private
router.delete('/:id/books/:bookId', auth, async (req, res) => {
  try {
    const list = await ReadingList.findById(req.params.id);

    if (!list) {
      return res.status(404).json({ message: 'Reading list not found' });
    }

    // Check if user owns the list
    if (list.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this list' });
    }

    // Remove book from list
    list.books = list.books.filter(
      b => b.book.toString() !== req.params.bookId
    );

    await list.save();
    res.json(list);
  } catch (error) {
    console.error('Remove book from list error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Reading list or book not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/reading-lists/:id
// @desc    Delete reading list
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const list = await ReadingList.findById(req.params.id);

    if (!list) {
      return res.status(404).json({ message: 'Reading list not found' });
    }

    // Check if user owns the list
    if (list.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this list' });
    }

    await list.deleteOne();
    res.json({ message: 'Reading list deleted successfully' });
  } catch (error) {
    console.error('Delete reading list error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Reading list not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;