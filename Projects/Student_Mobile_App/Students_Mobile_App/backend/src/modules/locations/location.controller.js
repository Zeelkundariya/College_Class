const Report = require("../../database/models/Report");

// ========================================
// GET NEARBY ISSUES
// Returns issues grouped by location
// ========================================
const getNearbyIssues = async (req, res) => {
  try {
    // In a real application, this would use MongoDB GeoSpatial queries
    // Currently relying on string locations
    
    // Fetch reports that have location data
    const reports = await Report.find({ location: { $exists: true, $ne: "" } })
      .select("title category location priority status")
      .limit(20);

    res.status(200).json({
      success: true,
      data: reports,
    });
  } catch (error) {
    console.error("Get Nearby Issues Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = {
  getNearbyIssues,
};
