const mongoose = require("mongoose");

// ==========================================
// NOTIFICATION SCHEMA
// Defines structure for user notifications
// ==========================================
const notificationSchema = new mongoose.Schema(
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
    type: {
      type: String,
      enum: ["info", "alert", "success", "warning"],
      default: "info",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true, // The user receiving the notification
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    actionUrl: {
      type: String, // Optional URL to navigate when clicked
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Notification", notificationSchema);
