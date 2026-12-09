const express = require("express");
const axios = require("axios");
const Redis = require("ioredis");

const app = express();

const redis = new Redis({
  host: "127.0.0.1",
  port: 6379,
});

const PORT = 3000;
const API_URL = "https://jsonplaceholder.typicode.com/posts";

// Cache Middleware
const cacheMiddleware = async (req, res, next) => {
  const { id } = req.params;
  const cacheKey = `post:${id}`;

  try {
    const cachedData = await redis.get(cacheKey);

    if (cachedData) {
      console.log("✅ Serving from Redis Cache");
      return res.status(200).json(JSON.parse(cachedData));
    }
  } catch (error) {
    console.error("Redis Error:", error.message);
  }

  next();
};

// Route
app.get("/posts/:id", cacheMiddleware, async (req, res) => {
  const { id } = req.params;
  const cacheKey = `post:${id}`;

  try {
    const response = await axios.get(`${API_URL}/${id}`);

    const data = response.data.body;

    // Cache for 1 hour
    await redis.set(cacheKey,JSON.stringify(data),"EX",60);

    console.log("🌐 Serving from API");

    res.status(200).json(data);
  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch data",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});