const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../middlewares/authMiddleware"); // Import middleware

// Public routes (tidak perlu autentikasi)
router.get("/register", authController.getRegisterPage);
router.post("/register", authController.register);
router.get("/login", authController.getLoginPage);
router.post("/login", authController.login);

// Endpoint untuk verifikasi token (PENTING untuk frontend!)
router.get("/verify", authMiddleware, (req, res) => {
  res.json({
    success: true,
    message: "Token valid",
    user: req.user,
  });
});

// Protected routes (perlu autentikasi)
router.get("/profile", authMiddleware, authController.getProfile);
router.put("/update-name", authMiddleware, authController.updateName);
router.put("/update-password", authMiddleware, authController.updatePassword);
router.post("/logout", authMiddleware, authController.logout);

module.exports = router;
