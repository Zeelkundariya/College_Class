const { z } = require("zod");

// ==========================================
// NOTIFICATION VALIDATION
// Ensures notification inputs are correct
// ==========================================

const createNotificationSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters"),
  message: z.string().trim().min(5, "Message must be at least 5 characters"),
  type: z.enum(["info", "alert", "success", "warning"]).optional(),
  userId: z.string().min(1, "User ID is required"),
  actionUrl: z.string().optional().nullable(),
});

module.exports = {
  createNotificationSchema,
};
