const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

// ========================================
// ROUTES
// ========================================

const authRoutes = require("../modules/auth/auth.routes");
const reportRoutes = require("../modules/reports/report.routes");
const notificationRoutes = require("../modules/notifications/notification.routes");
const emergencyRoutes = require("../modules/emergency/emergency.routes");
const adminRoutes = require("../modules/admin/admin.routes");
const locationRoutes = require("../modules/locations/location.routes");
const userRoutes = require("../modules/users/user.routes");
const announcementRoutes = require("../modules/announcements/announcement.routes");
const lostFoundRoutes = require("../modules/lost-found/lost-found.routes");

const app = express();

// ========================================
// SECURITY
// ========================================

app.use(helmet());

// ========================================
// CORS
// ========================================

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ========================================
// BODY PARSER
// ========================================

app.use(
  express.json({
    limit: "10mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);

// ========================================
// ROOT ROUTE
// ========================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Student Mobile App Backend is running 🚀",
    version: "1.0.0",
  });
});

// ========================================
// HEALTH CHECK
// ========================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is healthy",
    timestamp: new Date().toISOString(),
  });
});

// ========================================
// API ROUTES
// ========================================

app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);

// ========================================
// FUTURE API ROUTES
// ========================================

// Notifications
app.use("/api/notifications", notificationRoutes);

// Emergency
app.use("/api/emergency", emergencyRoutes);

// Announcements & Broadcasts
app.use("/api/announcements", announcementRoutes);

// Lost & Found Hub
app.use("/api/lost-found", lostFoundRoutes);

// Locations
app.use("/api/locations", locationRoutes);

// Users
app.use("/api/users", userRoutes);

// Admin
app.use("/api/admin", adminRoutes);

// ========================================
// 404 HANDLER
// ========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// ========================================
// EXPORT APP
// ========================================

module.exports = app;