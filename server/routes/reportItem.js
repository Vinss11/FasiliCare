const reportRoutes = require("express").Router();
const reportController = require("../controllers/reportController");
const authMiddleware = require("../middlewares/authMiddleware"); // Import auth middleware

// Semua route report memerlukan autentikasi
reportRoutes.get("/", authMiddleware, reportController.getAllItems); // Get user's reports only
reportRoutes.post("/", authMiddleware, reportController.add); // Create a new report
reportRoutes.delete("/:id", authMiddleware, reportController.delete); // Delete user's report
reportRoutes.put("/:id", authMiddleware, reportController.update); // Update user's report

// Route khusus admin untuk melihat semua report (opsional)
reportRoutes.get("/admin/all", authMiddleware, reportController.getAllItemsForAdmin);

module.exports = reportRoutes;
