import React, { useContext, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function ProtectedRoute({ children, role = null }) {
  const { auth } = useContext(AuthContext);

  useEffect(() => {
    console.log("ProtectedRoute - Auth state:", {
      isAuthenticated: auth.isAuthenticated,
      loading: auth.loading,
      user: auth.user,
      userRole: auth.user?.role,
      requiredRole: role,
    });
  }, [auth, role]);

  // Tampilkan loading saat masih memverifikasi token
  if (auth.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memverifikasi akses...</p>
        </div>
      </div>
    );
  }

  // Redirect jika belum login
  if (!auth.isAuthenticated) {
    // Jika mencoba akses halaman admin, redirect ke admin-login
    if (role === "admin") {
      console.log("Not authenticated, redirecting to admin-login");
      return <Navigate to="/admin-login" replace />;
    }
    // Jika halaman user biasa, redirect ke login biasa
    console.log("Not authenticated, redirecting to login");
    return <Navigate to="/login" replace />;
  }

  // Jika ada role yang dipersyaratkan dan user tidak cocok
  if (role && auth.user?.role !== role) {
    console.log("Role mismatch:", {
      required: role,
      userRole: auth.user?.role,
    });

    // Jika user biasa mencoba akses admin, redirect ke unauthorized
    if (role === "admin" && auth.user?.role !== "admin") {
      return <Navigate to="/unauthorized" replace />;
    }

    return <Navigate to="/unauthorized" replace />;
  }

  console.log("Access granted:", {
    isAuthenticated: auth.isAuthenticated,
    userRole: auth.user?.role,
    requiredRole: role,
  });

  return children;
}
