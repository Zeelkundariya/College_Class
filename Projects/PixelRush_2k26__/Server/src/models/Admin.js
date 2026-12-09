import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema({
  adminId: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: true,
    select: false
  },
  role: {
    type: String,
    enum: ['SUPER_ADMIN', 'OPERATIONS'],
    default: 'SUPER_ADMIN'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export const Admin = mongoose.model('Admin', adminSchema);
