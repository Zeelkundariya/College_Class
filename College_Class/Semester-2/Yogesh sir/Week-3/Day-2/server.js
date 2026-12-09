const express = require('express');
const mongoose = require('mongoose');
const app = express();

app.use(express.json());

mongoose.connect('mongodb://localhost:27017/backend_week2-03')
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('Could not connect to MongoDB', err));

// const userSchema = new mongoose.Schema({
//     name: {
//         type: String,
//         required: true,
//         minlength: [3, "Name Must be atleast 2 character long"]
//     },
//     email: {
//         type: String,
//         required: [true, "Email Must be there"],
//         lowercase: true,
//         unique: true
//     },
//     password: {
//         type: String,
//         required: [true, "Password Must be there"],
//         minlength: [6, "Password Must be 6 character."],
//     },

//     role: {
//         type: String,
//         enum: ["Student", "Mentor", "Admin"],
//         default: "Student"
//     },

//     age: {
//         type: Number,
//         min: 18
//     },

//     course: {
//         type: String,
//         enum: ["MERN", "Java", "Python", "Data Science"],
//         default: "Student"
//     },

//     isActive: {
//         type: Boolean,
//         default: true
//     }

// })
// const User = mongoose.model("User", userSchema)

const ProdSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true
    },
    brand: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },

}, { versionkey: false })

const product = mongoose.model("products", ProdSchema)

app.get("/", (req, res) => {
    res.send("server is working");
})

app.post("/product", async (req, res) => {
    // const title= req.body.title;
    // const price= req.body.price;
    // const category= req.body.category;
    // const brand= req.body.brand;

    // const newData = {
    //     title:title,
    //     price:price,
    //     category:category,
    //     brand:brand
    // }

    const { price, title, category, brand } = req.body
    const newData = { price, title, category, brand }
    if (!title || !price || !category || !brand) res.status(404).json({ 'message': "field values are missing..." });

    try {
        const newProd = new product(newData);
        await newProd.save();
        res.status(201).json(newProd);
    }
    catch {
        (err) => {
            res.status(500).send(err)
        }
    }
})

app.get("/product", async (req, res) => {

    try {
        const { category, brand } = req.query;
        // const brand = req.query.brand;
        // const prods = await product.find({$or:[ {category: cate},{brand:brand}]})

        if (!category && brand) {
            const prods = await product.find({ brand: brand })
            res.status(200).json(prods);
        }
        else if (!brand && category) {
            const prods = await product.find({ category: category })
            res.status(200).json(prods);
        }
        else if (brand && category) {
            const prods = await product.find({ category: category, brand: brand })
            res.status(200).json(prods);
        }
        else res.status(404).json({ message: "product not found" });
        // res.status(200).json(prods);
    }
    catch (err) {
        res.status(500).send(err);
    }
})
app.get("/brandProduct", async (req, res) => {

    try {
        // const cate = req.query.category;
        const brand = req.query.brand;
        const prods = await product.find({ brand: brand })
        if (!prods) res.status(404).json({ message: "product not found" });
        res.status(200).json(prods);
    }
    catch (err) {
        res.status(500).send(err);
    }
})


app.listen(3000, () => {
    console.log("test server started on port 3000");
})