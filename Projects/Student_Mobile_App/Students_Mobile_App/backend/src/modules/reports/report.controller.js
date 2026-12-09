const reportService = require("./report.service");
const { createReportSchema, updateReportSchema } = require("./report.validation");

// ========================================
// CREATE REPORT CONTROLLER
// Handles creating a new report
// ========================================
const createReport = async (req, res) => {
  try {
    // Validate request body
    const validatedData = createReportSchema.parse(req.body);
    
    // Call service to create report
    const report = await reportService.createReport(req.user.userId, validatedData);

    res.status(201).json({
      success: true,
      message: "Report created successfully",
      data: report,
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    console.error("Create Report Error:", error);
    res.status(500).json({ success: false, message: error.message || "Internal server error" });
  }
};

// ========================================
// GET ALL REPORTS CONTROLLER
// Handles fetching all reports
// ========================================
const getAllReports = async (req, res) => {
  try {
    const reports = await reportService.getAllReports();

    res.status(200).json({
      success: true,
      data: reports,
    });
  } catch (error) {
    console.error("Get All Reports Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// GET MY REPORTS CONTROLLER
// Handles fetching current user's reports
// ========================================
const getMyReports = async (req, res) => {
  try {
    const reports = await reportService.getUserReports(req.user.userId);

    res.status(200).json({
      success: true,
      data: reports,
    });
  } catch (error) {
    console.error("Get My Reports Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// GET REPORT BY ID CONTROLLER
// Handles fetching a single report by ID
// ========================================
const getReportById = async (req, res) => {
  try {
    const report = await reportService.getReportById(req.params.id);

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    if (error.message === "Report not found") {
      return res.status(404).json({ success: false, message: error.message });
    }
    console.error("Get Report By ID Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// UPDATE REPORT CONTROLLER
// Handles updating a report
// ========================================
const updateReport = async (req, res) => {
  try {
    const validatedData = updateReportSchema.parse(req.body);
    const report = await reportService.updateReport(req.params.id, validatedData);

    res.status(200).json({
      success: true,
      message: "Report updated successfully",
      data: report,
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    if (error.message === "Report not found") {
      return res.status(404).json({ success: false, message: error.message });
    }
    console.error("Update Report Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// DELETE REPORT CONTROLLER
// Handles deleting a report
// ========================================
const deleteReport = async (req, res) => {
  try {
    await reportService.deleteReport(req.params.id, req.user.userId, req.user.role);

    res.status(200).json({
      success: true,
      message: "Report deleted successfully",
    });
  } catch (error) {
    if (error.message === "Report not found") {
      return res.status(404).json({ success: false, message: error.message });
    }
    if (error.message.includes("authorized")) {
      return res.status(403).json({ success: false, message: error.message });
    }
    console.error("Delete Report Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// ADD COMMENT CONTROLLER
// Handles appending a comment to a report
// ========================================
const addComment = async (req, res) => {
  try {
    const { message, senderName, senderRole } = req.body;

    if (!message || message.trim() === "") {
      return res.status(400).json({ success: false, message: "Comment message is required" });
    }

    const name = senderName || req.user.name || "Student";
    const role = senderRole || req.user.role || "student";

    const report = await reportService.addComment(req.params.id, name, role, message.trim());

    res.status(200).json({
      success: true,
      message: "Comment added successfully",
      data: report,
    });
  } catch (error) {
    if (error.message === "Report not found") {
      return res.status(404).json({ success: false, message: error.message });
    }
    console.error("Add Comment Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = {
  createReport,
  getAllReports,
  getMyReports,
  getReportById,
  updateReport,
  deleteReport,
  addComment,
};
