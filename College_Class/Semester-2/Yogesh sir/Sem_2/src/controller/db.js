const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());




app.post("/books", async (req, res) => {
  try {
    const book = new Book.create(req.body);
    await note.save();
   
    res.status(201).json({
      message: " created ",
      data: note,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error",
      data: err,
      success: true,
    });
  }
});


app.get("/book", aync (req,res) => {})  





app.listen(5000, () => {
  console.log("Server running on port 5000");
});