import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import AdminChart from "../components/AdminChart";

const AdminPage = () => {
  const URL = "http://localhost:3000";
  const [items, setItems] = useState([]);
  const [totalReports, setTotalReports] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [progressCount, setProgressCount] = useState(0);
  const [resolvedCount, setResolvedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const navigate = useNavigate();
  const [chartData, setChartData] = useState(null);

  // Get auth context
  const { auth, logout } = useContext(AuthContext);

  // Perbaikan: Tidak perlu check auth di sini karena sudah di ProtectedRoute
  // useEffect untuk redirect sudah di handle oleh ProtectedRoute di App.js

  const getItems = async (showLoading = true) => {
    if (showLoading) setLoading(true);

    try {
      const response = await axios.get(`${URL}/reports`, {
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
      });

      const data = response.data;
      setItems(data);
      setTotalReports(data.length);
      setLastUpdated(new Date());

      const pending = data.filter((item) => item.status === "Pending").length;
      const inProgress = data.filter((item) => item.status === "In Progress").length;
      const resolved = data.filter((item) => item.status === "Resolved").length;
      const rejected = data.filter((item) => item.status === "Rejected").length;

      setPendingCount(pending);
      setProgressCount(inProgress);
      setResolvedCount(resolved);
      setRejectedCount(rejected);

      // Group laporan berdasarkan tanggal
      const dateMap = {};
      data.forEach((item) => {
        const date = item.reportDate.split("T")[0];
        if (!dateMap[date]) {
          dateMap[date] = 0;
        }
        dateMap[date]++;
      });
      const dateLabels = Object.keys(dateMap).sort();
      const reportsPerDay = dateLabels.map((date) => dateMap[date]);

      setChartData({
        pendingCount: pending,
        inProgressCount: inProgress,
        resolvedCount: resolved,
        rejectedCount: rejected,
        dateLabels,
        reportsPerDay,
      });

      console.log("Data updated:", { total: data.length, timestamp: new Date() });
    } catch (err) {
      console.error("Error fetching data:", err);

      // Handle unauthorized - tapi tidak auto logout karena bisa network error
      if (err.response?.status === 401) {
        console.log("Unauthorized - might be token expired");
        // Biarkan user tetap di halaman, mereka bisa manual refresh atau logout
      }
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    if (auth.isAuthenticated && auth.user?.role === "admin") {
      getItems();
    }
  }, [auth.isAuthenticated, auth.user?.role]);

  // Real-time polling every 10 seconds
  useEffect(() => {
    if (!auth.isAuthenticated || auth.user?.role !== "admin") return;

    const intervalId = setInterval(() => {
      getItems(false); // Don't show loading for background updates
    }, 10000); // 10 seconds

    return () => clearInterval(intervalId);
  }, [auth.isAuthenticated, auth.user?.role]);

  const updateStatus = async (id, newStatus) => {
    const updateData = {
      status: newStatus,
      ...(newStatus === "Rejected" && { rejectedAt: new Date().toISOString() }),
    };

    try {
      await axios.put(`${URL}/reports/${id}`, updateData, {
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
      });

      const message = newStatus === "Rejected" ? "Status berhasil diperbarui. Laporan yang ditolak akan otomatis dihapus dalam 24 jam." : "Status berhasil diperbarui";

      Swal.fire({
        title: message,
        icon: "success",
        confirmButtonColor: "#4a63f2",
        timer: 2000,
      });

      // Refresh data immediately
      getItems(false);
    } catch (err) {
      console.error("Error updating status:", err);
      Swal.fire({
        title: "Gagal memperbarui status",
        text: err.response?.data?.message || "Terjadi kesalahan",
        icon: "error",
      });
    }
  };

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Konfirmasi Logout",
      text: "Apakah Anda yakin ingin keluar dari admin panel?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Ya, Keluar",
      cancelButtonText: "Batal",
    });

    if (result.isConfirmed) {
      logout();
      navigate("/admin-login", { replace: true });
    }
  };

  const handleRefresh = () => {
    getItems(true);
    Swal.fire({
      title: "Data Diperbarui",
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
    });
  };

  // Show loading if auth is still loading
  if (auth.loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <div>Loading...</div>
      </div>
    );
  }

  // Tidak perlu check auth lagi karena sudah di ProtectedRoute

  return (
    <div className="admin-dashboard">
      <div className="admin-container">
        <div className="admin-sidebar">
          <h2>
            Fasili<span className="highlight">Care</span>
          </h2>
          <ul>
            <li className="active">Dashboard</li>
            <li onClick={() => navigate("/admin/reports")}>Reports</li>
            <li onClick={() => navigate("/admin/chart")}>Chart</li>
            <li onClick={() => navigate("/admin/account")}>Users</li>
            <li>Settings</li>
          </ul>

          {/* Logout button */}
          <div
            style={{
              position: "absolute",
              bottom: "20px",
              left: "20px",
              right: "20px",
            }}
          >
            <button
              onClick={handleLogout}
              style={{
                width: "100%",
                padding: "10px",
                backgroundColor: "#dc3545",
                color: "white",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
                fontWeight: "500",
              }}
            >
              Logout
            </button>
          </div>
        </div>

        <div className="admin-main">
          <div className="admin-header">
            <h1>Dashboard</h1>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <input type="text" placeholder="Search..." />
              <button
                onClick={handleRefresh}
                disabled={loading}
                style={{
                  padding: "8px 12px",
                  backgroundColor: "#4a63f2",
                  color: "white",
                  border: "none",
                  borderRadius: "5px",
                  cursor: loading ? "not-allowed" : "pointer",
                }}
              >
                {loading ? "Loading..." : "Refresh"}
              </button>
            </div>
          </div>

          {/* Status info */}
          <div
            style={{
              fontSize: "12px",
              color: "#666",
              marginBottom: "10px",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span>Auto-refresh setiap 10 detik</span>
            <span>{lastUpdated && `Terakhir diperbarui: ${lastUpdated.toLocaleTimeString()}`}</span>
          </div>

          <div className="admin-cards">
            <div className="admin-card">
              <h2>{totalReports}</h2>
              <p>Total Reports</p>
            </div>
            <div className="admin-card">
              <h2>{pendingCount}</h2>
              <p>Pending</p>
            </div>
            <div className="admin-card">
              <h2>{progressCount}</h2>
              <p>In Progress</p>
            </div>
            <div className="admin-card">
              <h2>{resolvedCount}</h2>
              <p>Resolved</p>
            </div>
            <div className="admin-card">
              <h2>{rejectedCount}</h2>
              <p>Rejected</p>
            </div>
          </div>

          <div className="admin-table-section">
            <h2>Recent Reports</h2>
            {loading && <div style={{ textAlign: "center", padding: "10px" }}>Loading...</div>}

            <table className="report-history-table">
              <thead>
                <tr>
                  <th>Nama Item</th>
                  <th>Lokasi</th>
                  <th>Tanggal Pelaporan</th>
                  <th>URL Gambar</th>
                  <th>Deskripsi</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {items.length !== 0 ? (
                  items.slice(0, 5).map((item) => (
                    <tr key={item.id}>
                      <td>{item.item}</td>
                      <td>{item.location}</td>
                      <td>{new Date(item.reportDate).toLocaleDateString("id-ID")}</td>
                      <td>
                        <a href={item.imageUrl} target="_blank" rel="noopener noreferrer">
                          View Image
                        </a>
                      </td>
                      <td style={{ maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis" }}>{item.description}</td>
                      <td>
                        <select value={item.status} onChange={(e) => updateStatus(item.id, e.target.value)} className={`status-select ${item.status.toLowerCase().replace(" ", "-")}`}>
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", padding: "20px" }}>
                      {loading ? "Loading reports..." : "No reports available"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="more-button">
              <button className="more" onClick={() => navigate("/admin/reports")}>
                Click to see More Reports
              </button>
            </div>
          </div>

          <AdminChart chartData={chartData} />
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
