const Announcement = require("../../database/models/Announcement");

// ==========================================
// DEFAULT SEED BULLETINS
// ==========================================
const DEFAULT_BULLETINS = [
  {
    title: "🚨 Heavy Rain Advisory: Evening Classes Shifted Online",
    message: "Due to continuous inclement weather and waterlogging near the campus west perimeter, all classes and laboratory sessions scheduled after 4:00 PM today will be conducted virtually. Campus security patrols are deployed along all main roads.",
    category: "emergency",
    priority: "critical",
    department: "Campus Safety & Disaster Management",
    postedBy: "Director of Student Safety",
    affectedAreas: ["All Academic Buildings", "West Perimeter Road"],
    isPinned: true,
  },
  {
    title: "⚡ Scheduled Power Maintenance in Hostel Blocks B & C",
    message: "The Facilities Department will carry out routine transformer maintenance and generator switchover testing today between 2:00 PM and 4:30 PM. Essential Wi-Fi and hallway lights will run on inverter backup.",
    category: "maintenance",
    priority: "high",
    department: "Electrical & Facilities Dept",
    postedBy: "Chief Facilities Engineer",
    affectedAreas: ["Hostel Block B", "Hostel Block C"],
    isPinned: false,
  },
  {
    title: "📚 Central Library Open 24/7 for Mid-Term Exams",
    message: "To support students preparing for upcoming mid-term exams, the Central Library reading halls and digital study pods will remain open 24 hours daily through Friday. Night shuttle buses and guarded walking escorts will run every 30 minutes.",
    category: "academic",
    priority: "normal",
    department: "Central Library Committee",
    postedBy: "Head Librarian",
    affectedAreas: ["Central Library", "Digital Resource Center"],
    isPinned: false,
  },
  {
    title: "🛡️ Free Campus Health Checkup & First-Aid Camp",
    message: "The Campus Health Center is organizing a free annual physical checkup, blood pressure screening, and basic medical first-aid awareness session tomorrow from 9:30 AM to 3:00 PM at the Health Center Ground Floor.",
    category: "security",
    priority: "normal",
    department: "Campus Health Center",
    postedBy: "Chief Medical Officer",
    affectedAreas: ["Health Center Ward", "Student Center"],
    isPinned: false,
  },
];

// ==========================================
// GET ALL ANNOUNCEMENTS
// ==========================================
exports.getAnnouncements = async (req, res) => {
  try {
    let announcements = await Announcement.find().sort({
      isPinned: -1,
      createdAt: -1,
    });

    // Auto-seed if database has none
    if (!announcements || announcements.length === 0) {
      await Announcement.insertMany(DEFAULT_BULLETINS);
      announcements = await Announcement.find().sort({
        isPinned: -1,
        createdAt: -1,
      });
    }

    return res.status(200).json({
      success: true,
      count: announcements.length,
      data: announcements,
    });
  } catch (error) {
    console.error("Error fetching announcements:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error fetching announcements",
      error: error.message,
    });
  }
};

// ==========================================
// CREATE ANNOUNCEMENT
// ==========================================
exports.createAnnouncement = async (req, res) => {
  try {
    const {
      title,
      message,
      category,
      priority,
      department,
      postedBy,
      affectedAreas,
      isPinned,
    } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required",
      });
    }

    const announcement = await Announcement.create({
      title,
      message,
      category: category || "general",
      priority: priority || "normal",
      department: department || "Campus Administration",
      postedBy: postedBy || "Dean of Student Affairs",
      affectedAreas: affectedAreas || ["All Campus"],
      isPinned: Boolean(isPinned),
    });

    return res.status(201).json({
      success: true,
      message: "Announcement broadcasted successfully",
      data: announcement,
    });
  } catch (error) {
    console.error("Error creating announcement:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error creating announcement",
      error: error.message,
    });
  }
};
