const mongoose = require('mongoose');

const meetingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a meeting title'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a meeting description'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    default: null
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  scheduledDate: {
    type: Date,
    required: [true, 'Please provide a scheduled date'],
    validate: {
      validator: function(value) {
        // Meeting date should not be in the past (allow some buffer for immediate meetings)
        return value >= new Date(Date.now() - 60000); // 1 minute buffer
      },
      message: 'Scheduled date cannot be in the past'
    }
  },
  duration: {
    type: Number, // Duration in minutes
    default: 60,
    min: [15, 'Meeting duration must be at least 15 minutes'],
    max: [480, 'Meeting duration cannot exceed 8 hours']
  },
  location: {
    type: String,
    default: 'Online',
    trim: true,
    maxlength: [200, 'Location cannot exceed 200 characters']
  },
  meetingLink: {
    type: String,
    default: '',
    trim: true
  },
  attendees: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  maxAttendees: {
    type: Number,
    default: 50,
    min: [2, 'Meeting must allow at least 2 attendees'],
    max: [500, 'Meeting cannot exceed 500 attendees']
  },
  status: {
    type: String,
    enum: ['scheduled', 'ongoing', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  agenda: {
    type: String,
    maxlength: [1000, 'Agenda cannot exceed 1000 characters']
  },
  notes: {
    type: String,
    maxlength: [2000, 'Notes cannot exceed 2000 characters']
  },
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringPattern: {
    type: String,
    enum: ['none', 'daily', 'weekly', 'monthly'],
    default: 'none'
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
meetingSchema.index({ organizer: 1 });
meetingSchema.index({ scheduledDate: 1 });
meetingSchema.index({ status: 1 });
meetingSchema.index({ attendees: 1 });
meetingSchema.index({ book: 1 });

// Virtual for attendee count
meetingSchema.virtual('attendeeCount').get(function() {
  return this.attendees.length;
});

// Virtual for available spots
meetingSchema.virtual('availableSpots').get(function() {
  return this.maxAttendees - this.attendees.length;
});

// Virtual for is full
meetingSchema.virtual('isFull').get(function() {
  return this.attendees.length >= this.maxAttendees;
});

// Virtual for is past
meetingSchema.virtual('isPast').get(function() {
  return this.scheduledDate < new Date();
});

// Method to add attendee
meetingSchema.methods.addAttendee = function(userId) {
  // Check if already attending
  if (this.attendees.includes(userId)) {
    throw new Error('User is already attending this meeting');
  }
  
  // Check if meeting is full
  if (this.attendees.length >= this.maxAttendees) {
    throw new Error('Meeting is full');
  }
  
  // Check if meeting is in the past
  if (this.scheduledDate < new Date()) {
    throw new Error('Cannot join a past meeting');
  }
  
  this.attendees.push(userId);
  return this.save();
};

// Method to remove attendee
meetingSchema.methods.removeAttendee = function(userId) {
  // Cannot remove organizer
  if (this.organizer.toString() === userId.toString()) {
    throw new Error('Organizer cannot leave the meeting');
  }
  
  this.attendees = this.attendees.filter(id => id.toString() !== userId.toString());
  return this.save();
};

// Method to update status based on time
meetingSchema.methods.updateStatus = function() {
  const now = new Date();
  const meetingEnd = new Date(this.scheduledDate.getTime() + (this.duration * 60000));
  
  if (now < this.scheduledDate) {
    this.status = 'scheduled';
  } else if (now >= this.scheduledDate && now < meetingEnd) {
    this.status = 'ongoing';
  } else if (now >= meetingEnd && this.status !== 'cancelled') {
    this.status = 'completed';
  }
  
  return this.save();
};

// Pre-save middleware to ensure organizer is in attendees
meetingSchema.pre('save', function(next) {
  if (this.isNew && !this.attendees.includes(this.organizer)) {
    this.attendees.push(this.organizer);
  }
  next();
});

// Ensure virtuals are included when converting to JSON
meetingSchema.set('toJSON', { virtuals: true });
meetingSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Meeting', meetingSchema);