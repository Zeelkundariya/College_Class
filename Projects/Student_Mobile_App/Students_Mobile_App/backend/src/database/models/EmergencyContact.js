const mongoose = require("mongoose");

// ==========================================
// EMERGENCY CONTACT SCHEMA
// Defines structure for emergency contacts
// ==========================================
const emergencyContactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      default: "General",
    },
    isAvailable24_7: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("EmergencyContact", emergencyContactSchema);
