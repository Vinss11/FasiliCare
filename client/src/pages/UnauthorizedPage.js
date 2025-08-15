import React from "react";
import { useNavigate } from "react-router-dom";
import "../style/LoginPage.css"; // pakai style yang sama agar konsisten

const UnauthorizedPage = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate("/"); // kembali ke landing page
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">
          Akses <span>Ditolak</span>
        </h1>
        <p style={{ color: "#555", marginBottom: "20px" }}>Anda tidak memiliki izin untuk mengakses halaman ini.</p>
        <button className="login-button" onClick={handleBack}>
          Kembali ke Beranda
        </button>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
