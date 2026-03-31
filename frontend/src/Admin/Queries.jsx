import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiMessageSquare } from "react-icons/fi";
import AdminHeader from "./AdminHeader";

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
      <AdminHeader />

      <div style={{ background: "#fff", borderBottom: "1px solid #E5E7EB", padding: "14px 32px", display: "flex", alignItems: "center", gap: 10 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        <span style={{ fontSize: 15, fontWeight: 700, color: "#0F0E0E" }}>Contact Queries</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: "#6B7280" }}>All inquiries submitted through the Contact page</span>
      </div>

      {/* Content */}
      <div style={{ padding: "30px 40px" }}>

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
              {["All", "Alumni", "Faculty", "Student"].map((role) => (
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
