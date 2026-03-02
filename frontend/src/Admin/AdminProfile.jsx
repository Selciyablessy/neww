import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiUser, FiMail, FiPhone, FiLock, FiBell } from "react-icons/fi";
import logo from "../assets/sample.png";

const AdminProfile = () => {
  const navigate = useNavigate();
  const [editMode, setEditMode] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [notifications] = useState(7);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [adminData, setAdminData] = useState({
    name: "Admin User",
    email: "admin@gradlink.com",
    phone: "+91 9876543210",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
  });

  const handleChange = (e) => {
    setAdminData({ ...adminData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    setEditMode(false);
    alert("Profile Updated Successfully!");
  };

  const colors = {
    primary: "#0F0E0E",
    secondary: "#1D546D",
    accent: "#5F9598",
    bg: "#F4F7FA",
    card: "#FFFFFF",
    textLight: "#6B7280",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: colors.bg,
        fontFamily: "Segoe UI, sans-serif",
      }}
    >
      {/* ================= LOGOUT MODAL ================= */}
      <AnimatePresence>
        {showLogout && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(6,30,41,0.45)",
              backdropFilter: "blur(6px)",
              zIndex: 9999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                background: "#FFFFFF",
                padding: "28px 30px",
                borderRadius: "12px",
                width: "340px",
                textAlign: "center",
                boxShadow: "0 14px 35px rgba(6,30,41,0.15)",
                border: "1px solid #E5E7EB",
              }}
            >
              <div
                style={{
                  width: "50px",
                  height: "50px",
                  borderRadius: "12px",
                  background: "#F3F4F4",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 16px",
                  fontSize: "20px",
                  color: "#041822",
                  fontWeight: "600",
                }}
              >
                ⎋
              </div>

              <h3
                style={{
                  color: "#041822",
                  marginBottom: "6px",
                  fontSize: "18px",
                  fontWeight: "600",
                }}
              >
                Confirm Logout
              </h3>

              <p
                style={{
                  fontSize: "13.5px",
                  color: "#6B7280",
                  marginBottom: "24px",
                  lineHeight: "1.6",
                }}
              >
                You are about to logout from the Admin Dashboard.
                Please confirm to continue.
              </p>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={() => setShowLogout(false)}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid #E5E7EB",
                    background: "#ffffff",
                    color: "#041822",
                    fontWeight: "500",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>

                <button
                  onClick={() => navigate("/login")}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: "#1D546D",
                    color: "white",
                    fontWeight: "600",
                    cursor: "pointer",
                  }}
                >
                  Logout
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= HEADER ================= */}
      <header
        style={{
          background: colors.primary,
          height: "64px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: "#fff",
          padding: "0 30px",
        }}
      >
        <img
          src={logo}
          alt="GradLink"
          style={{ height: 45, cursor: "pointer" }}
          onClick={() => navigate("/admin-dashboard")}
        />

        <div style={{ display: "flex", alignItems: "center", gap: "25px" }}>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin-dashboard")}>Dashboard</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin-profile")}>Profile</span>

          <div style={{ position: "relative" }}>
            <FiBell size={22} />
            <span
              style={{
                position: "absolute",
                top: "-8px",
                right: "-10px",
                background: "red",
                borderRadius: "50%",
                padding: "2px 6px",
                fontSize: "10px",
              }}
            >
              {notifications}
            </span>
          </div>

          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ cursor: "pointer" }}
            onClick={() => setShowLogout(true)}
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </div>
      </header>

      <div style={{ padding: "40px" }}>
        <h2 style={{ color: colors.primary, marginBottom: "30px" }}>
          Admin Profile
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 2fr",
            gap: "30px",
          }}
        >
          {/* ================= PROFILE CARD ================= */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            style={{
              background: colors.card,
              padding: "30px",
              borderRadius: "16px",
              textAlign: "center",
              boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
            }}
          >
            <img
              src="https://i.pravatar.cc/150?img=12"
              alt="Admin"
              style={{
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                marginBottom: "15px",
                border: "3px solid #1D546D",
              }}
            />

            <h3 style={{ color: colors.primary }}>{adminData.name}</h3>
            <p style={{ color: colors.textLight }}>System Administrator</p>

            <button
              onClick={() => setEditMode(!editMode)}
              style={{
                marginTop: "15px",
                padding: "8px 16px",
                background: colors.secondary,
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "600",
                color: "#fff",
              }}
            >
              {editMode ? "Cancel" : "Edit Profile"}
            </button>
          </motion.div>

          {/* ================= DETAILS SECTION ================= */}
          <div
            style={{
              background: colors.card,
              padding: "30px",
              borderRadius: "16px",
              boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
            }}
          >
            <h3 style={{ color: colors.secondary, marginBottom: "20px" }}>
              Personal Information
            </h3>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ color: colors.textLight }}>
                <FiUser /> Name
              </label>
              <input
                type="text"
                name="name"
                value={adminData.name}
                disabled={!editMode}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ color: colors.textLight }}>
                <FiMail /> Email
              </label>
              <input
                type="email"
                name="email"
                value={adminData.email}
                disabled={!editMode}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ color: colors.textLight }}>
                <FiPhone /> Phone
              </label>
              <input
                type="text"
                name="phone"
                value={adminData.phone}
                disabled={!editMode}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            {editMode && (
              <button
                onClick={handleSave}
                style={{
                  marginTop: "15px",
                  padding: "10px 18px",
                  background: colors.secondary,
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "600",
                  color: "#fff",
                }}
              >
                Save Changes
              </button>
            )}
          </div>
        </div>

        <div
          style={{
            background: colors.card,
            marginTop: "40px",
            padding: "30px",
            borderRadius: "16px",
            boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
          }}
        >
          <h3 style={{ color: colors.secondary, marginBottom: "20px" }}>
            Change Password
          </h3>

          <div style={{ marginBottom: "15px" }}>
            <label style={{ color: colors.textLight }}>
              <FiLock /> Current Password
            </label>
            <input
              type="password"
              name="currentPassword"
              onChange={handlePasswordChange}
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label style={{ color: colors.textLight }}>
              <FiLock /> New Password
            </label>
            <input
              type="password"
              name="newPassword"
              onChange={handlePasswordChange}
              style={inputStyle}
            />
          </div>

          <button
            style={{
              marginTop: "10px",
              padding: "10px 18px",
              background: colors.secondary,
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              color: "#fff",
            }}
          >
            Update Password
          </button>
        </div>
      </div>
    </div>
  );
};

const inputStyle = {
  width: "100%",
  padding: "10px",
  marginTop: "5px",
  borderRadius: "8px",
  border: "1px solid #E5E7EB",
  background: "#F9FAFB",
  color: "#0F0E0E",
  fontSize: "14px",
};

export default AdminProfile;