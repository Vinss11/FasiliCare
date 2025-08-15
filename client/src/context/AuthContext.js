import React, { createContext, useState, useEffect } from "react";
import axios from "axios";

export const AuthContext = createContext();

// Base URL untuk API backend - server berjalan di port 3000
const API_BASE_URL = "http://localhost:3000/api/auth";

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({
    token: null,
    isAuthenticated: false,
    user: null,
    loading: true,
  });

  // Setup axios interceptor untuk otomatis menambahkan token
  useEffect(() => {
    const token = localStorage.getItem("token");

    // Setup axios interceptor
    const interceptor = axios.interceptors.request.use(
      (config) => {
        const currentToken = localStorage.getItem("token");
        if (currentToken) {
          config.headers.Authorization = `Bearer ${currentToken}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Setup response interceptor dengan penanganan error yang lebih baik
    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        // Hanya logout jika benar-benar unauthorized dan bukan network error
        if (error.response?.status === 401) {
          const errorMessage = error.response?.data?.message || "";

          // Hanya logout jika token benar-benar expired/invalid
          if (errorMessage.includes("token") || errorMessage.includes("expired") || errorMessage.includes("invalid")) {
            console.log("Token expired/invalid, logging out...");
            logout();
          }
        }

        return Promise.reject(error);
      }
    );

    // Verify token on app start - PERBAIKAN: Cek juga userData dari localStorage
    if (token) {
      const savedUserData = localStorage.getItem("userData");
      const savedUserRole = localStorage.getItem("userRole");

      if (savedUserData && savedUserRole) {
        try {
          const userData = JSON.parse(savedUserData);
          console.log("Restoring auth from localStorage:", {
            user: userData,
            role: savedUserRole,
          });

          // Restore auth state immediately
          setAuth({
            token,
            isAuthenticated: true,
            user: { ...userData, role: savedUserRole },
            loading: false,
          });

          // Then verify token in background
          verifyTokenInBackground(token);
        } catch (error) {
          console.error("Error parsing saved user data:", error);
          verifyToken(token);
        }
      } else {
        verifyToken(token);
      }
    } else {
      setAuth((prev) => ({ ...prev, loading: false }));
    }

    // Cleanup interceptors
    return () => {
      axios.interceptors.request.eject(interceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, []);

  // Verify token in background tanpa mengubah loading state
  const verifyTokenInBackground = async (token) => {
    try {
      console.log("Background token verification...");
      const response = await axios.get(`${API_BASE_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("Background token verification successful");
      // Update user data jika ada perubahan
      setAuth((prev) => ({
        ...prev,
        user: response.data.user,
      }));
    } catch (error) {
      console.error("Background token verification failed:", error);

      // Jika token invalid, logout
      if (error.response?.status === 401) {
        console.log("Token invalid during background check, logging out...");
        logout();
      }
    }
  };

  const verifyToken = async (token) => {
    try {
      console.log("Verifying token...");
      const response = await axios.get(`${API_BASE_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("Token verification successful:", response.data);

      const userData = response.data.user;

      // Save to localStorage
      localStorage.setItem("userData", JSON.stringify(userData));
      localStorage.setItem("userRole", userData.role);

      setAuth({
        token,
        isAuthenticated: true,
        user: userData,
        loading: false,
      });
    } catch (error) {
      console.error("Token verification failed:", error);

      // Hanya hapus token jika benar-benar invalid
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("userData");
        localStorage.removeItem("userRole");
        setAuth({
          token: null,
          isAuthenticated: false,
          user: null,
          loading: false,
        });
      } else {
        // Jika network error, tetap maintain auth state
        setAuth((prev) => ({ ...prev, loading: false }));
      }
    }
  };

  const login = async ({ email, password, role }) => {
    try {
      console.log("=== LOGIN ATTEMPT ===");
      console.log("Email:", email);
      console.log("Role:", role);
      console.log("Backend URL:", `${API_BASE_URL}/login`);

      const loginData = {
        email,
        password,
      };

      // Tambahkan role jika ada (untuk admin login)
      if (role) {
        loginData.role = role;
      }

      console.log("Login data being sent:", loginData);

      const response = await axios.post(`${API_BASE_URL}/login`, loginData);

      console.log("=== LOGIN RESPONSE ===");
      console.log("Status:", response.status);
      console.log("Response data:", response.data);

      // Cek apakah response memiliki success flag
      if (!response.data.success) {
        console.error("Login failed - success flag is false");
        return {
          success: false,
          message: response.data.message || "Login failed",
        };
      }

      const { token, user } = response.data;

      console.log("=== EXTRACTED DATA ===");
      console.log("Token:", token ? "Present" : "Missing");
      console.log("User:", user);
      console.log("User role:", user?.role);

      if (!token) {
        console.error("No token in response");
        return {
          success: false,
          message: "No token received from server",
        };
      }

      if (!user) {
        console.error("No user in response");
        return {
          success: false,
          message: "No user data received from server",
        };
      }

      console.log("=== SAVING TO LOCALSTORAGE ===");
      localStorage.setItem("token", token);
      localStorage.setItem("userData", JSON.stringify(user)); // PERBAIKAN: Simpan user data
      localStorage.setItem("userRole", user.role); // PERBAIKAN: Simpan user role
      console.log("Token and user data saved to localStorage");

      console.log("=== UPDATING AUTH STATE ===");
      const newAuthState = {
        token,
        isAuthenticated: true,
        user,
        loading: false,
      };

      console.log("New auth state:", newAuthState);
      setAuth(newAuthState);

      console.log("=== LOGIN SUCCESS ===");
      return { success: true, user, token };
    } catch (error) {
      console.error("=== LOGIN ERROR ===");
      console.error("Error type:", error.constructor.name);
      console.error("Error message:", error.message);

      if (error.response) {
        console.error("Response status:", error.response.status);
        console.error("Response data:", error.response.data);
        console.error("Response headers:", error.response.headers);
      } else if (error.request) {
        console.error("Request made but no response received");
        console.error("Request:", error.request);
        console.error("Network Error - Check if backend server is running on the correct port");
      } else {
        console.error("Error setting up request:", error.message);
      }

      // Clear any existing auth state on login failure
      setAuth({
        token: null,
        isAuthenticated: false,
        user: null,
        loading: false,
      });

      let errorMessage = "Login gagal";

      if (error.code === "ECONNREFUSED" || error.code === "ERR_NETWORK") {
        errorMessage = "Tidak dapat terhubung ke server. Pastikan backend berjalan di port yang benar.";
      } else {
        errorMessage = error.response?.data?.message || error.message || "Login gagal - tidak dapat terhubung ke server";
      }

      return {
        success: false,
        message: errorMessage,
        error: error.response?.data || error.message,
      };
    }
  };

  const logout = () => {
    console.log("Logging out..."); // Debug log
    localStorage.removeItem("token");
    localStorage.removeItem("userData"); // PERBAIKAN: Hapus user data
    localStorage.removeItem("userRole"); // PERBAIKAN: Hapus user role
    setAuth({
      token: null,
      isAuthenticated: false,
      user: null,
      loading: false,
    });
  };

  const register = async ({ name, email, password }) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/register`, {
        name,
        email,
        password,
      });
      console.log("Register success:", response.data);
      return { success: true };
    } catch (error) {
      console.error("Register gagal:", error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.message || "Register gagal",
      };
    }
  };

  const refreshAuth = async () => {
    const token = localStorage.getItem("token");
    if (token) {
      await verifyToken(token);
    }
  };

  // Fungsi untuk manual refresh token
  const refreshToken = async () => {
    try {
      const currentToken = localStorage.getItem("token");
      if (!currentToken) return { success: false };

      const response = await axios.post(
        `${API_BASE_URL}/refresh`,
        {},
        {
          headers: { Authorization: `Bearer ${currentToken}` },
        }
      );

      const { token, user } = response.data;
      localStorage.setItem("token", token);
      localStorage.setItem("userData", JSON.stringify(user));
      localStorage.setItem("userRole", user.role);

      setAuth({
        token,
        isAuthenticated: true,
        user,
        loading: false,
      });

      return { success: true };
    } catch (error) {
      console.error("Token refresh failed:", error);
      return { success: false };
    }
  };

  // Debug log untuk monitoring auth state changes
  useEffect(() => {
    console.log("Auth state changed:", {
      isAuthenticated: auth.isAuthenticated,
      hasUser: !!auth.user,
      userRole: auth.user?.role,
      hasToken: !!auth.token,
      loading: auth.loading,
    });
  }, [auth]);

  return (
    <AuthContext.Provider
      value={{
        auth,
        setAuth,
        login,
        logout,
        register,
        refreshAuth,
        refreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
