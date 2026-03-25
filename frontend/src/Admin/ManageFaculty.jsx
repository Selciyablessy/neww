import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiBell, FiSearch, FiCheck, FiX, FiTrash2, FiUserPlus } from "react-icons/fi";
import logo from "../assets/sample.png";

const ManageFaculty = () => {
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);
  const [notifications] = useState(7);
  const [searchTerm, setSearchTerm] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [mentorModal, setMentorModal] = useState(null); // faculty being assigned
  const [deptStudents, setDeptStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [assigning, setAssigning] = useState({});

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [faculty, setFaculty] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8080/api/faculty")
      .then(res => res.ok ? res.json() : [])
      .then(data => setFaculty(Array.isArray(data) ? data : []))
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

  const filteredFaculty = faculty.filter(f => {
    const matchSearch = f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchDept = deptFilter === "All" || f.department === deptFilter;
    return matchSearch && matchDept;
  });

  const departments = ["All", ...new Set(faculty.map(f => f.department).filter(Boolean))];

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

  const openMentorModal = async (fac) => {
    setMentorModal(fac);
    setDeptStudents([]);
    if (!fac.department) return;
    setLoadingStudents(true);
    try {
      const res = await fetch(`http://localhost:8080/api/student/department/${fac.department}`);
      const data = await res.json();
      setDeptStudents(Array.isArray(data) ? data : []);
    } catch (_) {}
    setLoadingStudents(false);
  };

  const handleAssign = async (student) => {
    setAssigning((p) => ({ ...p, [student.id]: true }));
    try {
      const res = await fetch(`http://localhost:8080/api/student/${student.id}/assign-mentor`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mentorId: mentorModal.id, mentorName: mentorModal.name }),
      });
      const updated = await res.json();
      setDeptStudents((p) => p.map((s) => s.id === updated.id ? updated : s));
    } catch (_) {}
    setAssigning((p) => ({ ...p, [student.id]: false }));
  };

  const handleRemoveMentor = async (student) => {
    setAssigning((p) => ({ ...p, [student.id]: true }));
    try {
      await fetch(`http://localhost:8080/api/student/${student.id}/remove-mentor`, { method: "PATCH" });
      setDeptStudents((p) => p.map((s) => s.id === student.id ? { ...s, mentorId: null, mentorName: null } : s));
    } catch (_) {}
    setAssigning((p) => ({ ...p, [student.id]: false }));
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
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", gap: "12px", flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: "12px", flex: 1 }}>
              <div style={{ position: "relative", flex: "1 1 280px" }}>
                <FiSearch style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: colors.textLight }} />
                <input type="text" placeholder="Search faculty..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ width: "100%", padding: "10px 10px 10px 40px", borderRadius: "8px", border: "1px solid #E5E7EB", fontSize: "14px", boxSizing: "border-box" }} />
              </div>
              <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}
                style={{ padding: "10px 14px", borderRadius: "8px", border: "1px solid #E5E7EB", background: "#fff", cursor: "pointer", fontSize: "14px", minWidth: "160px" }}>
                {departments.map((d, i) => <option key={i} value={d}>{d === "All" ? "All Departments" : d}</option>)}
              </select>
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
                    <button onClick={() => openMentorModal(fac)} style={{ padding: "5px 10px", marginRight: "6px", background: "#1D546D", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "12px", fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                      <FiUserPlus size={13} /> Assign Mentor
                    </button>
                    <FiTrash2 size={18} style={{ cursor: "pointer", color: "#EF4444", verticalAlign: "middle" }} onClick={() => handleDelete(fac.id)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* ASSIGN MENTOR MODAL */}
      {mentorModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 600, maxHeight: "85vh", display: "flex", flexDirection: "column", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 24px", borderBottom: "1px solid #E5E7EB" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 17, color: "#041822", fontWeight: 700 }}>Assign Mentor</h2>
                <p style={{ margin: "3px 0 0", fontSize: 12, color: "#6B7280" }}>
                  Faculty: <strong>{mentorModal.name}</strong> &nbsp;|&nbsp; Dept: <strong>{mentorModal.department || "—"}</strong>
                </p>
              </div>
              <button onClick={() => setMentorModal(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#6B7280" }}><FiX size={20} /></button>
            </div>

            <div style={{ overflowY: "auto", flex: 1 }}>
              {loadingStudents ? (
                <p style={{ padding: 40, textAlign: "center", color: "#94A3B8" }}>Loading students...</p>
              ) : deptStudents.length === 0 ? (
                <p style={{ padding: 40, textAlign: "center", color: "#94A3B8" }}>No students found in {mentorModal.department} department.</p>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: "#F8FAFC" }}>
                      {["Name", "Reg. No", "Year", "Current Mentor", "Action"].map((h) => (
                        <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontWeight: 600, color: "#1D546D", whiteSpace: "nowrap" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {deptStudents.map((s, i) => (
                      <tr key={s.id} style={{ borderTop: "1px solid #F1F5F9", background: i % 2 === 0 ? "#fff" : "#FAFBFC" }}>
                        <td style={{ padding: "10px 16px", fontWeight: 600, color: "#041822" }}>{s.name}</td>
                        <td style={{ padding: "10px 16px", color: "#475569" }}>{s.registerNumber || "—"}</td>
                        <td style={{ padding: "10px 16px", color: "#475569" }}>{s.year || "—"}</td>
                        <td style={{ padding: "10px 16px" }}>
                          {s.mentorName ? (
                            <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 20, background: "#DCFCE7", color: "#16A34A", fontWeight: 600 }}>{s.mentorName}</span>
                          ) : (
                            <span style={{ fontSize: 11, color: "#94A3B8" }}>Not assigned</span>
                          )}
                        </td>
                        <td style={{ padding: "10px 16px" }}>
                          {s.mentorId === mentorModal.id ? (
                            <button onClick={() => handleRemoveMentor(s)} disabled={assigning[s.id]}
                              style={{ padding: "5px 12px", borderRadius: 6, border: "none", background: "#FEE2E2", color: "#DC2626", fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
                              {assigning[s.id] ? "..." : "Remove"}
                            </button>
                          ) : (
                            <button onClick={() => handleAssign(s)} disabled={assigning[s.id]}
                              style={{ padding: "5px 12px", borderRadius: 6, border: "none", background: "#1D546D", color: "#fff", fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
                              {assigning[s.id] ? "..." : "Assign"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div style={{ padding: "14px 24px", borderTop: "1px solid #E5E7EB", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 13, color: "#6B7280" }}>{deptStudents.filter(s => s.mentorId === mentorModal.id).length} student(s) assigned to this mentor</span>
              <button onClick={() => setMentorModal(null)} style={{ padding: "9px 22px", borderRadius: 8, border: "none", background: "#1D546D", color: "#fff", fontWeight: 600, cursor: "pointer" }}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageFaculty;
