const Notification = require("../../database/models/Notification");

// ========================================
// CREATE NOTIFICATION
// Creates a new notification for a user
// ========================================
const createNotification = async (data) => {
  const notification = await Notification.create({
    title: data.title,
    message: data.message,
    type: data.type || "info",
    user: data.userId,
    actionUrl: data.actionUrl,
  });

  return notification;
};

// ========================================
// GET USER NOTIFICATIONS
// Retrieves all notifications for a specific user
// ========================================
const getUserNotifications = async (userId) => {
  const notifications = await Notification.find({ user: userId })
    .sort({ createdAt: -1 });

  return notifications;
};

// ========================================
// MARK AS READ
// Marks a specific notification as read
// ========================================
const markAsRead = async (notificationId, userId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { $set: { isRead: true } },
    { new: true }
  );

  if (!notification) {
    throw new Error("Notification not found or unauthorized");
  }

  return notification;
};

// ========================================
// MARK ALL AS READ
// Marks all notifications for a user as read
// ========================================
const markAllAsRead = async (userId) => {
  await Notification.updateMany(
    { user: userId, isRead: false },
    { $set: { isRead: true } }
  );

  return true;
};

module.exports = {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
};
