// src/pages/AdminChartPage.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import AdminChart from "../components/AdminChart";
import { useNavigate } from "react-router-dom";

const AdminChartPage = () => {
  const [chartData, setChartData] = useState(null);
  const navigate = useNavigate();
  const URL = "http://localhost:3000";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${URL}/reports`);
        const data = response.data;

        const pending = data.filter((item) => item.status === "Pending").length;
        const inProgress = data.filter((item) => item.status === "In Progress").length;
        const resolved = data.filter((item) => item.status === "Resolved").length;
        const rejected = data.filter((item) => item.status === "Rejected").length; // ✅ Tambahan

        const dateMap = {};
        data.forEach((item) => {
          const date = item.reportDate.split("T")[0];
          if (!dateMap[date]) dateMap[date] = 0;
          dateMap[date]++;
        });

        const dateLabels = Object.keys(dateMap).sort();
        const reportsPerDay = dateLabels.map((date) => dateMap[date]);

        // ✅ Tambahan: Group reports by status and date untuk detailed chart
        const statusByDateMap = {};
        data.forEach((item) => {
          const date = item.reportDate.split("T")[0];
          if (!statusByDateMap[date]) {
            statusByDateMap[date] = {
              Pending: 0,
              "In Progress": 0,
              Resolved: 0,
              Rejected: 0,
            };
          }
          statusByDateMap[date][item.status]++;
        });

        const detailedChartData = dateLabels.map((date) => ({
          date,
          pending: statusByDateMap[date].Pending,
          inProgress: statusByDateMap[date]["In Progress"],
          resolved: statusByDateMap[date].Resolved,
          rejected: statusByDateMap[date].Rejected,
        }));

        setChartData({
          pendingCount: pending,
          inProgressCount: inProgress,
          resolvedCount: resolved,
          rejectedCount: rejected, // ✅ Tambahan
          dateLabels,
          reportsPerDay,
          detailedChartData, // ✅ Tambahan untuk chart yang lebih detail
        });
      } catch (error) {
        console.error("Gagal mengambil data chart:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="admin-dashboard">
      <div className="admin-container">
        <div className="admin-sidebar">
          <h2>
            Fasili<span className="highlight">Care</span>
          </h2>
          <ul>
            <li onClick={() => navigate("/admin")}>Dashboard</li>
            <li onClick={() => navigate("/admin/reports")}>Reports</li>
            <li className="active">Chart</li>
            <li>Users</li>
            <li>Settings</li>
          </ul>
        </div>

        <div className="admin-main">
          <div className="admin-header">
            <h1>Dashboard</h1>
          </div>

          {/* ✅ Tambahan: Summary cards di chart page */}
          {chartData && (
            <div className="admin-cards" style={{ marginBottom: "20px" }}>
              <div className="admin-card">
                <h2>{chartData.pendingCount + chartData.inProgressCount + chartData.resolvedCount + chartData.rejectedCount}</h2>
                <p>Total Reports</p>
              </div>
              <div className="admin-card">
                <h2>{chartData.pendingCount}</h2>
                <p>Pending</p>
              </div>
              <div className="admin-card">
                <h2>{chartData.inProgressCount}</h2>
                <p>In Progress</p>
              </div>
              <div className="admin-card">
                <h2>{chartData.resolvedCount}</h2>
                <p>Resolved</p>
              </div>
              <div className="admin-card">
                <h2>{chartData.rejectedCount}</h2>
                <p>Rejected</p>
              </div>
            </div>
          )}

          <AdminChart chartData={chartData} />
        </div>
      </div>
    </div>
  );
};

export default AdminChartPage;
