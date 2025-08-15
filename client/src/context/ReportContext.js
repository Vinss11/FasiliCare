import React, { createContext, useState, useContext, useCallback, useEffect } from "react";
import axios from "axios";
import { AuthContext } from "./AuthContext";

export const ReportContext = createContext();

export const ReportProvider = ({ children }) => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { auth } = useContext(AuthContext);

  // FIXED: Fetch semua laporan dengan better error handling
  const fetchReports = useCallback(async () => {
    if (!auth.isAuthenticated) {
      console.log("User not authenticated, skipping fetch");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log("Fetching reports from API...");
      const response = await axios.get("http://localhost:3000/reports");
      console.log("API Response:", response.data);

      // FIXED: Pastikan response.data adalah array
      if (Array.isArray(response.data)) {
        setReports(response.data);
      } else {
        console.error("API did not return an array:", response.data);
        setReports([]);
        setError("Format data tidak valid dari server");
      }
    } catch (err) {
      console.error("Error fetching reports:", err);
      setError(`Gagal memuat data laporan: ${err.message}`);
      setReports([]); // Reset ke array kosong saat error
    } finally {
      setLoading(false);
    }
  }, [auth.isAuthenticated]);

  // Auto-delete rejected reports (cleanup function)
  const cleanupRejectedReports = useCallback(async () => {
    try {
      // Ambil reports yang rejected dan sudah lebih dari 24 jam
      const now = new Date();
      const reportsToDelete = reports.filter((report) => {
        if (report.status !== "Rejected") return false;

        // Asumsikan ada timestamp ketika status diubah ke rejected
        // Jika tidak ada, gunakan reportDate sebagai fallback
        const rejectedDate = report.rejectedAt ? new Date(report.rejectedAt) : new Date(report.reportDate);
        const hoursDiff = (now - rejectedDate) / (1000 * 60 * 60); // Convert to hours

        return hoursDiff >= 24; // 24 jam
      });

      // Delete reports yang sudah expired
      for (const report of reportsToDelete) {
        await axios.delete(`http://localhost:3000/reports/${report.id}`);
      }

      // Update state jika ada yang dihapus
      if (reportsToDelete.length > 0) {
        setReports((prev) => prev.filter((report) => !reportsToDelete.some((deletedReport) => deletedReport.id === report.id)));
        console.log(`Auto-deleted ${reportsToDelete.length} rejected reports`);
      }
    } catch (err) {
      console.error("Error cleaning up rejected reports:", err);
    }
  }, [reports]);

  // Setup auto-cleanup interval
  useEffect(() => {
    if (reports.length === 0) return;

    // Jalankan cleanup setiap 1 jam
    const cleanupInterval = setInterval(() => {
      cleanupRejectedReports();
    }, 60 * 60 * 1000); // 1 hour

    return () => clearInterval(cleanupInterval);
  }, [cleanupRejectedReports, reports.length]);

  // FIXED: Tambah laporan baru dengan immediate state update
  const addReport = async (reportData) => {
    try {
      console.log("Adding report:", reportData);

      const response = await axios.post("http://localhost:3000/reports", reportData);
      console.log("Add report API response:", response.data);

      // FIXED: Update state langsung dengan data yang baru ditambahkan
      const newReport = response.data;
      setReports((prev) => {
        console.log("Previous reports:", prev);
        const updated = [newReport, ...prev];
        console.log("Updated reports:", updated);
        return updated;
      });

      return { success: true, data: newReport };
    } catch (err) {
      console.error("Error adding report:", err);
      console.error("Error details:", err.response?.data);
      return {
        success: false,
        message: err.response?.data?.message || `Gagal menambah laporan: ${err.message}`,
      };
    }
  };

  // Update status laporan
  const updateReportStatus = async (reportId, newStatus) => {
    try {
      const updateData = {
        status: newStatus,
        // Tambahkan timestamp jika status adalah rejected
        ...(newStatus === "Rejected" && { rejectedAt: new Date().toISOString() }),
      };

      const response = await axios.put(`http://localhost:3000/reports/${reportId}`, updateData);

      // Update state langsung
      setReports((prev) => prev.map((report) => (report.id === reportId ? { ...report, status: newStatus, ...(newStatus === "Rejected" && { rejectedAt: new Date().toISOString() }) } : report)));

      return { success: true, data: response.data };
    } catch (err) {
      console.error("Error updating report status:", err);
      return {
        success: false,
        message: err.response?.data?.message || "Gagal mengupdate status laporan",
      };
    }
  };

  // Update laporan tertentu
  const updateReport = useCallback((updatedReport) => {
    setReports((prev) => prev.map((report) => (report.id === updatedReport.id ? updatedReport : report)));
  }, []);

  // FIXED: Hapus laporan dengan immediate state update
  const deleteReport = async (reportId) => {
    try {
      console.log("Deleting report:", reportId);

      await axios.delete(`http://localhost:3000/reports/${reportId}`);

      // Update state langsung
      setReports((prev) => {
        const filtered = prev.filter((report) => report.id !== reportId);
        console.log("Reports after delete:", filtered);
        return filtered;
      });

      return { success: true };
    } catch (err) {
      console.error("Error deleting report:", err);
      return {
        success: false,
        message: err.response?.data?.message || "Gagal menghapus laporan",
      };
    }
  };

  // Get statistics untuk admin dashboard
  const getReportStatistics = useCallback(() => {
    const pending = reports.filter((r) => r.status === "Pending").length;
    const inProgress = reports.filter((r) => r.status === "In Progress").length;
    const resolved = reports.filter((r) => r.status === "Resolved").length;
    const rejected = reports.filter((r) => r.status === "Rejected").length;
    const total = reports.length;

    return {
      total,
      pending,
      inProgress,
      resolved,
      rejected,
    };
  }, [reports]);

  // Get chart data
  const getChartData = useCallback(() => {
    const stats = getReportStatistics();

    // Group laporan berdasarkan tanggal
    const dateMap = {};
    reports.forEach((item) => {
      const date = item.reportDate.split("T")[0]; // ambil tanggal saja
      if (!dateMap[date]) {
        dateMap[date] = 0;
      }
      dateMap[date]++;
    });

    const dateLabels = Object.keys(dateMap).sort(); // urutkan tanggal
    const reportsPerDay = dateLabels.map((date) => dateMap[date]);

    return {
      ...stats,
      dateLabels,
      reportsPerDay,
    };
  }, [reports, getReportStatistics]);

  // Refresh data reports
  const refreshReports = useCallback(async () => {
    await fetchReports();
  }, [fetchReports]);

  // Manual cleanup function untuk admin
  const manualCleanupRejected = async () => {
    await cleanupRejectedReports();
    return { success: true, message: "Cleanup rejected reports completed" };
  };

  // FIXED: Debug state changes
  useEffect(() => {
    console.log("=== REPORT CONTEXT STATE CHANGE ===");
    console.log("Reports count:", reports.length);
    console.log("Loading:", loading);
    console.log("Error:", error);
    console.log("Reports:", reports);
    console.log("===================================");
  }, [reports, loading, error]);

  return (
    <ReportContext.Provider
      value={{
        reports,
        loading,
        error,
        fetchReports,
        addReport,
        updateReportStatus,
        updateReport,
        deleteReport,
        refreshReports,
        getReportStatistics,
        getChartData,
        manualCleanupRejected,
        setReports,
      }}
    >
      {children}
    </ReportContext.Provider>
  );
};
