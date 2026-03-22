import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiBell, FiSearch, FiCheck, FiX, FiTrash2 } from "react-icons/fi";
import logo from "../assets/sample.png";

const ManageFaculty = () => {
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);
  const [notifications] = useState(7);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [faculty, setFaculty] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8080/api/faculty")
      .then(res => res.json())
      .then(data => setFaculty(data))
      .catch(err => console.error("Failed to fetch faculty:", err));
  }, []);

  const colors = {
    primary: "#0F0E0E",
    secondary: "#1D546D",
    accent: "#5F9598",
    bg: "#F4F7FA",
    card: "#FFFFFF",
    textLight: "#6B7280",
  };

  const filteredFaculty = faculty.filter(f =>
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleApprove = async (id) => {
    await fetch(`http://localhost:8080/api/faculty/${id}/approve`, { method: "PUT" });
    setFaculty(faculty.map(f => f.id === id ? { ...f, status: "Approved" } : f));
  };

  const handleReject = async (id) => {
    const reason = prompt("Enter rejection reason:");
    if (reason) {
      await fetch(`http://localhost:8080/api/faculty/${id}/reject`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason })
      });
      setFaculty(faculty.map(f => f.id === id ? { ...f, status: "Rejected" } : f));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this faculty member?")) {
      await fetch(`http://localhost:8080/api/faculty/${id}`, { method: "DELETE" });
      setFaculty(faculty.filter(f => f.id !== id));
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "Segoe UI, sans-serif" }}>
      <AnimatePresence>
        {showLogout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.45)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.2 }} style={{ background: "#FFFFFF", padding: "28px 30px", borderRadius: "12px", width: "340px", textAlign: "center", boxShadow: "0 14px 35px rgba(6,30,41,0.15)", border: "1px solid #E5E7EB" }}>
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

      <header style={{ background: colors.primary, height: "64px", display: "flex", justifyContent: "space-between", alignItems: "center", color: "#fff", padding: "0 30px" }}>
        <img src={logo} alt="GradLink" style={{ height: 45, cursor: "pointer" }} onClick={() => navigate("/admin-dashboard")} />
        <div style={{ display: "flex", alignItems: "center", gap: "25px" }}>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/manage-alumni")}>Alumni</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/manage-faculty")}>Faculty</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/manage-students")}>Students</span>
          <div style={{ position: "relative" }}>
            <FiBell size={22} />
            <span style={{ position: "absolute", top: "-8px", right: "-10px", background: "red", borderRadius: "50%", padding: "2px 6px", fontSize: "10px" }}>{notifications}</span>
          </div>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ cursor: "pointer" }} onClick={() => setShowLogout(true)}>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </div>
      </header>

      <div style={{ padding: "30px 40px" }}>
        <h2 style={{ color: colors.primary, marginBottom: "10px" }}>Manage Faculty</h2>
        <p style={{ color: colors.textLight, marginBottom: "25px" }}>View and manage all faculty members</p>

        <div style={{ background: "#fff", borderRadius: "16px", padding: "25px", boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <div style={{ position: "relative", width: "300px" }}>
              <FiSearch style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: colors.textLight }} />
              <input type="text" placeholder="Search faculty..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: "100%", padding: "10px 10px 10px 40px", borderRadius: "8px", border: "1px solid #E5E7EB", fontSize: "14px" }} />
            </div>
            <button style={{ padding: "10px 20px", background: colors.secondary, color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>Add Faculty</button>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #E5E7EB" }}>
                <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Name</th>
                <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Department</th>
                <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Email</th>
                <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Phone</th>
                <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Status</th>
                <th style={{ padding: "12px", textAlign: "center", color: colors.primary, fontWeight: "600" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredFaculty.map((fac) => (
                <tr key={fac.id} style={{ borderBottom: "1px solid #E5E7EB" }}>
                  <td style={{ padding: "12px" }}>{fac.name}</td>
                  <td style={{ padding: "12px" }}>{fac.department}</td>
                  <td style={{ padding: "12px", color: colors.textLight }}>{fac.email}</td>
                  <td style={{ padding: "12px", color: colors.textLight }}>{fac.phone}</td>
                  <td style={{ padding: "12px" }}>
                    <span style={{ padding: "4px 12px", borderRadius: "12px", fontSize: "12px", fontWeight: "600",
                      background: fac.status === "Approved" ? "#10B98120" : fac.status === "Rejected" ? "#EF444420" : "#F59E0B20",
                      color: fac.status === "Approved" ? "#10B981" : fac.status === "Rejected" ? "#EF4444" : "#F59E0B"
                    }}>{fac.status}</span>
                  </td>
                  <td style={{ padding: "12px", textAlign: "center" }}>
                    {fac.status !== "Approved" && (
                      <button onClick={() => handleApprove(fac.id)} style={{ padding: "5px 10px", marginRight: "6px", background: "#10B981", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <FiCheck size={13} /> Approve
                      </button>
                    )}
                    {fac.status !== "Rejected" && (
                      <button onClick={() => handleReject(fac.id)} style={{ padding: "5px 10px", marginRight: "6px", background: "#F59E0B", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <FiX size={13} /> Reject
                      </button>
                    )}
                    <FiTrash2 size={18} style={{ cursor: "pointer", color: "#EF4444", verticalAlign: "middle" }} onClick={() => handleDelete(fac.id)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageFaculty;
