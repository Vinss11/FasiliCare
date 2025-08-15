const { report, user } = require("../models");

class reportController {
  static async getAllItems(req, res) {
    try {
      // Ambil userId dari token yang sudah diverifikasi oleh middleware
      const userId = req.user.id;

      const items = await report.findAll({
        where: {
          userId: userId, // Filter hanya report milik user yang login
        },
        include: [
          {
            model: user,
            as: "user",
            attributes: ["id", "name", "email"], // Include user data tapi exclude password
          },
        ],
        order: [["createdAt", "DESC"]], // urut dari terbaru ke terlama
      });

      console.log(`Retrieved ${items.length} reports for user ${userId}`);
      res.status(200).json(items);
    } catch (err) {
      console.error("Error getting all reports:", err);
      res.status(500).json({
        error: "Failed to retrieve reports",
        message: err.message,
      });
    }
  }

  static async add(req, res) {
    try {
      const { description, location, item, imageUrl, reportDate, status } = req.body;
      const userId = req.user.id; // Ambil userId dari token

      // Validasi input
      if (!description || !location || !item || !imageUrl || !reportDate) {
        return res.status(400).json({
          error: "Missing required fields",
          message: "All fields (description, location, item, imageUrl, reportDate) are required",
        });
      }

      const newReport = await report.create({
        description,
        location,
        item,
        imageUrl,
        reportDate,
        status: status || "Pending", // Default status jika tidak disediakan
        userId: userId, // Tambahkan userId ke report
      });

      // Ambil data lengkap dengan user info untuk response
      const reportWithUser = await report.findByPk(newReport.id, {
        include: [
          {
            model: user,
            as: "user",
            attributes: ["id", "name", "email"],
          },
        ],
      });

      console.log(`Created new report ${newReport.id} for user ${userId}`);
      res.status(201).json(reportWithUser);
    } catch (err) {
      console.error("Error creating report:", err);
      res.status(500).json({
        error: "Failed to create report",
        message: err.message,
      });
    }
  }

  static async delete(req, res) {
    try {
      const id = +req.params.id;
      const userId = req.user.id;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          error: "Invalid ID",
          message: "Please provide a valid report ID",
        });
      }

      // Cek apakah report ada dan milik user yang login
      const reportToDelete = await report.findOne({
        where: {
          id: id,
          userId: userId, // Pastikan report milik user yang login
        },
      });

      if (!reportToDelete) {
        return res.status(404).json({
          error: "Report not found",
          message: "No report found with the given ID or you don't have permission to delete this report",
        });
      }

      const result = await report.destroy({
        where: {
          id: id,
          userId: userId,
        },
      });

      console.log(`Deleted report ${id} by user ${userId}`);
      res.status(200).json({
        message: "Report deleted successfully",
        deletedId: id,
      });
    } catch (err) {
      console.error("Error deleting report:", err);
      res.status(500).json({
        error: "Failed to delete report",
        message: err.message,
      });
    }
  }

  static async update(req, res) {
    try {
      const id = +req.params.id;
      const userId = req.user.id;
      const { description, location, item, imageUrl, reportDate, status } = req.body;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          error: "Invalid ID",
          message: "Please provide a valid report ID",
        });
      }

      // Cek apakah report ada dan milik user yang login
      const reportToUpdate = await report.findOne({
        where: {
          id: id,
          userId: userId,
        },
      });

      if (!reportToUpdate) {
        return res.status(404).json({
          error: "Report not found",
          message: "No report found with the given ID or you don't have permission to update this report",
        });
      }

      const [updatedRows] = await report.update(
        { description, location, item, imageUrl, reportDate, status },
        {
          where: {
            id: id,
            userId: userId,
          },
        }
      );

      // Ambil data yang sudah diupdate untuk dikembalikan
      const updatedReport = await report.findByPk(id, {
        include: [
          {
            model: user,
            as: "user",
            attributes: ["id", "name", "email"],
          },
        ],
      });

      console.log(`Updated report ${id} by user ${userId}`);
      res.status(200).json(updatedReport);
    } catch (err) {
      console.error("Error updating report:", err);
      res.status(500).json({
        error: "Failed to update report",
        message: err.message,
      });
    }
  }

  // Method tambahan untuk admin melihat semua report (opsional)
  static async getAllItemsForAdmin(req, res) {
    try {
      // Cek apakah user adalah admin
      if (req.user.role !== "admin") {
        return res.status(403).json({
          error: "Access denied",
          message: "Only admin can access all reports",
        });
      }

      const items = await report.findAll({
        include: [
          {
            model: user,
            as: "user",
            attributes: ["id", "name", "email"],
          },
        ],
        order: [["createdAt", "DESC"]],
      });

      console.log(`Admin retrieved all ${items.length} reports`);
      res.status(200).json(items);
    } catch (err) {
      console.error("Error getting all reports for admin:", err);
      res.status(500).json({
        error: "Failed to retrieve reports",
        message: err.message,
      });
    }
  }
}

module.exports = reportController;
