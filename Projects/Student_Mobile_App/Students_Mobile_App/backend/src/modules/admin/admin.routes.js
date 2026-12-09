const express = require("express");
const adminController = require("./admin.controller");
const authenticate = require("../../middleware/authenticate");

const router = express.Router();

// ==========================================
// ADMIN ROUTES
// ==========================================

router.use(authenticate);

// Get dashboard statistics
router.get("/stats", adminController.getDashboardStats);

// Get all users
router.get("/users", adminController.getAllUsers);

module.exports = router;
