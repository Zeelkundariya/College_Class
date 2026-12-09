const Report = require("../../database/models/Report");

// ========================================
// CREATE REPORT
// Saves a new report to the database
// ========================================
const createReport = async (userId, data) => {
  const report = await Report.create({
    ...data,
    user: userId,
  });

  return report;
};

// ========================================
// GET ALL REPORTS
// Retrieves all reports, latest first
// ========================================
const getAllReports = async () => {
  const reports = await Report.find()
    .sort({ createdAt: -1 })
    .populate("user", "name email profileImage");
  
  return reports;
};

// ========================================
// GET USER REPORTS
// Retrieves reports created by a specific user
// ========================================
const getUserReports = async (userId) => {
  const reports = await Report.find({ user: userId })
    .sort({ createdAt: -1 });

  return reports;
};

// ========================================
// GET REPORT BY ID
// Retrieves a single report by its ID
// ========================================
const getReportById = async (reportId) => {
  const report = await Report.findById(reportId)
    .populate("user", "name email profileImage");

  if (!report) {
    throw new Error("Report not found");
  }

  return report;
};

// ========================================
// UPDATE REPORT
// Updates report status or priority
// ========================================
const updateReport = async (reportId, data) => {
  const report = await Report.findByIdAndUpdate(
    reportId,
    { $set: data },
    { new: true, runValidators: true }
  ).populate("user", "name email profileImage");

  if (!report) {
    throw new Error("Report not found");
  }

  return report;
};

// ========================================
// DELETE REPORT
// Deletes a report from the database (only if user owns it or admin)
// ========================================
const deleteReport = async (reportId, userId, userRole) => {
  const report = await Report.findById(reportId);

  if (!report) {
    throw new Error("Report not found");
  }

  // Ensure only the creator or an admin can delete
  if (report.user.toString() !== userId && userRole !== "admin") {
    throw new Error("You are not authorized to delete this report");
  }

  await report.deleteOne();

  return true;
};

// ========================================
// ADD COMMENT TO REPORT
// Appends a new activity comment to the report timeline
// ========================================
const addComment = async (reportId, senderName, senderRole, message) => {
  const report = await Report.findById(reportId);

  if (!report) {
    throw new Error("Report not found");
  }

  const newComment = {
    senderName: senderName || "Campus Student",
    senderRole: senderRole || "Student",
    message,
    createdAt: new Date(),
  };

  report.comments.push(newComment);
  await report.save();

  return report;
};

module.exports = {
  createReport,
  getAllReports,
  getUserReports,
  getReportById,
  updateReport,
  deleteReport,
  addComment,
};
