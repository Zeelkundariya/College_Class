import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema(
  {
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Please provide a subject ID'],
    },
    title: {
      type: String,
      required: [true, 'Please add a video title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    youtubeVideoId: {
      type: String,
      required: [true, 'Please add a YouTube Video ID'],
    },
    thumbnail: {
      type: String,
      default: 'default-video-thumbnail.png',
    },
    duration: {
      type: Number, // duration in seconds
      default: 0,
    },
    order: {
      type: Number,
      required: [true, 'Please specify the video order in the subject'],
    },
    isActive: {
      type: Boolean,
      default: true,
    }
  },
  {
    timestamps: true,
  }
);

// Optimize querying videos by subject
videoSchema.index({ subjectId: 1, order: 1 });

export default mongoose.model('Video', videoSchema);
