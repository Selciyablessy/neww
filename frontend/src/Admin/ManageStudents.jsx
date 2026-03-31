import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiEdit, FiTrash2 } from "react-icons/fi";
import AdminHeader from "./AdminHeader";

const ManageStudents = () => {
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8080/api/student")
      .then(res => res.ok ? res.json() : [])
      .then(data => setStudents(Array.isArray(data) ? data : []))
      .catch(err => console.error("Failed to fetch students:", err));
  }, []);

  const colors = {
    primary: "#0F0E0E",
    secondary: "#1D546D",
    accent: "#5F9598",
    bg: "#F4F7FA",
    card: "#FFFFFF",
    textLight: "#6B7280",
  };

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      await fetch(`http://localhost:8080/api/student/${id}`, { method: "DELETE" });
      setStudents(students.filter(s => s.id !== id));
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "Segoe UI, sans-serif" }}>
      <AdminHeader />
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

      <div style={{ background: "#fff", borderBottom: "1px solid #E5E7EB", padding: "14px 32px", display: "flex", alignItems: "center", gap: 10 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        <span style={{ fontSize: 15, fontWeight: 700, color: "#0F0E0E" }}>Manage Students</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: "#6B7280" }}>View and manage all students</span>
      </div>

      <div style={{ padding: "30px 40px" }}>

        <div style={{ background: "#fff", borderRadius: "16px", padding: "25px", boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <div style={{ position: "relative", width: "300px" }}>
              <FiSearch style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: colors.textLight }} />
              <input type="text" placeholder="Search students..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: "100%", padding: "10px 10px 10px 40px", borderRadius: "8px", border: "1px solid #E5E7EB", fontSize: "14px" }} />
            </div>
            <button style={{ padding: "10px 20px", background: colors.secondary, color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>Add Student</button>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #E5E7EB" }}>
                <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Name</th>
                <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Batch</th>
                <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Department</th>
                <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Email</th>
                <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Status</th>
                <th style={{ padding: "12px", textAlign: "center", color: colors.primary, fontWeight: "600" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id} style={{ borderBottom: "1px solid #E5E7EB" }}>
                  <td style={{ padding: "12px" }}>{student.name}</td>
                  <td style={{ padding: "12px" }}>{student.batch}</td>
                  <td style={{ padding: "12px" }}>{student.department}</td>
                  <td style={{ padding: "12px", color: colors.textLight }}>{student.email}</td>
                  <td style={{ padding: "12px" }}>
                    <span style={{ padding: "4px 12px", borderRadius: "12px", fontSize: "12px", fontWeight: "600", background: "#10B98120", color: "#10B981" }}>{student.status}</span>
                  </td>
                  <td style={{ padding: "12px", textAlign: "center" }}>
                    <FiEdit size={18} style={{ cursor: "pointer", marginRight: "10px", color: colors.secondary }} />
                    <FiTrash2 size={18} style={{ cursor: "pointer", color: "#EF4444" }} onClick={() => handleDelete(student.id)} />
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

export default ManageStudents;
