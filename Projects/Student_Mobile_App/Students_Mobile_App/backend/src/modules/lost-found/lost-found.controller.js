const LostFound = require("../../database/models/LostFound");

// ==========================================
// DEFAULT SEED ITEMS
// ==========================================
const DEFAULT_ITEMS = [
  {
    title: "Student Identity Card (Zeel Patel - CS Dept)",
    description: "Official campus student smart card found on the wooden benches outside the student canteen during lunch hour. Card is in intact condition.",
    type: "found",
    category: "ID & Cards",
    location: "Central Canteen Bench Area",
    collectionSpot: "Main Gate Security Booth #1 (Security Officer Desk)",
    contactPhone: "9999999999",
    status: "available",
    studentName: "Campus Security Team",
  },
  {
    title: "Silver Mechanical Keys with Blue Campus Lanyard",
    description: "Set of 3 cabinet/room keys attached to a blue university crest ribbon lanyard. Left behind near desktop terminal #12.",
    type: "found",
    category: "Keys",
    location: "Computer Lab 3, 2nd Floor",
    collectionSpot: "Central Library Reception Counter",
    contactPhone: "9999999998",
    status: "available",
    studentName: "Lab Assistant Sharma",
  },
  {
    title: "Black Boat Airdopes Wireless Earphone Case",
    description: "Matte black charging case with single right earbud inside. Accidentally left during afternoon study session. Reward offered for safe return.",
    type: "lost",
    category: "Electronics",
    location: "Central Library Reading Hall Table 14",
    collectionSpot: "Please return to Library Front Desk or Call Student",
    contactPhone: "9876543210",
    status: "searching",
    studentName: "Aman Verma",
  },
  {
    title: "Casio FX-991EX Scientific Calculator",
    description: "Black and white scientific calculator with white sliding cover. Has a small sticker on the battery cover.",
    type: "found",
    category: "Books & Stationery",
    location: "Lecture Hall Complex Room 102",
    collectionSpot: "Mathematics Dept Office (Room 204)",
    contactPhone: "9999999997",
    status: "available",
    studentName: "Prof. Kulkarni",
  },
];

// ==========================================
// GET ALL LOST & FOUND ITEMS
// ==========================================
exports.getItems = async (req, res) => {
  try {
    const { type, category } = req.query;
    let query = {};
    if (type) query.type = type;
    if (category && category !== "All") query.category = category;

    let items = await LostFound.find(query).sort({ createdAt: -1 });

    // Auto-seed if database is empty
    if (!items || items.length === 0) {
      const count = await LostFound.countDocuments();
      if (count === 0) {
        await LostFound.insertMany(DEFAULT_ITEMS);
        items = await LostFound.find(query).sort({ createdAt: -1 });
      }
    }

    return res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    console.error("Error fetching lost & found items:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error fetching lost & found items",
      error: error.message,
    });
  }
};

// ==========================================
// CREATE LOST / FOUND ITEM
// ==========================================
exports.createItem = async (req, res) => {
  try {
    const {
      title,
      description,
      type,
      category,
      location,
      collectionSpot,
      contactPhone,
      image,
      studentName,
    } = req.body;

    if (!title || !description || !type || !location) {
      return res.status(400).json({
        success: false,
        message: "Title, description, type (lost/found), and location are required",
      });
    }

    const item = await LostFound.create({
      title,
      description,
      type,
      category: category || "Other",
      location,
      collectionSpot:
        type === "found"
          ? collectionSpot || "Main Security Desk"
          : "Please handover to owner or security",
      contactPhone: contactPhone || "9999999999",
      image: image || null,
      status: type === "found" ? "available" : "searching",
      studentName: studentName || "Campus Student",
    });

    return res.status(201).json({
      success: true,
      message: `${type === "found" ? "Found item" : "Lost item"} posted successfully`,
      data: item,
    });
  } catch (error) {
    console.error("Error creating lost & found item:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error creating item",
      error: error.message,
    });
  }
};

// ==========================================
// MARK ITEM AS CLAIMED / RESOLVED
// ==========================================
exports.claimItem = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await LostFound.findById(id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    item.status = "claimed";
    await item.save();

    return res.status(200).json({
      success: true,
      message: "Item successfully marked as claimed & collected! 🎉",
      data: item,
    });
  } catch (error) {
    console.error("Error claiming item:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error claiming item",
      error: error.message,
    });
  }
};
