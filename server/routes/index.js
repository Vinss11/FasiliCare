const express = require("express");
const route = express.Router();

const authRoutes = require("./authRoutes");
const reportRoutes = require("./reportItem");

// Root endpoint
route.get("/", (req, res) => {
  res.json({
    message: "Welcome to the Fasilicare API",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth/*",
      reports: "/reports/*",
    },
  });
});

// Mount auth routes under /api/auth
route.use("/api/auth", authRoutes); // /api/auth/login, /api/auth/register, etc.

// Mount report routes
route.use("/reports", reportRoutes); // /reports, /reports/:id

module.exports = route;
