import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiUser, FiMail, FiLock } from "react-icons/fi";
import AdminHeader from "./AdminHeader";

const AdminProfile = () => {
  const navigate = useNavigate();
  const [editMode, setEditMode] = useState(false);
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
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "Segoe UI, sans-serif" }}>
      <AdminHeader />

      <div style={{ background: "#fff", borderBottom: "1px solid #E5E7EB", padding: "14px 32px", display: "flex", alignItems: "center", gap: 10 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        <span style={{ fontSize: 15, fontWeight: 700, color: "#0F0E0E" }}>Admin Profile</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: "#6B7280" }}>View and update your admin account details</span>
      </div>

      <div style={{ padding: "40px" }}>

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