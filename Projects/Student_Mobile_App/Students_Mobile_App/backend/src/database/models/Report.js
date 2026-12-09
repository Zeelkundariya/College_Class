const mongoose = require("mongoose");

// ==========================================
// REPORT SCHEMA
// Defines the structure of a report document in MongoDB
// ==========================================
const reportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: ["Electrical", "Water", "Maintenance", "Cleanliness", "Safety", "Noise", "Other", "Infrastructure", "Security"],
      default: "Other",
    },
    location: {
      type: String,
      required: true,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["pending", "in-progress", "resolved"],
      default: "pending",
    },
    image: {
      type: String,
      default: null, // URL or base64
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true, // Link to the user who created it
    },
    comments: [
      {
        senderName: {
          type: String,
          required: true,
        },
        senderRole: {
          type: String,
          default: "Student",
        },
        message: {
          type: String,
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

module.exports = mongoose.model("Report", reportSchema);
