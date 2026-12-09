const { z } = require("zod");

// ==========================================
// EMERGENCY VALIDATION
// ==========================================

const createContactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  role: z.string().trim().min(2, "Role is required"),
  phone: z.string().trim().min(5, "Valid phone number is required"),
  department: z.string().optional(),
  isAvailable24_7: z.boolean().optional(),
});

module.exports = {
  createContactSchema,
};
