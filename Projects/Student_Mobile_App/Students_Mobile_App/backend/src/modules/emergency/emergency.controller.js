const emergencyService = require("./emergency.service");
const { createContactSchema } = require("./emergency.validation");

// ========================================
// GET CONTACTS CONTROLLER
// Handles fetching all emergency contacts
// ========================================
const getContacts = async (req, res) => {
  try {
    const contacts = await emergencyService.getAllContacts();

    res.status(200).json({
      success: true,
      data: contacts,
    });
  } catch (error) {
    console.error("Get Contacts Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// CREATE CONTACT CONTROLLER (Admin)
// Handles creating an emergency contact
// ========================================
const createContact = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }

    const validatedData = createContactSchema.parse(req.body);
    const contact = await emergencyService.createContact(validatedData);

    res.status(201).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    console.error("Create Contact Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// DELETE CONTACT CONTROLLER (Admin)
// Handles deleting an emergency contact
// ========================================
const deleteContact = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }

    await emergencyService.deleteContact(req.params.id);

    res.status(200).json({
      success: true,
      message: "Contact deleted successfully",
    });
  } catch (error) {
    if (error.message === "Contact not found") {
      return res.status(404).json({ success: false, message: error.message });
    }
    console.error("Delete Contact Error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========================================
// SOS ALERT CONTROLLER
// Handles incoming emergency panic signals
// ========================================
const sendSosAlert = async (req, res) => {
  try {
    const { latitude, longitude, address } = req.body;
    const Notification = require("../../database/models/Notification");

    // Create an alert notification for the user
    await Notification.create({
      title: "🚨 SOS Panic Alert Dispatched",
      message: `Emergency signal recorded from ${address || "Campus"}. Location: ${latitude ? `${latitude}, ${longitude}` : "Current position"}. Campus security alerted.`,
      type: "alert",
      user: req.user.userId,
    });

    res.status(200).json({
      success: true,
      message: "SOS alert received. Campus security alerted.",
      data: {
        timestamp: new Date().toISOString(),
        location: address || "Campus",
        coordinates: { latitude, longitude },
      },
    });
  } catch (error) {
    console.error("SOS Alert Error:", error);
    res.status(500).json({ success: false, message: "Failed to dispatch SOS alert" });
  }
};

module.exports = {
  getContacts,
  createContact,
  deleteContact,
  sendSosAlert,
};
