const User = require("../../database/models/User");
const Report = require("../../database/models/Report");

// ========================================
// GET ADMIN DASHBOARD STATS
// Retrieves platform statistics
// ========================================
const getDashboardStats = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }

    const totalUsers = await User.countDocuments();
    const totalReports = await Report.countDocuments();
    const pendingReports = await Report.countDocuments({ status: "pending" });
    const resolvedReports = await Report.countDocuments({ status: "resolved" });

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalReports,
        pendingReports,
        resolvedReports,
      },
    });
  } catch (error) {
    console.error("Admin Stats Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// GET ALL USERS (Admin)
// ========================================
const getAllUsers = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }

    const users = await User.find().select("-password").sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("Admin Get Users Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
};
