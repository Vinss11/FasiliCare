import React, { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "../style/LoginPage.css";
import Swal from "sweetalert2";

const LoginAdmin = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (isLoading) return;
    setIsLoading(true);

    try {
      console.log("Attempting admin login with:", formData.email);

      // Kirim role: "admin" ke backend untuk mengecek tabel Admins
      const result = await login({
        email: formData.email,
        password: formData.password,
        role: "admin",
      });

      console.log("Login result:", result);

      if (result && result.success === true) {
        // Cek apakah user adalah admin
        if (result.user && result.user.role === "admin") {
          await Swal.fire({
            title: "Login Admin Berhasil",
            text: `Selamat datang ${result.user.name}!`,
            icon: "success",
            timer: 1500,
            showConfirmButton: false,
          });

          navigate("/admin", { replace: true });
        } else {
          // Bukan admin atau data user tidak lengkap
          Swal.fire({
            title: "Akses Ditolak",
            text: "Akun ini bukan akun admin.",
            icon: "error",
          });
        }
      } else {
        Swal.fire({
          title: "Login Gagal",
          text: result?.message || "Email atau password salah",
          icon: "error",
        });
      }
    } catch (error) {
      console.error("Login error:", error);
      Swal.fire({
        title: "Login Gagal",
        text: "Terjadi kesalahan sistem.",
        icon: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">
          Admin Login <span>FasiliCare</span>
        </h1>
        <form onSubmit={handleLogin} className="login-form">
          <input type="email" name="email" placeholder="Email Admin" value={formData.email} onChange={handleChange} required disabled={isLoading} />
          <input type="password" name="password" placeholder="Password Admin" value={formData.password} onChange={handleChange} required disabled={isLoading} />
          <button type="submit" className="login-button" disabled={isLoading}>
            {isLoading ? "Logging in..." : "Login Admin"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginAdmin;
