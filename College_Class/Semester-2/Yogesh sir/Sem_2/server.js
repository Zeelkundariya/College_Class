const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/library")
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log(err));

const bookSchema = new mongoose.Schema({
    title: String,
    author: String,
    price: Number,
    available: Boolean
});

const Book = mongoose.model("Book", bookSchema);
app.post("/books", async (req, res) => {
    try {
        const book = await Book.create(req.body);
        res.status(201).json(book);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get("/books/:title", async (req, res) => {
    try {
        const book = await Book.findOne({ title: req.params.title });

        if (!book) {
            return res.status(404).json({
                message: "Book does not exist"
            });
        }

        res.status(200).json(book);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});


app.get("/available-books", async (req, res) => {
    try {
        const books = await Book.find({ available: true });

        res.status(200).json(books);
    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
});
app.listen(5000, () => {
    console.log("Server running on port 5000");
});





