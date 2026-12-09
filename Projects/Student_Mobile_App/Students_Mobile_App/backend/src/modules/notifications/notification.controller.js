const notificationService = require("./notification.service");
const { createNotificationSchema } = require("./notification.validation");

// ========================================
// GET MY NOTIFICATIONS CONTROLLER
// Handles fetching current user's notifications
// ========================================
const getMyNotifications = async (req, res) => {
  try {
    const notifications = await notificationService.getUserNotifications(req.user.userId);

    res.status(200).json({
      success: true,
      data: notifications,
    });
  } catch (error) {
    console.error("Get My Notifications Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// CREATE NOTIFICATION CONTROLLER (Admin / Internal)
// Handles creating a notification
// ========================================
const createNotification = async (req, res) => {
  try {
    const validatedData = createNotificationSchema.parse(req.body);
    const notification = await notificationService.createNotification(validatedData);

    res.status(201).json({
      success: true,
      data: notification,
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    console.error("Create Notification Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// MARK AS READ CONTROLLER
// Handles marking a single notification as read
// ========================================
const markAsRead = async (req, res) => {
  try {
    const notification = await notificationService.markAsRead(req.params.id, req.user.userId);

    res.status(200).json({
      success: true,
      data: notification,
    });
  } catch (error) {
    if (error.message.includes("not found")) {
      return res.status(404).json({ success: false, message: error.message });
    }
    console.error("Mark As Read Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// MARK ALL AS READ CONTROLLER
// Handles marking all user's notifications as read
// ========================================
const markAllAsRead = async (req, res) => {
  try {
    await notificationService.markAllAsRead(req.user.userId);

    res.status(200).json({
      success: true,
      message: "All notifications marked as read",
    });
  } catch (error) {
    console.error("Mark All As Read Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = {
  getMyNotifications,
  createNotification,
  markAsRead,
  markAllAsRead,
};
