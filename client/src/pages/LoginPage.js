import React, { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "../style/LoginPage.css";
import Swal from "sweetalert2";

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (isLoading) return; // Prevent multiple submissions

    setIsLoading(true);

    try {
      console.log("Starting login process with data:", {
        email: formData.email,
        password: "***", // Don't log actual password
      });

      const result = await login(formData);

      console.log("Login result received:", result);
      console.log("Login result type:", typeof result);
      console.log("Login result success property:", result?.success);

      if (result && result.success === true) {
        console.log("Login successful, showing success message");

        // Show success message
        await Swal.fire({
          title: "Login Berhasil",
          text: "Selamat datang! Anda akan diarahkan ke halaman pelaporan.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
        });

        console.log("Navigating to /report");
        // Navigate to report page
        navigate("/report", { replace: true });
      } else {
        console.log("Login failed, showing error message");
        console.log("Error details:", result);

        // Show error message with more details
        Swal.fire({
          title: "Login Gagal",
          text: result?.message || "Email atau password salah",
          icon: "error",
          confirmButtonColor: "#d33",
          footer: `<small>Debug info: ${JSON.stringify(result)}</small>`,
        });
      }
    } catch (error) {
      console.error("Login error (catch block):", error);
      console.error("Error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });

      Swal.fire({
        title: "Login Gagal",
        text: "Terjadi kesalahan sistem. Silakan coba lagi.",
        icon: "error",
        confirmButtonColor: "#d33",
        footer: `<small>Error: ${error.message}</small>`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">
          Login to <span>FasiliCare</span>
        </h1>
        <form onSubmit={handleLogin} className="login-form">
          <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required disabled={isLoading} />
          <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required disabled={isLoading} />
          <button type="submit" className="login-button" disabled={isLoading}>
            {isLoading ? "Logging in..." : "Login"}
          </button>
        </form>
        <p className="login-note">
          Don't have an account? <a href="/register">Register now.</a>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
