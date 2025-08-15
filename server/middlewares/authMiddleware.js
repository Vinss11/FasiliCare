// ===== [server/middlewares/authMiddleware.js] =====
const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Unauthorized",
      error: "No token provided or invalid token format",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.error("Token verification failed:", err.message);

    // Provide more specific error messages
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Token expired",
        error: "Please login again",
      });
    } else if (err.name === "JsonWebTokenError") {
      return res.status(403).json({
        message: "Invalid token",
        error: "Token malformed or invalid",
      });
    } else {
      return res.status(403).json({
        message: "Token verification failed",
        error: err.message,
      });
    }
  }
};

module.exports = authMiddleware;
