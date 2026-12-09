const mongoose = require("mongoose");

// ==========================================
// LOST & FOUND SCHEMA
// Tracks lost and found items on campus
// ==========================================
const lostFoundSchema = new mongoose.Schema(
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
    type: {
      type: String,
      enum: ["lost", "found"],
      required: true,
    },
    category: {
      type: String,
      enum: [
        "ID & Cards",
        "Electronics",
        "Keys",
        "Books & Stationery",
        "Accessories",
        "Clothing",
        "Other",
      ],
      default: "Other",
    },
    location: {
      type: String,
      required: true, // Where it was lost or found
    },
    collectionSpot: {
      type: String,
      default: "Main Security Desk", // Where the found item is deposited
    },
    contactPhone: {
      type: String,
      default: "9999999999",
    },
    image: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["available", "searching", "claimed"],
      default: function () {
        return this.type === "found" ? "available" : "searching";
      },
    },
    studentName: {
      type: String,
      default: "Campus Student",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("LostFound", lostFoundSchema);
