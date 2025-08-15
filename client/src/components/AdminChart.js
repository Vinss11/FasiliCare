// src/components/AdminChart.js
import React from "react";
import { Bar, Line, Doughnut } from "react-chartjs-2";
import "../style/AdminChart.css"; // CSS khusus agar tidak bentrok
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, PointElement, LineElement, ArcElement } from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, PointElement, LineElement, ArcElement);

const AdminChart = ({ chartData }) => {
  if (!chartData) {
    return <p>Loading chart data...</p>;
  }

  // ✅ Updated: Include Rejected status in bar chart
  const statusBarData = {
    labels: ["Pending", "In Progress", "Resolved", "Rejected"],
    datasets: [
      {
        label: "Jumlah Laporan",
        data: [
          chartData.pendingCount,
          chartData.inProgressCount,
          chartData.resolvedCount,
          chartData.rejectedCount, // ✅ Added rejected count
        ],
        backgroundColor: ["#e74c3c", "#f1c40f", "#2ecc71", "#95a5a6"], // ✅ Added gray color for rejected
        borderRadius: 8,
      },
    ],
  };

  // ✅ Added: Doughnut chart for better status visualization
  const statusDoughnutData = {
    labels: ["Pending", "In Progress", "Resolved", "Rejected"],
    datasets: [
      {
        data: [chartData.pendingCount, chartData.inProgressCount, chartData.resolvedCount, chartData.rejectedCount],
        backgroundColor: ["#e74c3c", "#f1c40f", "#2ecc71", "#95a5a6"],
        borderWidth: 2,
        borderColor: "#fff",
      },
    ],
  };

  const trendLineData = {
    labels: chartData.dateLabels,
    datasets: [
      {
        label: "Jumlah Laporan per Hari",
        data: chartData.reportsPerDay,
        borderColor: "#4a63f2",
        backgroundColor: "rgba(74, 99, 242, 0.1)",
        fill: true,
        tension: 0.3,
        pointBackgroundColor: "#4a63f2",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
      },
    ],
  };

  // ✅ Added: Detailed stacked bar chart if detailedChartData is available
  const detailedBarData = chartData.detailedChartData
    ? {
        labels: chartData.dateLabels,
        datasets: [
          {
            label: "Pending",
            data: chartData.detailedChartData.map((item) => item.pending),
            backgroundColor: "#e74c3c",
            stack: "Stack 0",
          },
          {
            label: "In Progress",
            data: chartData.detailedChartData.map((item) => item.inProgress),
            backgroundColor: "#f1c40f",
            stack: "Stack 0",
          },
          {
            label: "Resolved",
            data: chartData.detailedChartData.map((item) => item.resolved),
            backgroundColor: "#2ecc71",
            stack: "Stack 0",
          },
          {
            label: "Rejected",
            data: chartData.detailedChartData.map((item) => item.rejected),
            backgroundColor: "#95a5a6",
            stack: "Stack 0",
          },
        ],
      }
    : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "right",
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((context.parsed * 100) / total).toFixed(1);
            return `${context.label}: ${context.parsed} (${percentage}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="admin-chart-container">
      {/* ✅ Added: Chart grid layout */}
      <div className="chart-grid">
        <div className="chart-item">
          <h3>Status Laporan (Bar Chart)</h3>
          <div className="chart-wrapper" style={{ height: "300px" }}>
            <Bar data={statusBarData} options={chartOptions} />
          </div>
        </div>

        <div className="chart-item">
          <h3>Status Laporan (Doughnut Chart)</h3>
          <div className="chart-wrapper" style={{ height: "300px" }}>
            <Doughnut data={statusDoughnutData} options={doughnutOptions} />
          </div>
        </div>
      </div>

      <div className="chart-item full-width">
        <h3>Tren Laporan per Hari</h3>
        <div className="chart-wrapper" style={{ height: "400px" }}>
          <Line data={trendLineData} options={chartOptions} />
        </div>
      </div>

      {/* ✅ Added: Detailed stacked bar chart if data is available */}
      {detailedBarData && (
        <div className="chart-item full-width">
          <h3>Detail Status Laporan per Hari</h3>
          <div className="chart-wrapper" style={{ height: "400px" }}>
            <Bar
              data={detailedBarData}
              options={{
                ...chartOptions,
                scales: {
                  ...chartOptions.scales,
                  x: {
                    stacked: true,
                  },
                  y: {
                    stacked: true,
                    beginAtZero: true,
                    ticks: {
                      stepSize: 1,
                    },
                  },
                },
              }}
            />
          </div>
        </div>
      )}

      {/* ✅ Added: Summary statistics */}
      <div className="chart-summary">
        <h3>Ringkasan Statistik</h3>
        <div className="summary-cards">
          <div className="summary-card">
            <h4>Total Laporan</h4>
            <p>{chartData.pendingCount + chartData.inProgressCount + chartData.resolvedCount + chartData.rejectedCount}</p>
          </div>
          <div className="summary-card">
            <h4>Tingkat Penyelesaian</h4>
            <p>{chartData.resolvedCount > 0 ? ((chartData.resolvedCount / (chartData.pendingCount + chartData.inProgressCount + chartData.resolvedCount + chartData.rejectedCount)) * 100).toFixed(1) : 0}%</p>
          </div>
          <div className="summary-card">
            <h4>Laporan Aktif</h4>
            <p>{chartData.pendingCount + chartData.inProgressCount}</p>
          </div>
          <div className="summary-card rejected">
            <h4>Laporan Ditolak</h4>
            <p>{chartData.rejectedCount}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminChart;
