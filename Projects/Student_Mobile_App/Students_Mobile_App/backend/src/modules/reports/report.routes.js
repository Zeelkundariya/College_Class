const express = require("express");
const reportController = require("./report.controller");
const authenticate = require("../../middleware/authenticate");

const router = express.Router();

// ==========================================
// REPORTS ROUTES
// All routes require the user to be authenticated
// ==========================================

router.use(authenticate);

// Create a new report
router.post("/", reportController.createReport);

// Get all reports (can be seen by all authenticated users)
router.get("/", reportController.getAllReports);

// Get my reports (only reports created by the current user)
router.get("/me", reportController.getMyReports);

// Get a specific report by ID
router.get("/:id", reportController.getReportById);

// Update a report (e.g., status or priority)
router.patch("/:id", reportController.updateReport);

// Add a comment to report timeline
router.post("/:id/comments", reportController.addComment);

// Delete a report
router.delete("/:id", reportController.deleteReport);

module.exports = router;
