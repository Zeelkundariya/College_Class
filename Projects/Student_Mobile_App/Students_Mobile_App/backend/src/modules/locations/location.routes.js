const express = require("express");
const locationController = require("./location.controller");
const authenticate = require("../../middleware/authenticate");

const router = express.Router();

// ==========================================
// LOCATION ROUTES
// ==========================================

router.use(authenticate);

// Get nearby issues based on location
router.get("/nearby-issues", locationController.getNearbyIssues);

module.exports = router;
