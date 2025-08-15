import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import "../style/AdminReportPage.css"; // CSS khusus agar tidak bentrok
import { useNavigate } from "react-router-dom";

const AdminReports = () => {
  const URL = "http://localhost:3000";
  const [items, setItems] = useState([]);
  const navigate = useNavigate();

  const getItems = async () => {
    try {
      const response = await axios.get(`${URL}/reports`);
      setItems(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const updateStatus = async (id, newStatus) => {
    const updateData = {
      status: newStatus,
      // ✅ Tambahan: Tambahkan timestamp jika status adalah rejected
      ...(newStatus === "Rejected" && { rejectedAt: new Date().toISOString() }),
    };

    try {
      await axios.put(`${URL}/reports/${id}`, updateData);

      // ✅ Tambahan: Pesan khusus untuk rejected status
      const message = newStatus === "Rejected" ? "Status updated successfully. Rejected reports will be automatically deleted in 24 hours." : "Status updated successfully";

      Swal.fire("Success", message, "success");
      getItems();
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to update status", "error");
    }
  };

  // ✅ Tambahan: Function untuk manual cleanup rejected reports
  const cleanupRejectedReports = async () => {
    try {
      const result = await Swal.fire({
        title: "Cleanup Rejected Reports?",
        text: "This will delete all rejected reports that are older than 24 hours. This action cannot be undone!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, cleanup!",
      });

      if (result.isConfirmed) {
        const now = new Date();
        const reportsToDelete = items.filter((report) => {
          if (report.status !== "Rejected") return false;

          const rejectedDate = report.rejectedAt ? new Date(report.rejectedAt) : new Date(report.reportDate);
          const hoursDiff = (now - rejectedDate) / (1000 * 60 * 60);

          return hoursDiff >= 24;
        });

        // Delete expired rejected reports
        for (const report of reportsToDelete) {
          await axios.delete(`${URL}/reports/${report.id}`);
        }

        Swal.fire("Cleaned up!", `${reportsToDelete.length} rejected reports have been deleted.`, "success");

        getItems(); // Refresh data
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to cleanup rejected reports", "error");
    }
  };

  useEffect(() => {
    getItems();
  }, []);

  return (
    <div className="adminreport-dashboard">
      <div className="adminreport-container">
        <div className="adminreport-sidebar">
          <h2>
            Fasili<span className="highlight">Care</span>
          </h2>
          <ul>
            <li onClick={() => navigate("/admin")} style={{ cursor: "pointer" }}>
              Dashboard
            </li>
            <li className="active">Reports</li>
            <li onClick={() => navigate("/admin/chart")} style={{ cursor: "pointer" }}>
              Chart
            </li>
            <li>Users</li>
            <li>Settings</li>
          </ul>
        </div>

        <div className="adminreport-main">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h1>All Reports</h1>
            {/* ✅ Tambahan: Button untuk manual cleanup */}
            <button
              onClick={cleanupRejectedReports}
              style={{
                padding: "8px 16px",
                backgroundColor: "#dc3545",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "14px",
              }}
            >
              Cleanup Rejected Reports
            </button>
          </div>

          <div className="adminreport-table-section">
            <table className="adminreport-table">
              <thead>
                <tr>
                  <th>Nama Item</th>
                  <th>Lokasi</th>
                  <th>Tanggal Pelaporan</th>
                  <th>URL Gambar</th>
                  <th>Deskripsi</th>
                  <th>Status</th>
                  {/* ✅ Tambahan: Column untuk menampilkan rejected date */}
                  <th>Rejected At</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.item}</td>
                    <td>{item.location}</td>
                    <td>{item.reportDate}</td>
                    <td>{item.imageUrl}</td>
                    <td>{item.description}</td>
                    <td>
                      <select className={`status-select ${item.status.toLowerCase().replace(" ", "-")}`} value={item.status} onChange={(e) => updateStatus(item.id, e.target.value)}>
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Rejected">Rejected</option> {/* ✅ Tambahan */}
                      </select>
                    </td>
                    {/* ✅ Tambahan: Display rejected timestamp */}
                    <td>{item.status === "Rejected" && item.rejectedAt ? <span style={{ fontSize: "12px", color: "#666" }}>{new Date(item.rejectedAt).toLocaleString()}</span> : "-"}</td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan="7">Tidak ada data</td> {/* ✅ Update colspan */}
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
