import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiCheck, FiX } from "react-icons/fi";
import AdminHeader from "./AdminHeader";

const UserApprovals = () => {
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);
  const [activeTab, setActiveTab] = useState("pending");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [pendingUsers, setPendingUsers] = useState([]);
  const [approvedUsers, setApprovedUsers] = useState([]);
  const [rejectedUsers, setRejectedUsers] = useState([]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const safeJson = (r) => r.ok ? r.json() : Promise.resolve([]);

        const [aRes, fRes, sRes] = await Promise.all([
          fetch("http://localhost:8080/api/alumni/status/Pending"),
          fetch("http://localhost:8080/api/faculty/status/Pending"),
          fetch("http://localhost:8080/api/student/status/Pending"),
        ]);
        const [a, f, s] = await Promise.all([safeJson(aRes), safeJson(fRes), safeJson(sRes)]);
        setPendingUsers([...a, ...f, ...s]);

        const [aRes2, fRes2, sRes2] = await Promise.all([
          fetch("http://localhost:8080/api/alumni/status/Approved"),
          fetch("http://localhost:8080/api/faculty/status/Approved"),
          fetch("http://localhost:8080/api/student/status/Approved"),
        ]);
        const [a2, f2, s2] = await Promise.all([safeJson(aRes2), safeJson(fRes2), safeJson(sRes2)]);
        setApprovedUsers([...a2, ...f2, ...s2]);

        const [aRes3, fRes3, sRes3] = await Promise.all([
          fetch("http://localhost:8080/api/alumni/status/Rejected"),
          fetch("http://localhost:8080/api/faculty/status/Rejected"),
          fetch("http://localhost:8080/api/student/status/Rejected"),
        ]);
        const [a3, f3, s3] = await Promise.all([safeJson(aRes3), safeJson(fRes3), safeJson(sRes3)]);
        setRejectedUsers([...a3, ...f3, ...s3]);
      } catch (err) { console.error(err); }
    };
    fetchAll();
  }, []);

  const colors = {
    primary: "#0F0E0E",
    secondary: "#1D546D",
    accent: "#5F9598",
    bg: "#F4F7FA",
    card: "#FFFFFF",
    textLight: "#6B7280",
  };

  const handleApprove = async (id, role) => {
    if (window.confirm("Approve this user registration?")) {
      const endpointMap = { Alumni: "alumni", Faculty: "faculty", Student: "student" };
      const res = await fetch(`http://localhost:8080/api/${endpointMap[role]}/${id}/approve`, { method: "PUT" });
      const user = await res.json();
      setPendingUsers(pendingUsers.filter(u => !(u.id === id && u.role === role)));
      setApprovedUsers([...approvedUsers, user]);
    }
  };

  const handleReject = async (id, role) => {
    const reason = prompt("Enter rejection reason:");
    if (reason) {
      const endpointMap = { Alumni: "alumni", Faculty: "faculty", Student: "student" };
      const res = await fetch(`http://localhost:8080/api/${endpointMap[role]}/${id}/reject`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason })
      });
      const user = await res.json();
      setPendingUsers(pendingUsers.filter(u => !(u.id === id && u.role === role)));
      setRejectedUsers([...rejectedUsers, user]);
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
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        <span style={{ fontSize: 15, fontWeight: 700, color: "#0F0E0E" }}>User Approvals</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: "#6B7280" }}>Review and manage Alumni, Faculty and Student registrations</span>
      </div>

      <div style={{ padding: "30px 40px" }}>

        <div style={{ background: "#fff", borderRadius: "16px", padding: "25px", boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>
          <div style={{ display: "flex", gap: "10px", marginBottom: "25px", borderBottom: "2px solid #E5E7EB" }}>
            <button onClick={() => setActiveTab("pending")} style={{ padding: "12px 24px", background: activeTab === "pending" ? colors.secondary : "transparent", color: activeTab === "pending" ? "#fff" : colors.textLight, border: "none", borderRadius: "8px 8px 0 0", cursor: "pointer", fontWeight: "600", fontSize: "14px" }}>Pending ({pendingUsers.length})</button>
            <button onClick={() => setActiveTab("approved")} style={{ padding: "12px 24px", background: activeTab === "approved" ? colors.secondary : "transparent", color: activeTab === "approved" ? "#fff" : colors.textLight, border: "none", borderRadius: "8px 8px 0 0", cursor: "pointer", fontWeight: "600", fontSize: "14px" }}>Approved ({approvedUsers.length})</button>
            <button onClick={() => setActiveTab("rejected")} style={{ padding: "12px 24px", background: activeTab === "rejected" ? colors.secondary : "transparent", color: activeTab === "rejected" ? "#fff" : colors.textLight, border: "none", borderRadius: "8px 8px 0 0", cursor: "pointer", fontWeight: "600", fontSize: "14px" }}>Rejected ({rejectedUsers.length})</button>
          </div>

          {activeTab === "pending" && (
            pendingUsers.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px", color: colors.textLight }}><p>No pending approvals</p></div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #E5E7EB" }}>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Name</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Email</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Role</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Batch</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Department</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Date</th>
                    <th style={{ padding: "12px", textAlign: "center", color: colors.primary, fontWeight: "600" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingUsers.map((user) => (
                    <tr key={user.id} style={{ borderBottom: "1px solid #E5E7EB" }}>
                      <td style={{ padding: "12px" }}>{user.name}</td>
                      <td style={{ padding: "12px", color: colors.textLight }}>{user.email}</td>
                      <td style={{ padding: "12px" }}>
                        <span style={{ padding: "4px 12px", borderRadius: "12px", fontSize: "12px", fontWeight: "600", background: user.role === "Alumni" ? "#0EA5E920" : "#10B98120", color: user.role === "Alumni" ? "#0EA5E9" : "#10B981" }}>{user.role}</span>
                      </td>
                      <td style={{ padding: "12px" }}>{user.batch}</td>
                      <td style={{ padding: "12px" }}>{user.department}</td>
                      <td style={{ padding: "12px", color: colors.textLight, fontSize: "13px" }}>{user.date}</td>
                      <td style={{ padding: "12px", textAlign: "center" }}>
                        <button onClick={() => handleApprove(user.id, user.role)} style={{ padding: "6px 12px", marginRight: "8px", background: "#10B981", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                          <FiCheck size={14} /> Approve
                        </button>
                        <button onClick={() => handleReject(user.id, user.role)} style={{ padding: "6px 12px", background: "#EF4444", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                          <FiX size={14} /> Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}

          {activeTab === "approved" && (
            approvedUsers.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px", color: colors.textLight }}><p>No approved users</p></div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #E5E7EB" }}>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Name</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Email</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Role</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Batch</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Department</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Approved Date</th>
                  </tr>
                </thead>
                <tbody>
                  {approvedUsers.map((user) => (
                    <tr key={user.id} style={{ borderBottom: "1px solid #E5E7EB" }}>
                      <td style={{ padding: "12px" }}>{user.name}</td>
                      <td style={{ padding: "12px", color: colors.textLight }}>{user.email}</td>
                      <td style={{ padding: "12px" }}>
                        <span style={{ padding: "4px 12px", borderRadius: "12px", fontSize: "12px", fontWeight: "600", background: user.role === "Alumni" ? "#0EA5E920" : "#10B98120", color: user.role === "Alumni" ? "#0EA5E9" : "#10B981" }}>{user.role}</span>
                      </td>
                      <td style={{ padding: "12px" }}>{user.batch}</td>
                      <td style={{ padding: "12px" }}>{user.department}</td>
                      <td style={{ padding: "12px", color: colors.textLight, fontSize: "13px" }}>{user.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}

          {activeTab === "rejected" && (
            rejectedUsers.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px", color: colors.textLight }}><p>No rejected users</p></div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #E5E7EB" }}>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Name</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Email</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Role</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Batch</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Department</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Rejected Date</th>
                    <th style={{ padding: "12px", textAlign: "left", color: colors.primary, fontWeight: "600" }}>Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {rejectedUsers.map((user) => (
                    <tr key={user.id} style={{ borderBottom: "1px solid #E5E7EB" }}>
                      <td style={{ padding: "12px" }}>{user.name}</td>
                      <td style={{ padding: "12px", color: colors.textLight }}>{user.email}</td>
                      <td style={{ padding: "12px" }}>
                        <span style={{ padding: "4px 12px", borderRadius: "12px", fontSize: "12px", fontWeight: "600", background: user.role === "Alumni" ? "#0EA5E920" : "#10B98120", color: user.role === "Alumni" ? "#0EA5E9" : "#10B981" }}>{user.role}</span>
                      </td>
                      <td style={{ padding: "12px" }}>{user.batch}</td>
                      <td style={{ padding: "12px" }}>{user.department}</td>
                      <td style={{ padding: "12px", color: colors.textLight, fontSize: "13px" }}>{user.date}</td>
                      <td style={{ padding: "12px", color: "#EF4444", fontSize: "13px" }}>{user.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default UserApprovals;
