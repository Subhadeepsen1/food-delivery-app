/* eslint-disable react/prop-types */
// eslint-disable-next-line no-unused-vars
import React from "react";
import "./Navbar.css";
import { assets } from "../../assets/assets";

const Navbar = ({ user, onLogout }) => {
  return (
    <div className="navbar">
      <div className="navbar-brand">
        <h1 className="logo-text">Hunger Fire Extinguisher</h1>
        <span className="admin-badge">Admin Panel</span>
      </div>
      <div className="navbar-actions">
        {user?.name && <span className="admin-user-name">Hi, {user.name}</span>}
        <img className="profile" src={assets.profile_image} alt="Admin" />
        <button type="button" className="admin-logout-btn" onClick={onLogout}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default Navbar;
