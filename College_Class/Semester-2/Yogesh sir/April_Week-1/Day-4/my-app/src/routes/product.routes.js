//  const express = require("express");
// const ProductRouter = express.Router();


// // Create New Product
// ProductRouter.post("/create", CreateProduct);



// module.exports = ProductRouter;


const express = require("express");
const ProductRouter = express.Router();

const { CreateProduct } = require("../controllers/product.controller");

// Create product
ProductRouter.post("/create", CreateProduct);

module.exports = ProductRouter;