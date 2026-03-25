import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiUser, FiMail, FiLock } from "react-icons/fi";
import logo from "../assets/sample.png";

const AdminProfile = () => {
  const navigate = useNavigate();
  const [editMode, setEditMode] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const admin = JSON.parse(localStorage.getItem("user") || "{}");

  const [adminData, setAdminData] = useState({
    name: admin.name || "",
    email: admin.email || "",
  });

  const [passwordData, setPasswordData] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [saving, setSaving] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`http://localhost:8080/api/auth/admin/${admin.id}/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: adminData.name, email: adminData.email }),
      });
      if (!res.ok) throw new Error(await res.text());
      const updated = await res.json();
      localStorage.setItem("user", JSON.stringify({ ...admin, ...updated }));
      setEditMode(false);
    } catch (e) { alert(e.message || "Failed to save"); }
    setSaving(false);
  };

  const handlePasswordChange = async () => {
    setPwError(""); setPwSuccess("");
    if (!passwordData.currentPassword || !passwordData.newPassword) { setPwError("All fields required."); return; }
    if (passwordData.newPassword !== passwordData.confirmPassword) { setPwError("New passwords do not match."); return; }
    setPwSaving(true);
    try {
      const res = await fetch(`http://localhost:8080/api/auth/admin/${admin.id}/password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: passwordData.currentPassword, newPassword: passwordData.newPassword }),
      });
      if (!res.ok) throw new Error(await res.text());
      setPwSuccess("Password updated successfully!");
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (e) { setPwError(e.message || "Failed to update password"); }
    setPwSaving(false);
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
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ cursor: "pointer" }} onClick={() => setShowLogout(true)}>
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
              <label style={{ color: colors.textLight }}><FiUser /> Name</label>
              <input type="text" name="name" value={adminData.name} disabled={!editMode}
                onChange={(e) => setAdminData({ ...adminData, name: e.target.value })} style={inputStyle} />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ color: colors.textLight }}><FiMail /> Email</label>
              <input type="email" name="email" value={adminData.email} disabled={!editMode}
                onChange={(e) => setAdminData({ ...adminData, email: e.target.value })} style={inputStyle} />
            </div>

            {editMode && (
              <button onClick={handleSave} disabled={saving}
                style={{ marginTop: "15px", padding: "10px 18px", background: saving ? "#9CA3AF" : colors.secondary, border: "none", borderRadius: "8px", cursor: saving ? "not-allowed" : "pointer", fontWeight: "600", color: "#fff" }}>
                {saving ? "Saving..." : "Save Changes"}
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
            <label style={{ color: colors.textLight }}><FiLock /> Current Password</label>
            <input type="password" value={passwordData.currentPassword}
              onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })} style={inputStyle} />
          </div>
          <div style={{ marginBottom: "15px" }}>
            <label style={{ color: colors.textLight }}><FiLock /> New Password</label>
            <input type="password" value={passwordData.newPassword}
              onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })} style={inputStyle} />
          </div>
          <div style={{ marginBottom: "15px" }}>
            <label style={{ color: colors.textLight }}><FiLock /> Confirm New Password</label>
            <input type="password" value={passwordData.confirmPassword}
              onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} style={inputStyle} />
          </div>
          {pwError && <p style={{ color: "#EF4444", fontSize: "13px", marginBottom: "10px" }}>⚠️ {pwError}</p>}
          {pwSuccess && <p style={{ color: "#10B981", fontSize: "13px", marginBottom: "10px" }}>✓ {pwSuccess}</p>}
          <button onClick={handlePasswordChange} disabled={pwSaving}
            style={{ marginTop: "10px", padding: "10px 18px", background: pwSaving ? "#9CA3AF" : colors.secondary, border: "none", borderRadius: "8px", cursor: pwSaving ? "not-allowed" : "pointer", fontWeight: "600", color: "#fff" }}>
            {pwSaving ? "Updating..." : "Update Password"}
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