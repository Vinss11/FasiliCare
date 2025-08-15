import React from "react";
import "./App.css";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import LandingPage from "./components/LandingPage";
import ReportPage from "./pages/ReportPage";
import AdminPage from "./pages/AdminPage";
import AdminReports from "./pages/AdminReports";
import AdminChartPage from "./pages/AdminChartPage";
import LoginPage from "./pages/LoginPage";
import LoginAdmin from "./pages/LoginAdmin"; // Import komponen LoginAdmin dari pages
import RegisterPage from "./pages/RegisterPage";
import { AuthProvider } from "./context/AuthContext";
import { ReportProvider } from "./context/ReportContext";
import ProtectedRoute from "./components/ProtectedRoute";
import UserAccountPage from "./pages/UserAccountPage";
import UnauthorizedPage from "./pages/UnauthorizedPage";
import AdminAccountPage from "./pages/AdminAccountPage";

function App() {
  return (
    <AuthProvider>
      <ReportProvider>
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin-login" element={<LoginAdmin />} /> {/* Route baru untuk admin login */}
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/report"
              element={
                <ProtectedRoute>
                  <ReportPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/account"
              element={
                <ProtectedRoute>
                  <UserAccountPage />
                </ProtectedRoute>
              }
            />
            {/* Admin routes - dilindungi dengan ProtectedRoute role admin */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <AdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute role="admin">
                  <AdminReports />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/chart"
              element={
                <ProtectedRoute role="admin">
                  <AdminChartPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/account"
              element={
                <ProtectedRoute role="admin">
                  <AdminAccountPage />
                </ProtectedRoute>
              }
            ></Route>
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
          </Routes>
        </Router>
      </ReportProvider>
    </AuthProvider>
  );
}

export default App;
