import React, { useState, useEffect, useContext } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { ReportContext } from "../context/ReportContext";
import { AuthContext } from "../context/AuthContext";

const ReportPage = () => {
  // State untuk form
  const [itemName, setItemName] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [reportDate, setReportDate] = useState("");

  const navigate = useNavigate();

  // Menggunakan context
  const { reports, loading, error, fetchReports, addReport, deleteReport } = useContext(ReportContext);
  const { auth, logout } = useContext(AuthContext);

  // Fetch reports saat komponen dimount - FIXED: hapus fetchReports dari dependency
  useEffect(() => {
    if (auth.isAuthenticated) {
      fetchReports();
    }
  }, [auth.isAuthenticated]); // Hapus fetchReports dari dependency

  // Polling untuk real-time updates setiap 30 detik - FIXED: tambah cleanup
  useEffect(() => {
    if (!auth.isAuthenticated) return;

    const intervalId = setInterval(() => {
      fetchReports();
    }, 30000); // 30 detik

    return () => clearInterval(intervalId);
  }, [auth.isAuthenticated]); // Hapus fetchReports dari dependency

  // Handle logout dengan konfirmasi
  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Konfirmasi Logout",
      text: "Apakah Anda yakin ingin keluar dari sistem pelaporan?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Ya, Keluar",
      cancelButtonText: "Batal",
      backdrop: true,
      allowOutsideClick: false,
    });

    if (result.isConfirmed) {
      try {
        // Tampilkan loading
        Swal.fire({
          title: "Logging out...",
          text: "Sedang mengeluarkan Anda dari sistem",
          allowOutsideClick: false,
          allowEscapeKey: false,
          showConfirmButton: false,
          didOpen: () => {
            Swal.showLoading();
          },
        });

        // Delay singkat untuk user experience
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Panggil logout dari context
        if (logout) {
          logout();
        }

        // Tampilkan success message
        await Swal.fire({
          title: "Logout Berhasil",
          text: "Anda telah berhasil keluar dari sistem pelaporan",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
          allowOutsideClick: false,
        });

        // Redirect ke halaman utama
        navigate("/", { replace: true });
      } catch (error) {
        console.error("Logout error:", error);
        Swal.fire({
          title: "Error",
          text: "Terjadi kesalahan saat logout. Silakan coba lagi.",
          icon: "error",
          confirmButtonColor: "#d33",
        });
      }
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    // Validasi form
    if (!itemName || !description || !location || !imageUrl || !reportDate) {
      Swal.fire({
        title: "Form Belum Lengkap",
        text: "Mohon lengkapi semua kolom sebelum mengirim laporan.",
        icon: "warning",
        confirmButtonColor: "#4a63f2",
      });
      return;
    }

    // Format tanggal untuk memastikan konsistensi
    const formattedDate = new Date(reportDate).toISOString().split("T")[0];

    // Data untuk dikirim - FIXED: pastikan field name konsisten dengan backend
    const reportData = {
      item: itemName.trim(), // Backend menggunakan 'item'
      description: description.trim(),
      location: location.trim(),
      imageUrl: imageUrl.trim(),
      reportDate: formattedDate,
      status: "Pending",
    };

    console.log("Sending report data:", reportData); // Debug log

    try {
      // Set loading state untuk mencegah double submit
      const result = await addReport(reportData);

      console.log("Add report result:", result); // Debug log

      if (result && result.success) {
        // Tampilkan success message
        await Swal.fire({
          title: "Laporan Anda telah terkirim",
          icon: "success",
          draggable: true,
        });

        // Reset form
        setItemName("");
        setDescription("");
        setLocation("");
        setImageUrl("");
        setReportDate("");

        // FIXED: Tidak perlu manual fetchReports karena addReport sudah update state
        // Tapi tambahkan fallback jika diperlukan
        setTimeout(() => {
          if (reports.length === 0) {
            fetchReports();
          }
        }, 500);
      } else {
        // Tampilkan error message
        Swal.fire({
          title: "Gagal Mengirim Laporan",
          text: result?.message || "Terjadi kesalahan saat mengirim laporan",
          icon: "error",
          confirmButtonColor: "#d33",
        });
      }
    } catch (error) {
      console.error("Error submitting report:", error);
      Swal.fire({
        title: "Gagal Mengirim Laporan",
        text: "Terjadi kesalahan jaringan. Silakan coba lagi.",
        icon: "error",
        confirmButtonColor: "#d33",
      });
    }
  };

  const deleteHandler = async (e, id) => {
    e.preventDefault();

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    });

    if (result.isConfirmed) {
      try {
        const deleteResult = await deleteReport(id);

        if (deleteResult && deleteResult.success) {
          Swal.fire({
            title: "Deleted!",
            text: "Your report has been deleted.",
            icon: "success",
          });
          // FIXED: Tidak perlu manual fetchReports karena deleteReport sudah update state
        } else {
          Swal.fire({
            title: "Error!",
            text: deleteResult?.message || "Failed to delete report",
            icon: "error",
          });
        }
      } catch (error) {
        console.error("Error deleting report:", error);
        Swal.fire({
          title: "Error!",
          text: "Terjadi kesalahan jaringan saat menghapus laporan",
          icon: "error",
        });
      }
    }
  };

  // Fungsi untuk refresh manual
  const handleRefresh = async () => {
    try {
      await fetchReports();
      Swal.fire({
        title: "Data Diperbarui",
        text: "Data laporan telah diperbarui",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Error refreshing data:", error);
      Swal.fire({
        title: "Error",
        text: "Gagal memperbarui data",
        icon: "error",
        timer: 1500,
        showConfirmButton: false,
      });
    }
  };

  // Helper function untuk format status class
  const getStatusClass = (status) => {
    if (!status) return "status-unknown";
    return status.toLowerCase().replace(/\s+/g, "-");
  };

  // Helper function untuk display status
  const getStatusDisplay = (status) => {
    return status || "Unknown";
  };

  // Helper function untuk format tanggal display
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("id-ID");
    } catch (error) {
      return dateString;
    }
  };

  return (
    <div className="report-page">
      <nav>
        <div className="nav-container">
          <div className="user-logo">
            <img src="user-removebg-preview.png" alt="User Avatar" />
            <h1>Halo, {auth.user?.name || "Guest"}</h1>
          </div>
          <div className="nav-links">
            <a
              onClick={() => navigate("/")}
              style={{ cursor: "pointer" }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  navigate("/");
                }
              }}
            >
              Home
            </a>
            <a href="#report-history">Report History</a>
            <a onClick={() => navigate("/account")}>Account</a>
            <button
              onClick={handleRefresh}
              className="refresh-btn"
              style={{
                marginLeft: "10px",
                padding: "5px 10px",
                backgroundColor: "#4a63f2",
                color: "white",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
              }}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
            <button
              onClick={handleLogout}
              className="logout-btn"
              style={{
                marginLeft: "10px",
                padding: "5px 15px",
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
      </nav>

      <section className="report-section">
        <div className="report">
          <div className="report-form-container">
            <div className="form-report-header">
              <h1 className="highlight">Laporan Fasilitas</h1>
              <h1>Laporkan Fasilitas Rusak</h1>
              <div className="form-report-description">
                <p>Silakan isi form di bawah ini untuk melaporkan fasilitas yang rusak. Kami akan segera menindaklanjuti laporan Anda.</p>
              </div>
            </div>

            <section className="report-form-section">
              <div className="report-form">
                <form onSubmit={submitHandler} className="report-form-content">
                  <div className="form-row">
                    <div className="form-report-left">
                      <label className="form-report-label">Nama item</label>
                      <input type="text" name="item" className="form-report-input" onChange={(e) => setItemName(e.target.value)} value={itemName} placeholder="Masukkan nama item" required />

                      <label className="form-report-label">URL Gambar</label>
                      <input type="url" name="imageUrl" className="form-report-input" onChange={(e) => setImageUrl(e.target.value)} value={imageUrl} placeholder="https://example.com/image.jpg" required />
                    </div>

                    <div className="form-report-right">
                      <label className="form-report-label">Lokasi</label>
                      <input type="text" name="location" className="form-report-input" onChange={(e) => setLocation(e.target.value)} value={location} placeholder="Masukkan lokasi" required />

                      <label className="form-report-label">Tanggal Pelaporan</label>
                      <input type="date" name="reportDate" className="form-report-input" onChange={(e) => setReportDate(e.target.value)} value={reportDate} max={new Date().toISOString().split("T")[0]} required />
                    </div>
                  </div>

                  <div className="form-report-description">
                    <label className="form-report-label">Deskripsi</label>
                    <textarea name="description" className="form-report-textarea" onChange={(e) => setDescription(e.target.value)} value={description} placeholder="Deskripsikan kerusakan fasilitas" rows="4" required></textarea>
                    <button type="submit" className="form-report-button" disabled={loading}>
                      {loading ? "Mengirim..." : "Laporkan"}
                    </button>
                  </div>
                </form>

                <div className="form-report-image"></div>
              </div>
            </section>
          </div>
        </div>
      </section>

      <section className="report-history-section">
        <div className="report-history" id="report-history">
          <div className="report-history-header">
            <h1>Riwayat Laporan</h1>
            <p>Berikut adalah riwayat laporan yang telah Anda buat.</p>
            <div style={{ fontSize: "12px", color: "#666", marginTop: "5px" }}>Data diperbarui otomatis setiap 30 detik | Total: {reports?.length || 0} laporan</div>
          </div>

          {/* Loading indicator */}
          {loading && (
            <div style={{ textAlign: "center", padding: "20px" }}>
              <div>Loading...</div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div
              style={{
                backgroundColor: "#ffebee",
                color: "#c62828",
                padding: "10px",
                borderRadius: "5px",
                margin: "10px 0",
              }}
            >
              Error: {error}
            </div>
          )}

          <div className="report-history-list">
            <div className="report-history-table">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: "10%" }}>Nama Item</th>
                    <th style={{ width: "10%" }}>Lokasi</th>
                    <th style={{ width: "10%" }}>Tanggal Pelaporan</th>
                    <th style={{ width: "10%" }}>URL Gambar</th>
                    <th style={{ width: "40%" }}>Deskripsi</th>
                    <th style={{ width: "10%" }}>Status</th>
                    <th style={{ width: "10%" }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {reports && reports.length > 0 ? (
                    reports.map((item, index) => (
                      <tr key={item.id || index}>
                        <td>{item.item || "N/A"}</td>
                        <td>{item.location || "N/A"}</td>
                        <td>{formatDate(item.reportDate)}</td>
                        <td>
                          {item.imageUrl ? (
                            <a href={item.imageUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#4a63f2", textDecoration: "none" }}>
                              View Image
                            </a>
                          ) : (
                            "No Image"
                          )}
                        </td>
                        <td style={{ maxWidth: "200px", wordWrap: "break-word" }}>{item.description || "N/A"}</td>
                        <td>
                          <span className={`status-badge ${getStatusClass(item.status)}`}>{getStatusDisplay(item.status)}</span>
                        </td>
                        <td>
                          <button className="report-history-action" onClick={(e) => deleteHandler(e, item.id)} disabled={loading}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" style={{ textAlign: "center", padding: "20px" }}>
                        {loading ? "Loading reports..." : "Belum ada laporan"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ReportPage;
