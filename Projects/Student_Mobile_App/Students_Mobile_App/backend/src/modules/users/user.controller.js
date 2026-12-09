const User = require("../../database/models/User");

// ========================================
// GET PROFILE
// Retrieves the profile of the current user
// ========================================
//.select("-password") ensures the password hash is EXCLUDED
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Get Profile Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// UPDATE PROFILE
// Updates the profile of the current user
// ========================================
const updateProfile = async (req, res) => {
  try {
    // Prevent updating password and role via this route
    const { password, role, ...updateData } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: user,
    });
  } catch (error) {
    console.error("Update Profile Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
