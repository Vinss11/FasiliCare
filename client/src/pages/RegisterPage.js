import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "../style/AuthForm.css"; // CSS reuseable
import Swal from "sweetalert2";

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useContext(AuthContext);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validasi sederhana
    if (!form.name || !form.email || !form.password) {
      Swal.fire("Error", "Semua field harus diisi", "error");
      setLoading(false);
      return;
    }

    if (form.password.length < 6) {
      Swal.fire("Error", "Password minimal 6 karakter", "error");
      setLoading(false);
      return;
    }

    try {
      const success = await register(form);
      if (success) {
        Swal.fire("Berhasil", "Registrasi berhasil. Silakan login.", "success");
        navigate("/login");
      } else {
        Swal.fire("Error", "Registrasi gagal. Silakan coba lagi.", "error");
      }
    } catch (error) {
      console.error("Register error:", error);
      Swal.fire("Error", "Terjadi kesalahan. Silakan coba lagi.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h1 className="auth-title">Buat Akun Baru</h1>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>Username</label>
          <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Masukkan username" required />

          <label>Email</label>
          <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Masukkan email" required />

          <label>Password</label>
          <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Masukkan password (min. 6 karakter)" required />

          <button type="submit" disabled={loading}>
            {loading ? "Mendaftar..." : "Daftar"}
          </button>

          <p className="auth-bottom-text">
            Sudah punya akun? <Link to="/login">Login di sini</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
