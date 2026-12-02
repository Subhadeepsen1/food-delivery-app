/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "./Login.css";

const Login = ({ url, onLogin }) => {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [statusInfo, setStatusInfo] = useState({
    hasAdmin: true,
    requiresAccessCode: false,
    checked: false,
  });
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    accessCode: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await axios.get(`${url}/api/user/admin/status`, { timeout: 25000 });
        if (res.data.success) {
          setStatusInfo({
            hasAdmin: res.data.hasAdmin,
            requiresAccessCode: res.data.requiresAccessCode,
            checked: true,
          });
          if (!res.data.hasAdmin) {
            setMode("register");
          }
        }
      } catch (error) {
        setStatusInfo((prev) => ({ ...prev, checked: true }));
      }
    };
    checkStatus();
  }, [url]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    const endpoint =
      mode === "login" ? "/api/user/admin/login" : "/api/user/admin/register";

    try {
      const res = await axios.post(`${url}${endpoint}`, formData);
      if (res.data.success) {
        toast.success(mode === "login" ? "Signed in to Admin Panel" : "Admin account created!");
        onLogin(res.data.token, res.data.user);
      } else {
        toast.error(res.data.message || "Authentication failed");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not reach backend server");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-header">
          <h1 className="logo-text">Hunger Fire Extinguisher</h1>
          <p className="admin-login-subtitle">
            {mode === "register"
              ? !statusInfo.hasAdmin
                ? "Initial Setup: Create your Admin account"
                : "Register a new Admin account"
              : "Admin Dashboard Sign In"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="admin-login-form">
          {mode === "register" && (
            <div className="admin-field">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Admin Name"
                required
              />
            </div>
          )}

          <div className="admin-field">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="admin@example.com"
              required
            />
          </div>

          <div className="admin-field">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
              minLength={mode === "register" ? 8 : undefined}
              required
            />
          </div>

          {mode === "register" && statusInfo.requiresAccessCode && (
            <div className="admin-field">
              <label>Admin Access Code</label>
              <input
                type="password"
                name="accessCode"
                value={formData.accessCode}
                onChange={handleChange}
                placeholder="Enter ADMIN_ACCESS_CODE"
                required
              />
            </div>
          )}

          <button type="submit" className="admin-login-btn" disabled={isSubmitting}>
            {isSubmitting
              ? "Please wait..."
              : mode === "login"
                ? "Sign In"
                : "Create Admin Account"}
          </button>
        </form>

        <div className="admin-login-footer">
          {mode === "login" ? (
            (!statusInfo.hasAdmin || statusInfo.requiresAccessCode) && (
              <p>
                Need an admin account?{" "}
                <span onClick={() => setMode("register")}>Setup Admin</span>
              </p>
            )
          ) : (
            <p>
              Already have an admin account?{" "}
              <span onClick={() => setMode("login")}>Sign In</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
