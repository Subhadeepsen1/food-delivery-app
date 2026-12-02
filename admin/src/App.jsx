// eslint-disable-next-line no-unused-vars
import React, { useCallback, useState } from "react";
import Navbar from "./components/Navbar/Navbar";
import Sidebar from "./components/Sidebar/Sidebar";
import { Navigate, Route, Routes } from "react-router-dom";
import Add from "./pages/Add/Add";
import Orders from "./pages/Orders/Orders";
import List from "./pages/List/List";
import Login from "./pages/Login/Login";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { url } from "./assets/assets";

const App = () => {
  const [token, setToken] = useState(() => localStorage.getItem("adminToken") || "");
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem("adminUser");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleLogin = useCallback((newToken, user) => {
    localStorage.setItem("adminToken", newToken);
    if (user) {
      localStorage.setItem("adminUser", JSON.stringify(user));
    }
    setToken(newToken);
    setAdminUser(user || null);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    setToken("");
    setAdminUser(null);
    toast.info("Signed out from Admin Panel");
  }, []);

  const handleAuthError = useCallback(() => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    setToken("");
    setAdminUser(null);
    toast.error("Admin session expired. Please sign in again.");
  }, []);

  return (
    <div>
      <ToastContainer position="top-right" autoClose={3000} />
      {!token ? (
        <Login url={url} onLogin={handleLogin} />
      ) : (
        <>
          <Navbar user={adminUser} onLogout={handleLogout} />
          <hr />
          <div className="app-content">
            <Sidebar />
            <Routes>
              <Route path="/" element={<Navigate to="/orders" replace />} />
              <Route path="/add" element={<Add url={url} token={token} onAuthError={handleAuthError} />} />
              <Route path="/list" element={<List url={url} token={token} onAuthError={handleAuthError} />} />
              <Route path="/orders" element={<Orders url={url} token={token} onAuthError={handleAuthError} />} />
              <Route path="*" element={<Navigate to="/orders" replace />} />
            </Routes>
          </div>
        </>
      )}
    </div>
  );
};

export default App;
