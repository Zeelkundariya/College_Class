const express = require("express");
const router = express.Router();
const lostFoundController = require("./lost-found.controller");

// ==========================================
// ROUTES
// ==========================================

// GET /api/lost-found - List all items (with ?type=lost/found and ?category=...)
router.get("/", lostFoundController.getItems);

// POST /api/lost-found - Report a new lost or found item
router.post("/", lostFoundController.createItem);

// PATCH /api/lost-found/:id/claim - Mark an item as claimed / collected
router.patch("/:id/claim", lostFoundController.claimItem);

module.exports = router;
