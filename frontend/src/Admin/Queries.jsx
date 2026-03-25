import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiBell, FiSearch, FiMessageSquare } from "react-icons/fi";
import logo from "../assets/sample.png";

const Queries = () => {
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);
  const [queries, setQueries] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("All");

  const colors = {
    primary: "#0F0E0E",
    secondary: "#1D546D",
    accent: "#5F9598",
    bg: "#F4F7FA",
    textLight: "#6B7280",
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch("http://localhost:8080/api/contact/all")
      .then((res) => res.ok ? res.json() : [])
      .then((data) => setQueries(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Failed to fetch queries:", err));
  }, []);

  const roleColor = (role) => {
    switch (role) {
      case "Alumni":  return { bg: "#3B82F620", color: "#3B82F6" };
      case "Faculty": return { bg: "#8B5CF620", color: "#8B5CF6" };
      case "Student": return { bg: "#10B98120", color: "#10B981" };
      case "Admin":   return { bg: "#F59E0B20", color: "#F59E0B" };
      default:        return { bg: "#E5E7EB",   color: "#6B7280" };
    }
  };

  const filtered = queries.filter((q) => {
    const matchSearch =
      q.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchRole = filterRole === "All" || q.role === filterRole;
    return matchSearch && matchRole;
  });

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "Segoe UI, sans-serif" }}>

      {/* Logout Modal */}
      <AnimatePresence>
        {showLogout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.45)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.2 }}
              style={{ background: "#FFFFFF", padding: "28px 30px", borderRadius: "12px", width: "340px", textAlign: "center", boxShadow: "0 14px 35px rgba(6,30,41,0.15)", border: "1px solid #E5E7EB" }}>
              <div style={{ width: "50px", height: "50px", borderRadius: "12px", background: "#F3F4F4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "20px", color: "#041822", fontWeight: "600" }}>⎋</div>
              <h3 style={{ color: "#041822", marginBottom: "6px", fontSize: "18px", fontWeight: "600" }}>Confirm Logout</h3>
              <p style={{ fontSize: "13.5px", color: "#6B7280", marginBottom: "24px", lineHeight: "1.6" }}>You are about to logout from the Admin Dashboard. Please confirm to continue.</p>
              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => setShowLogout(false)} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "1px solid #E5E7EB", background: "#ffffff", color: "#041822", fontWeight: "500", cursor: "pointer" }}>Cancel</button>
                <button onClick={() => navigate("/login")} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "none", backgroundColor: "#1D546D", color: "white", fontWeight: "600", cursor: "pointer" }}>Logout</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header style={{ background: colors.primary, height: "64px", display: "flex", justifyContent: "space-between", alignItems: "center", color: "#fff", padding: "0 30px" }}>
        <img src={logo} alt="GradLink" style={{ height: 45, cursor: "pointer" }} onClick={() => navigate("/admin-dashboard")} />
        <div style={{ display: "flex", alignItems: "center", gap: "25px", fontSize: "14px" }}>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/manage-alumni")}>Alumni</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/manage-faculty")}>Faculty</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/manage-students")}>Students</span>
          <span style={{ cursor: "pointer", color: colors.accent, fontWeight: "600" }} onClick={() => navigate("/admin/queries")}>Queries</span>
          <FiBell size={22} />
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ cursor: "pointer" }} onClick={() => setShowLogout(true)}>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </div>
      </header>

      {/* Content */}
      <div style={{ padding: "30px 40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
          <FiMessageSquare size={22} color={colors.secondary} />
          <h2 style={{ color: colors.primary, margin: 0 }}>Contact Queries</h2>
        </div>
        <p style={{ color: colors.textLight, marginBottom: "25px" }}>All inquiries submitted through the Contact page</p>

        <div style={{ background: "#fff", borderRadius: "16px", padding: "25px", boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>

          {/* Filters */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
            <div style={{ position: "relative", width: "300px" }}>
              <FiSearch style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: colors.textLight }} />
              <input
                type="text"
                placeholder="Search by name, email or message..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: "100%", padding: "10px 10px 10px 40px", borderRadius: "8px", border: "1px solid #E5E7EB", fontSize: "14px", boxSizing: "border-box" }}
              />
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              {["All", "Alumni", "Faculty", "Student", "Admin"].map((role) => (
                <button
                  key={role}
                  onClick={() => setFilterRole(role)}
                  style={{
                    padding: "7px 16px", borderRadius: "20px", border: "1px solid #E5E7EB", cursor: "pointer", fontSize: "13px", fontWeight: "500",
                    background: filterRole === role ? colors.secondary : "#fff",
                    color: filterRole === role ? "#fff" : colors.textLight,
                  }}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Summary count */}
          <p style={{ fontSize: "13px", color: colors.textLight, marginBottom: "16px" }}>
            Showing {filtered.length} of {queries.length} queries
          </p>

          {/* Table */}
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #E5E7EB" }}>
                {["#", "Name", "Email", "Role", "Message", "Submitted At"].map((h) => (
                  <th key={h} style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600", fontSize: "14px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: "40px", textAlign: "center", color: colors.textLight }}>No queries found.</td>
                </tr>
              ) : (
                filtered.map((q, i) => {
                  const rc = roleColor(q.role);
                  return (
                    <tr key={q.id} style={{ borderBottom: "1px solid #E5E7EB" }}>
                      <td style={{ padding: "12px", color: colors.textLight, fontSize: "13px" }}>{i + 1}</td>
                      <td style={{ padding: "12px", fontWeight: "500" }}>{q.name}</td>
                      <td style={{ padding: "12px", color: colors.textLight, fontSize: "13px" }}>{q.email}</td>
                      <td style={{ padding: "12px" }}>
                        <span style={{ padding: "4px 12px", borderRadius: "12px", fontSize: "12px", fontWeight: "600", background: rc.bg, color: rc.color }}>
                          {q.role}
                        </span>
                      </td>
                      <td style={{ padding: "12px", maxWidth: "320px", fontSize: "13px", color: "#374151", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{q.message}</td>
                      <td style={{ padding: "12px", color: colors.textLight, fontSize: "13px", whiteSpace: "nowrap" }}>
                        {q.submittedAt ? new Date(q.submittedAt).toLocaleString() : "—"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Queries;
