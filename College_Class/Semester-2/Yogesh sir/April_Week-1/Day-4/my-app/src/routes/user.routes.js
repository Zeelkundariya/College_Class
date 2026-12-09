// const express = require("express");
// const UserRouter = express.Router();

// const { createUser, getAllUsers, getUserById } = require("../controllers/user.controller");
// // Create user
// UserRouter.post("/create", createUser);

// // Get all users
// UserRouter.get("/get-user", getAllUsers);
// UserRouter.get("/get-user/:id", getUserById);

// UserRouter.get("/get-user/:id",getUserById)

// module.exports = UserRouter;
const express = require("express");
const UserRouter = express.Router();

const controller = require("../controllers/user.controller");

console.log(controller); // 👈 DEBUG

// Create user
UserRouter.post("/create", controller.createUser);

// Get all users
UserRouter.get("/get-user", controller.getAllUsers);

// Get user by ID
UserRouter.get("/get-user/:id", controller.getUserById);

module.exports = UserRouter;