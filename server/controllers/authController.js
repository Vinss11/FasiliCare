// controllers/authController.js
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { user } = require("../models");

// GET /api/auth/profile - Ambil data user
exports.getProfile = async (req, res) => {
  try {
    // User sudah tersedia dari middleware
    const userProfile = await user.findByPk(req.user.id, {
      attributes: { exclude: ["password"] }, // Exclude password dari response
    });

    if (!userProfile) {
      return res.status(404).json({
        message: "User not found",
        error: "User profile not found in database",
      });
    }

    res.json({
      message: "Profile retrieved successfully",
      user: {
        id: userProfile.id,
        name: userProfile.name,
        email: userProfile.email,
        createdAt: userProfile.createdAt,
        updatedAt: userProfile.updatedAt,
      },
    });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).json({
      message: "Server error",
      error: "Failed to fetch user profile",
    });
  }
};

// PUT /api/auth/update-name - Update nama user
exports.updateName = async (req, res) => {
  try {
    const { name } = req.body;

    // Validasi input
    if (!name || name.trim().length === 0) {
      return res.status(400).json({
        message: "Name is required",
        error: "Name cannot be empty",
      });
    }

    if (name.trim().length < 2) {
      return res.status(400).json({
        message: "Name must be at least 2 characters long",
        error: "Name too short",
      });
    }

    if (name.trim().length > 50) {
      return res.status(400).json({
        message: "Name must be less than 50 characters long",
        error: "Name too long",
      });
    }

    // Cek apakah user exists
    const existingUser = await user.findByPk(req.user.id);
    if (!existingUser) {
      return res.status(404).json({
        message: "User not found",
        error: "User does not exist",
      });
    }

    // Update user
    const [updatedRowsCount] = await user.update(
      {
        name: name.trim(),
      },
      {
        where: { id: req.user.id },
      }
    );

    if (updatedRowsCount === 0) {
      return res.status(404).json({
        message: "User not found",
        error: "Failed to update user name",
      });
    }

    // Ambil data user yang sudah diupdate
    const updatedUser = await user.findByPk(req.user.id, {
      attributes: { exclude: ["password"] },
    });

    res.json({
      message: "Name updated successfully",
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
      },
    });
  } catch (error) {
    console.error("Error updating name:", error);
    res.status(500).json({
      message: "Server error",
      error: "Failed to update name",
    });
  }
};

// PUT /api/auth/update-password - Update password user
exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Validasi input
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Current password and new password are required",
        error: "Both current and new passwords must be provided",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters long",
        error: "Password too short",
      });
    }

    if (newPassword.length > 128) {
      return res.status(400).json({
        message: "New password must be less than 128 characters long",
        error: "Password too long",
      });
    }

    // Cek apakah password baru sama dengan password lama
    if (currentPassword === newPassword) {
      return res.status(400).json({
        message: "New password must be different from current password",
        error: "Password unchanged",
      });
    }

    // Cari user dengan password untuk verifikasi
    const userRecord = await user.findByPk(req.user.id);

    if (!userRecord) {
      return res.status(404).json({
        message: "User not found",
        error: "User does not exist",
      });
    }

    // Verifikasi password lama
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, userRecord.password);

    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        message: "Current password is incorrect",
        error: "Invalid current password",
      });
    }

    // Hash password baru
    const saltRounds = 12; // Increased from 10 for better security
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    const [updatedRowsCount] = await user.update(
      {
        password: hashedNewPassword,
      },
      {
        where: { id: req.user.id },
      }
    );

    if (updatedRowsCount === 0) {
      return res.status(500).json({
        message: "Failed to update password",
        error: "Database update failed",
      });
    }

    res.json({
      message: "Password updated successfully",
      success: true,
    });
  } catch (error) {
    console.error("Error updating password:", error);
    res.status(500).json({
      message: "Server error",
      error: "Failed to update password",
    });
  }
};

