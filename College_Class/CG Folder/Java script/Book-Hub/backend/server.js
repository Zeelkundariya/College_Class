const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const bookRoutes = require("./routes/books");
const readingListRoutes = require("./routes/readingLists");
const discussionRoutes = require("./routes/discussion");
const meetingRoutes = require("./routes/meetings");

const app = express();
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://book-hub-sable.vercel.app"
  ],
  credentials: false
}));

app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected successfully"))
  .catch(err => console.error(err));

app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/reading-lists", readingListRoutes);
app.use("/api/discussions", discussionRoutes);
app.use("/api/meetings", meetingRoutes);

app.get("/api", (req, res) => {
  res.json({ message: "Book Library API is running" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
