const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());

const PORT = 3000;
const SECRET_KEY = "mynameyogesh12345678j990";

// DB Connection
mongoose.connect("mongodb://127.0.0.1:27017/Lab2AuthClass2")
.then(() => console.log("MongoDB Connected Successfully"))
.catch((err) => console.log("Database connection error", err));

// Schema
const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true, // ✅ FIX
  },
  password: {
    type: String,
    required: true,
  },
});

const User = mongoose.model("User", UserSchema);


// ================= REGISTER =================
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // ✅ validation
    if (!name || !email || !password) {
      return res.status(400).json({ msg: "All fields are required" });
    }

    // ✅ check existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ msg: "User already exists" });
    }

    const hashpassword = await bcrypt.hash(password, 8);

    const newUser = new User({
      name,
      email,
      password: hashpassword,
    });

    await newUser.save();

    res.status(201).json({ msg: "User Registration Done" });

  } catch (error) {
    res.status(500).json({ msg: "Server Error", error });
  }
});


// ================= LOGIN =================
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    // ✅ validation
    if (!email || !password) {
      return res.status(400).json({ msg: "All fields required" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ msg: "Please Register First!" });
    }

    const ismatch = await bcrypt.compare(password, user.password);

    if (!ismatch) {
      return res.status(401).json({ msg: "Wrong Password" });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        userName: user.name,
      },
      SECRET_KEY,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      msg: "Login Done",
      token: token,
    });

  } catch (error) {
    res.status(500).json({ msg: "Server Error", error });
  }
});


// ================= SERVER =================
app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});