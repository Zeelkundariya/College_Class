const { z } = require("zod");

// ==========================================
// REPORT VALIDATION SCHEMAS
// Ensures the incoming report data is valid before processing
// ==========================================

const createReportSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must contain at least 3 characters")
    .max(100, "Title cannot exceed 100 characters"),

  description: z
    .string()
    .trim()
    .min(10, "Description must contain at least 10 characters"),

  category: z.enum(
    ["Electrical", "Water", "Maintenance", "Cleanliness", "Safety", "Noise", "Other", "Infrastructure", "Security"],
    { errorMap: () => ({ message: "Invalid category selected" }) }
  ).optional().default("Other"),

  location: z
    .string()
    .trim()
    .min(2, "Location is required"),

  priority: z.preprocess(
    (val) => (typeof val === "string" ? val.toLowerCase() : val),
    z.enum(["low", "medium", "high"]).optional().default("medium")
  ),

  image: z.string().nullable().optional(),
});

const updateReportSchema = z.object({
  status: z.enum(["pending", "in-progress", "resolved"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
});

module.exports = {
  createReportSchema,
  updateReportSchema,
};
