import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Swal from "sweetalert2";
import "../style/UserAccount.css";

const AdminAccountPage = () => {
  const { auth, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [userInfo, setUserInfo] = useState(null);

  const fetchUserData = async () => {
    try {
      // Konsisten dengan implementasi di UserAccountPage - menggunakan port 3001
      const response = await fetch(`${process.env.REACT_APP_API_URL || "http://localhost:3001"}/api/auth/profile`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server returned non-JSON response");
      }

      const userData = await response.json();

      if (userData.user) {
        setUserInfo(userData.user);
        console.log("Admin user data fetched successfully:", userData.user);
      } else {
        throw new Error(userData.message || "Failed to fetch user data");
      }
    } catch (error) {
      console.error("Error fetching admin user data:", error);
      if (error.message.includes("401") || error.message.includes("Unauthorized")) {
        Swal.fire({
          title: "Session Expired",
          text: "Please login again",
          icon: "warning",
          confirmButtonColor: "#4a63f2",
        }).then(() => {
          logout();
          navigate("/login");
        });
      } else {
        // Fallback ke data dari AuthContext jika API call gagal
        if (auth && auth.user) {
          console.log("Using auth context data for admin:", auth.user);
          setUserInfo(auth.user);
        } else {
          Swal.fire({
            title: "Error",
            text: "Failed to load admin account data",
            icon: "error",
            confirmButtonColor: "#d33",
          });
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (auth && auth.token) {
      console.log("Admin auth context:", auth);
      fetchUserData();
    } else {
      console.log("No auth token found for admin");
      setIsLoading(false);
    }
  }, [auth]);

  const handleLogout = () => {
    if (logout) {
      logout();
    }
    navigate("/");
  };

  // Redirect non-admin users
  useEffect(() => {
    if (!isLoading && auth && auth.user && auth.user.role !== "admin") {
      console.log("Non-admin user trying to access admin page, redirecting...");
      Swal.fire({
        title: "Access Denied",
        text: "You don't have permission to access this page",
        icon: "error",
        confirmButtonColor: "#d33",
      }).then(() => {
        navigate("/user-account");
      });
    }
  }, [auth, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="UserAccountPage">
        <nav>
          <div className="nav-container">
            <div className="user-logo">
              <h1>
                Fasili<span className="highlight">Care</span>
              </h1>
            </div>
            <div className="nav-links">
              <a href="/">Home</a>
              <a href="/admin-dashboard">Dashboard</a>
              <a href="/report">Report</a>
            </div>
          </div>
        </nav>

        <main>
          <div className="account-section">
            <div className="account-container">
              <div className="loading-container">
                <div className="loading-spinner"></div>
                <h2>Loading...</h2>
                <p>Please wait while we load your admin account information.</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!auth || !userInfo) {
    return (
      <div className="UserAccountPage">
        <nav>
          <div className="nav-container">
            <div className="user-logo">
              <h1>FasiliCare</h1>
            </div>
            <div className="nav-links">
              <a href="/">Home</a>
              <a href="/login">Login</a>
            </div>
          </div>
        </nav>

        <main>
          <div className="account-section">
            <div className="account-container">
              <div className="error-container">
                <h2>Access Denied</h2>
                <p>Please log in as admin to view this page.</p>
                <button className="account-button" onClick={() => navigate("/admin-login")}>
                  Go to Admin Login
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="UserAccountPage">
      <nav>
        <div className="nav-container">
          <div className="user-logo">
            <h1>FasiliCare</h1>
          </div>
          <div className="nav-links">
            <a href="/">Home</a>
            <a onClick={() => navigate("/admin-dashboard")}>Dashboard</a>
            <a onClick={() => navigate("/report")}>Report</a>
            <button className="logout-button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main>
        <div className="account-section">
          <div className="account-container">
            <div className="account-header">
              <h1>Admin Account Information</h1>
              <p>Manage your admin account settings and information</p>
            </div>

            <div className="account-content">
              <div className="account-info-card">
                <div className="account-details">
                  <div className="info-group">
                    <label>Admin Name</label>
                    <div className="info-value">
                      <span>{userInfo.name || "Not available"}</span>
                    </div>
                  </div>

                  <div className="info-group">
                    <label>Email Address</label>
                    <div className="info-value">
                      <span>{userInfo.email || "Not available"}</span>
                    </div>
                  </div>

                  <div className="info-group">
                    <label>Role</label>
                    <div className="info-value">
                      <span
                        style={{
                          color: "#4a63f2",
                          fontWeight: "bold",
                          textTransform: "capitalize",
                        }}
                      >
                        {userInfo.role || "Admin"}
                      </span>
                    </div>
                  </div>

                  <div className="info-group">
                    <label>Password</label>
                    <div className="info-value">
                      <span>********</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminAccountPage;
