const express = require('express');
const Book = require('../models/Book');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/books
// @desc    Get all books
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { genre, search, sortBy } = req.query;
    
    // Build query
    let query = {};
    
    if (genre) {
      query.genre = genre;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Build sort
    let sort = { createdAt: -1 }; // Default: newest first
    
    if (sortBy === 'rating') {
      sort = { averageRating: -1 };
    } else if (sortBy === 'title') {
      sort = { title: 1 };
    } else if (sortBy === 'author') {
      sort = { author: 1 };
    }
    
    const books = await Book.find(query)
      .populate('addedBy', 'name email')
      .populate('ratings.user', 'name')
      .sort(sort);
    
    res.json(books);
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/books/:id
// @desc    Get single book by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('addedBy', 'name email')
      .populate('ratings.user', 'name');
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    res.json(book);
  } catch (error) {
    console.error('Get book error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/books
// @desc    Add new book
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { title, author, description, genre, isbn, publishedYear } = req.body;

    // Validation
    if (!title || !author || !description || !genre) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Create book
    const book = new Book({
      title,
      author,
      description,
      genre,
      isbn: isbn || '',
      publishedYear: publishedYear || null,
      addedBy: req.user._id
    });

    await book.save();
    await book.populate('addedBy', 'name email');

    res.status(201).json(book);
  } catch (error) {
    console.error('Add book error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/books/:id
// @desc    Update book
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if user is the one who added the book
    if (book.addedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this book' });
    }

    const { title, author, description, genre, isbn, publishedYear } = req.body;

    // Update fields
    if (title) book.title = title;
    if (author) book.author = author;
    if (description) book.description = description;
    if (genre) book.genre = genre;
    if (isbn !== undefined) book.isbn = isbn;
    if (publishedYear !== undefined) book.publishedYear = publishedYear;

    await book.save();
    await book.populate('addedBy', 'name email');
    
    res.json(book);
  } catch (error) {
    console.error('Update book error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/books/:id/rate
// @desc    Rate a book
// @access  Private
router.put('/:id/rate', auth, async (req, res) => {
  try {
    const { rating, review } = req.body;
    
    // Validation
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if user already rated this book
    const existingRatingIndex = book.ratings.findIndex(
      r => r.user.toString() === req.user._id.toString()
    );

    if (existingRatingIndex > -1) {
      // Update existing rating
      book.ratings[existingRatingIndex].rating = rating;
      book.ratings[existingRatingIndex].review = review || '';
    } else {
      // Add new rating
      book.ratings.push({
        user: req.user._id,
        rating,
        review: review || ''
      });
    }

    // Calculate average rating (done in pre-save hook)
    await book.save();
    await book.populate('ratings.user', 'name');
    await book.populate('addedBy', 'name email');

    res.json(book);
  } catch (error) {
    console.error('Rate book error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/books/:id/rate
// @desc    Delete user's rating
// @access  Private
router.delete('/:id/rate', auth, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Remove user's rating
    book.ratings = book.ratings.filter(
      r => r.user.toString() !== req.user._id.toString()
    );

    await book.save();
    await book.populate('addedBy', 'name email');

    res.json(book);
  } catch (error) {
    console.error('Delete rating error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/books/:id
// @desc    Delete book
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if user is the one who added the book
    if (book.addedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this book' });
    }

    await book.deleteOne();
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Delete book error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/books/user/:userId
// @desc    Get books by user
// @access  Private
router.get('/user/:userId', auth, async (req, res) => {
  try {
    const books = await Book.find({ addedBy: req.params.userId })
      .populate('addedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(books);
  } catch (error) {
    console.error('Get user books error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;