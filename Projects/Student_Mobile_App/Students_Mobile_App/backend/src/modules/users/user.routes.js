const express = require("express");
const userController = require("./user.controller");
const authenticate = require("../../middleware/authenticate");

const router = express.Router();

// ==========================================
// USER ROUTES
// ==========================================

router.use(authenticate);

// Get current user profile
router.get("/profile", userController.getProfile);

// Update current user profile
router.patch("/profile", userController.updateProfile);

module.exports = router;
