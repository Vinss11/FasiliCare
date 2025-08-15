require("dotenv").config();

const express = require("express");
const app = express();
const PORT = 3000;

const cors = require("cors");

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ROUTER
const routes = require("./routes"); // Pastikan file `routes/index.js` ada
app.use("/", routes); // Semua route seperti /register, /login, /reports dll

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
