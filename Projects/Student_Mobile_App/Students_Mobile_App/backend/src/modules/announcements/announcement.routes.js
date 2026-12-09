const express = require("express");
const router = express.Router();
const announcementController = require("./announcement.controller");

// ==========================================
// ROUTES
// ==========================================

// GET /api/announcements - Public access for all students to read broadcasts
router.get("/", announcementController.getAnnouncements);

// POST /api/announcements - Create / broadcast new bulletin
router.post("/", announcementController.createAnnouncement);

module.exports = router;
