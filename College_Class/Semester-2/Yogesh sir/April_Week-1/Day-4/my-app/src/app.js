const express = require("express");
const UserRouter = require("./routes/user.routes");
const { applyTimestamps } = require("./models/user.model");
const ProductRouter = require("./routes/product.routes");

const app = express();

// middleware
app.use(express.json());

// User Routes
app.use("/api/users", UserRouter);



app.use("/api/products", ProductRouter)











module.exports = app;