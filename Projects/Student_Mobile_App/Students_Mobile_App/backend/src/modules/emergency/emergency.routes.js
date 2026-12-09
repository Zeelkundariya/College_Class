const express = require("express");
const emergencyController = require("./emergency.controller");
const authenticate = require("../../middleware/authenticate");

const router = express.Router();

// ==========================================
// EMERGENCY ROUTES
// ==========================================

router.use(authenticate);

// Get all emergency contacts (all users)
router.get("/", emergencyController.getContacts);

// Create contact (admin only)
router.post("/", emergencyController.createContact);

// Send SOS Panic alert
router.post("/sos", emergencyController.sendSosAlert);

// Delete contact (admin only)
router.delete("/:id", emergencyController.deleteContact);

module.exports = router;
