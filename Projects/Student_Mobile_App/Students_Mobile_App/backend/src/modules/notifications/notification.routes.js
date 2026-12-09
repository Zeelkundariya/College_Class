const express = require("express");
const notificationController = require("./notification.controller");
const authenticate = require("../../middleware/authenticate");

const router = express.Router();

// ==========================================
// NOTIFICATIONS ROUTES
// ==========================================

router.use(authenticate);

// Get current user's notifications
router.get("/me", notificationController.getMyNotifications);

// Mark a specific notification as read
router.patch("/:id/read", notificationController.markAsRead);

// Mark all user's notifications as read
router.patch("/read-all", notificationController.markAllAsRead);

// Create a notification (Usually restricted to admin or internal, left open for demo)
router.post("/", notificationController.createNotification);

module.exports = router;
