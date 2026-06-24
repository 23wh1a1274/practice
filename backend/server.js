const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Logger Middleware
const logger = (req, res, next) => {
  console.log(
    `${req.method} ${req.url} ${new Date().toISOString()}`
  );
  next();
};

app.use(logger);

// In-memory storage
const urlStore = {};

// Generate short code
const generateCode = () => {
  return Math.random()
    .toString(36)
    .substring(2, 8);
};

// Health check
app.get("/", (req, res) => {
  res.json({
    message: "URL Shortener Running",
  });
});

// Create short URL
app.post("/shorten", (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({
      error: "URL is required",
    });
  }

  const code = generateCode();

  urlStore[code] = {
    originalUrl: url,
    createdAt: new Date().toISOString(),
    clickCount: 0,
  };

  res.json({
    shortCode: code,
    shortUrl: `http://localhost:5000/${code}`,
  });
});

// Redirect
app.get("/:code", (req, res) => {
  const { code } = req.params;

  const data = urlStore[code];

  if (!data) {
    return res.status(404).json({
      error: "URL not found",
    });
  }

  data.clickCount++;

  res.redirect(data.originalUrl);
});

// Analytics
app.get("/stats/:code", (req, res) => {
  const { code } = req.params;

  const data = urlStore[code];

  if (!data) {
    return res.status(404).json({
      error: "URL not found",
    });
  }

  res.json(data);
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});