// POST /api/auth/login - Login user (Updated untuk handle admin dan user terpisah)
exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    console.log("Login attempt:", { email, role });

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
        error: "Missing credentials",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format",
        error: "Please provide a valid email address",
      });
    }

    let userRecord = null;
    let userRole = "user"; // default role

    // Jika role adalah admin, cek di tabel Admins
    if (role === "admin") {
      try {
        // Import model Admin
        const { Admin } = require("../models");

        userRecord = await Admin.findOne({
          where: { email: email.toLowerCase() },
        });
        userRole = "admin";

        console.log("Checking admin table for:", email);
        console.log("Admin found:", userRecord ? "YES" : "NO");

        if (userRecord) {
          console.log("Admin data:", {
            id: userRecord.id,
            email: userRecord.email,
            username: userRecord.username,
          });
        }
      } catch (importError) {
        console.error("Error importing Admin model:", importError);
        return res.status(500).json({
          success: false,
          message: "Server configuration error",
          error: "Admin model not found",
        });
      }
    } else {
      // Jika bukan admin, cek di tabel users
      userRecord = await user.findOne({
        where: { email: email.toLowerCase() },
      });
      userRole = "user";

      console.log("Checking user table for:", email);
      console.log("User found:", userRecord ? "YES" : "NO");
    }

    if (!userRecord) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
        error: "Authentication failed",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, userRecord.password);

    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
        error: "Authentication failed",
      });
    }

    // Pastikan field name ada, gunakan username untuk admin, name untuk user
    const userName = userRole === "admin" ? userRecord.username || userRecord.email.split("@")[0] : userRecord.name || userRecord.username || userRecord.email.split("@")[0];

    const tokenPayload = {
      id: userRecord.id,
      email: userRecord.email,
      name: userName,
      role: userRole,
    };

    console.log("Creating token with payload:", tokenPayload);

    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET || "your-secret-key", { expiresIn: "24h" });

    const responseData = {
      success: true,
      message: "Login successful",
      token,
      user: {
        id: userRecord.id,
        name: userName,
        email: userRecord.email,
        role: userRole,
      },
    };

    console.log("Login response:", responseData);

    res.json(responseData);
  } catch (error) {
    console.error("Error during login:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: "Login failed",
    });
  }
};

// POST /api/auth/register - Register user
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validasi input
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required",
        error: "Missing required fields",
      });
    }

    // Validasi nama
    if (name.trim().length < 2) {
      return res.status(400).json({
        message: "Name must be at least 2 characters long",
        error: "Name too short",
      });
    }

    if (name.trim().length > 50) {
      return res.status(400).json({
        message: "Name must be less than 50 characters long",
        error: "Name too long",
      });
    }

    // Validasi email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        message: "Invalid email format",
        error: "Please provide a valid email address",
      });
    }

    // Validasi password
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
        error: "Password too short",
      });
    }

    if (password.length > 128) {
      return res.status(400).json({
        message: "Password must be less than 128 characters long",
        error: "Password too long",
      });
    }

    // Cek apakah email sudah terdaftar
    const existingUser = await user.findOne({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered",
        error: "User already exists",
      });
    }

    // Hash password
    const saltRounds = 12; // Increased from 10 for better security
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Buat user baru
    const newUser = await user.create({
      name: name.trim(),
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    // Generate JWT token
    const token = jwt.sign(
      {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: "user",
      },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "24h" }
    );

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: "user",
      },
    });
  } catch (error) {
    console.error("Error during registration:", error);
    res.status(500).json({
      message: "Server error",
      error: "Registration failed",
    });
  }
};

// POST /api/auth/logout - Logout user
exports.logout = async (req, res) => {
  try {
    // Karena JWT stateless, logout hanya perlu menghapus token di client
    // Jika menggunakan token blacklist, tambahkan logic di sini
    res.json({
      message: "Logout successful",
      success: true,
    });
  } catch (error) {
    console.error("Error during logout:", error);
    res.status(500).json({
      message: "Server error",
      error: "Logout failed",
    });
  }
};

// GET routes untuk API info (temporary fix)
exports.getLoginPage = (req, res) => {
  res.json({
    message: "Login endpoint",
    note: "Use POST method to /api/auth/login with email, password, and role",
    example: {
      method: "POST",
      url: "/api/auth/login",
      body: {
        email: "admin@example.com",
        password: "password",
        role: "admin",
      },
    },
  });
};

exports.getRegisterPage = (req, res) => {
  res.json({
    message: "Register endpoint",
    note: "Use POST method to /api/auth/register with name, email, and password",
    example: {
      method: "POST",
      url: "/api/auth/register",
      body: {
        name: "John Doe",
        email: "john@example.com",
        password: "password123",
      },
    },
  });
};
