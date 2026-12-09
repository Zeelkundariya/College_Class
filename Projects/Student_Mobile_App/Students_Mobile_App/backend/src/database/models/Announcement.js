const mongoose = require("mongoose");

// ==========================================
// CAMPUS ANNOUNCEMENT / BULLETIN SCHEMA
// Broadcast notifications from administration/security
// ==========================================
const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ["emergency", "maintenance", "academic", "security", "general"],
      default: "general",
    },
    priority: {
      type: String,
      enum: ["critical", "high", "normal"],
      default: "normal",
    },
    department: {
      type: String,
      default: "Campus Administration",
    },
    postedBy: {
      type: String,
      default: "Dean of Student Affairs",
    },
    affectedAreas: {
      type: [String],
      default: ["All Campus"],
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Announcement", announcementSchema);
