const mongoose = require('mongoose');

const readingListItemSchema = new mongoose.Schema({
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true
  },
  status: {
    type: String,
    enum: ['to-read', 'reading', 'completed'],
    default: 'to-read'
  },
  addedAt: {
    type: Date,
    default: Date.now
  },
  startedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  }
}, { _id: true });

const readingListSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a list name'],
    trim: true,
    maxlength: [100, 'List name cannot exceed 100 characters']
  },
  description: {
    type: String,
    default: '',
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  books: [readingListItemSchema],
  isPublic: {
    type: Boolean,
    default: false
  },
  category: {
    type: String,
    default: 'General',
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for better query performance
readingListSchema.index({ user: 1 });
readingListSchema.index({ isPublic: 1 });
readingListSchema.index({ 'books.book': 1 });

// Virtual for book count
readingListSchema.virtual('bookCount').get(function() {
  return this.books.length;
});

// Virtual for completed books count
readingListSchema.virtual('completedCount').get(function() {
  return this.books.filter(item => item.status === 'completed').length;
});

// Method to add a book to the list
readingListSchema.methods.addBook = function(bookId, status = 'to-read') {
  // Check if book already exists in list
  const bookExists = this.books.some(item => item.book.toString() === bookId.toString());
  
  if (bookExists) {
    throw new Error('Book already exists in this list');
  }
  
  this.books.push({
    book: bookId,
    status: status
  });
  
  return this.save();
};

// Method to remove a book from the list
readingListSchema.methods.removeBook = function(bookId) {
  this.books = this.books.filter(item => item.book.toString() !== bookId.toString());
  return this.save();
};

// Method to update book status
readingListSchema.methods.updateBookStatus = function(bookId, newStatus) {
  const bookItem = this.books.find(item => item.book.toString() === bookId.toString());
  
  if (!bookItem) {
    throw new Error('Book not found in this list');
  }
  
  bookItem.status = newStatus;
  
  // Update timestamps based on status
  if (newStatus === 'reading' && !bookItem.startedAt) {
    bookItem.startedAt = new Date();
  } else if (newStatus === 'completed' && !bookItem.completedAt) {
    bookItem.completedAt = new Date();
  }
  
  return this.save();
};

module.exports = mongoose.model('ReadingList', readingListSchema);