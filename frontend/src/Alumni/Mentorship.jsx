/*import React, { useState } from "react";
import "./Mentorship.css";

function Mentorship() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [requests, setRequests] = useState([
    {
      id: 1,
      student: "Arjun Kumar",
      department: "CSE",
      message: "Need guidance in Data Science.",
      status: "Pending",
    },
    {
      id: 2,
      student: "Priya Sharma",
      department: "IT",
      message: "Help with AWS certification.",
      status: "Accepted",
    },
    {
      id: 3,
      student: "Rohit Das",
      department: "ECE",
      message: "Interested in Software Development.",
      status: "Rejected",
    },
  ]);

  const updateStatus = (id, newStatus) => {
    const updated = requests.map((req) =>
      req.id === id ? { ...req, status: newStatus } : req
    );
    setRequests(updated);
  };

  // Apply Search + Filter
  const filteredRequests = requests.filter((req) => {
    const matchesSearch = req.student
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "All" || req.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="mentorship-container">
      <h2>Mentorship Requests</h2>

     
      <div className="filter-section">
        <input
          type="text"
          placeholder="Search by student name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="All">All</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      <div className="mentorship-table">
        {filteredRequests.length === 0 ? (
          <p>No mentorship requests found.</p>
        ) : (
          filteredRequests.map((req) => (
            <div key={req.id} className="mentorship-card">
              <div className="mentorship-info">
                <h3>{req.student}</h3>
                <p><strong>Department:</strong> {req.department}</p>
                <p><strong>Message:</strong> {req.message}</p>
                <span className={`status ${req.status.toLowerCase()}`}>
                  {req.status}
                </span>
              </div>

              {req.status === "Pending" && (
                <div className="mentorship-actions">
                  <button
                    className="accept-btn"
                    onClick={() => updateStatus(req.id, "Accepted")}
                  >
                    Accept
                  </button>
                  <button
                    className="reject-btn"
                    onClick={() => updateStatus(req.id, "Rejected")}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Mentorship;*/
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Avatar } from "@mui/material";
import AlumniHeader from "./AlumniHeader";
import "./Mentorship.css";

const Mentorship = () => {
  const navigate = useNavigate();
  const loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");
  const alumniId = loggedInUser.id;
  const [showLogout, setShowLogout] = useState(false);
  const [requests, setRequests] = useState([]);
  const [notifCount, setNotifCount] = useState(0);
  const [sessions, setSessions] = useState([]);
  const [chatCounts, setChatCounts] = useState({}); // requestId -> message count
  const [scheduleModal, setScheduleModal] = useState(null);
  const [scheduleForm, setScheduleForm] = useState({ date: "", time: "", agenda: "", meetLink: "" });
  const [scheduling, setScheduling] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [completedPage, setCompletedPage] = useState(1);
  const [sort, setSort] = useState("newest");
  const COMPLETED_PER_PAGE = 5;

  const sortFn = (a, b) => sort === "newest"
    ? new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    : new Date(a.createdAt || 0) - new Date(b.createdAt || 0);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!alumniId) return;
    fetch(`http://localhost:8080/api/notifications/${alumniId}/count`)
      .then((r) => r.ok ? r.json() : { count: 0 })
      .then((d) => setNotifCount(d.count || 0))
      .catch(() => {});
    fetch(`http://localhost:8080/api/mentorship/alumni/${alumniId}`)
      .then((r) => r.ok ? r.json() : [])
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setRequests(list);
        // Fetch chat counts for each accepted request
        const accepted = list.filter(r => r.status === "Accepted");
        accepted.forEach(req => {
          fetch(`http://localhost:8080/api/chat/alumni-conversation?alumniId=${alumniId}&userId=${req.studentId}&userRole=Student`)
            .then(r => r.ok ? r.json() : [])
            .then(msgs => setChatCounts(prev => ({ ...prev, [req.id]: Array.isArray(msgs) ? msgs.length : 0 })))
            .catch(() => {});
        });
      })
      .catch(() => {});
    fetch(`http://localhost:8080/api/mentorship-sessions/alumni/${alumniId}`)
      .then((r) => r.ok ? r.json() : [])
      .then((data) => setSessions(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const pending = [...requests.filter((r) => r.status === "PendingAlumni")].sort(sortFn);
  const accepted = [...requests.filter((r) => r.status === "Accepted")].sort(sortFn);
  const completed = [...requests.filter((r) => r.status === "Completed")].sort(sortFn);

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`http://localhost:8080/api/mentorship/${id}/${status.toLowerCase()}`, {
        method: "PATCH",
      });
      if (!res.ok) throw new Error(await res.text());
      const updated = await res.json();
      setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } catch (err) {
      alert("Action failed: " + (err.message || "Unknown error"));
    }
  };



  return (
    <>
      {/* ===== LOGOUT MODAL ===== */}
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
                You are about to logout from the Alumni Dashboard.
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
                  onClick={() => { localStorage.clear(); navigate("/login"); }}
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

      <AlumniHeader />

      {/* Page Header */}
      <div style={{ background: "#fff", borderBottom: "1px solid #E5E7EB", padding: "14px 32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          <span style={{ fontSize: 15, fontWeight: 700, color: "#041822" }}>Mentorship</span>
          <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
          <span style={{ fontSize: 12, color: "#6B7280" }}>Manage student requests, schedule sessions and track mentorship progress</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ display: "flex", gap: 6 }}>
            {[{ key: "newest", label: "Newest First" }, { key: "oldest", label: "Oldest First" }].map(s => (
              <button key={s.key} onClick={() => setSort(s.key)}
                style={{ padding: "7px 14px", borderRadius: 8, border: `1px solid ${sort === s.key ? "#1D546D" : "#E5E7EB"}`, background: sort === s.key ? "#1D546D" : "#fff", color: sort === s.key ? "#fff" : "#374151", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                {s.label}
              </button>
            ))}
          </div>
          <button onClick={() => navigate("/alumni/mentoring-session")}
            style={{ padding: "8px 18px", background: "#5F9598", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "13px", display: "flex", alignItems: "center", gap: 7 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            Manage All Sessions
          </button>
        </div>
      </div>

      <div className="mentorship-container">

      <h2 className="section-title">Student Requests</h2>
      <div className="list">
        {pending.length === 0 && <p>No pending requests.</p>}
        {pending.map((req) => (
          <div key={req.id} className="list-item">
            <div>
              <strong style={{ fontSize: "16px", color: "#041822" }}>{req.studentName}</strong>
              <p className="request-topic">{req.topic}</p>
              <p className="request-message">{req.message}</p>
              {req.skillsNeeded && <p style={{ fontSize: "12px", color: "#5F9598", margin: "4px 0 0" }}>Skills needed: {req.skillsNeeded}</p>}
              {req.studentDepartment && <p style={{ fontSize: "12px", color: "#6B7280", margin: "2px 0 0" }}>Dept: {req.studentDepartment}</p>}
            </div>
            <div className="action-buttons">
              <button className="success-btn" onClick={() => updateStatus(req.id, "accept")}>✓ Accept</button>
              <button className="secondary-btn" onClick={() => updateStatus(req.id, "reject")}>✕ Decline</button>
            </div>
          </div>
        ))}
      </div>

      {/* ---------- ACTIVE SESSIONS ---------- */}
      <h2 className="section-title">Active Mentorship Sessions</h2>
      <div className="list">
        {accepted.map((req) => {
          const reqSessions = sessions.filter(s => s.mentorshipRequestId === req.id);
          return (
            <div key={req.id} className="list-item" style={{ flexDirection: "column", alignItems: "stretch", gap: "12px" }}>
              {/* Student info row */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <strong style={{ fontSize: "16px", color: "#041822" }}>{req.studentName}</strong>
                  <p className="request-topic">{req.topic}</p>
                  <p className="request-message">{req.message}</p>
                  {req.skillsNeeded && <p style={{ fontSize: "12px", color: "#5F9598", margin: "4px 0 0" }}>Skills: {req.skillsNeeded}</p>}
                </div>
                <div className="action-buttons">
                  <button className="primary-btn"
                    onClick={() => navigate(`/alumni-inbox?connectWith=${req.studentId}&role=Student`)}>
                    💬 Chat with Student
                  </button>
                  {(chatCounts[req.id] || 0) > 0 ? (
                    <button className="primary-btn"
                      style={{ background: "#8B5CF6" }}
                      onClick={() => { setScheduleModal(req); setScheduleForm({ date: "", time: "", agenda: "", meetLink: "" }); }}>
                      📅 Schedule Meeting
                    </button>
                  ) : (
                    <div style={{ fontSize: "12px", color: "#F59E0B", fontWeight: 500, padding: "6px 10px", background: "#FEF3C7", borderRadius: "8px", border: "1px solid #FCD34D" }}>
                      💬 Chat first to unlock scheduling
                    </div>
                  )}
                  <button className="secondary-btn" onClick={() => updateStatus(req.id, "complete")}>
                    ✓ Mark Complete
                  </button>
                </div>
              </div>

              {/* Scheduled sessions */}
              {reqSessions.length > 0 && (
                <div style={{ borderTop: "1px solid #E5E7EB", paddingTop: "12px" }}>
                  <p style={{ fontSize: "13px", fontWeight: 600, color: "#374151", margin: "0 0 8px" }}>📅 Scheduled Sessions</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {reqSessions.map(s => (
                      <div key={s.id} style={{ background: "#F5F3FF", border: "1px solid #DDD6FE", borderRadius: "8px", padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <p style={{ margin: 0, fontWeight: 600, fontSize: "14px", color: "#5B21B6" }}>
                            {new Date(s.scheduledAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                          </p>
                          {s.agenda && <p style={{ margin: "3px 0 0", fontSize: "13px", color: "#6B7280" }}>{s.agenda}</p>}
                          {s.meetLink && (
                            <a href={s.meetLink} target="_blank" rel="noreferrer"
                              style={{ fontSize: "13px", color: "#1D546D", fontWeight: 600, textDecoration: "none", display: "inline-block", marginTop: "4px" }}>
                              🔗 Join Meeting →
                            </a>
                          )}
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                          <span style={{
                            fontSize: "12px", fontWeight: 600, padding: "4px 12px", borderRadius: "20px",
                            background: s.status === "Scheduled" ? "#EDE9FE" : s.status === "Completed" ? "#DCFCE7" : "#FEE2E2",
                            color: s.status === "Scheduled" ? "#7C3AED" : s.status === "Completed" ? "#16a34a" : "#DC2626",
                          }}>{s.status}</span>
                          {s.status === "Scheduled" && (
                            <button
                              onClick={() => {
                                setRescheduleTarget({ session: s, req });
                                setScheduleForm({
                                  date: s.scheduledAt ? s.scheduledAt.slice(0, 10) : "",
                                  time: s.scheduledAt ? s.scheduledAt.slice(11, 16) : "",
                                  agenda: s.agenda || "",
                                  meetLink: s.meetLink || "",
                                });
                              }}
                              style={{ padding: "5px 12px", background: "#FEF3C7", color: "#92400E", border: "1px solid #FDE68A", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "12px" }}>
                              ↺ Reschedule
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {reqSessions.length === 0 && (
                <p style={{ fontSize: "13px", color: "#9CA3AF", margin: 0, fontStyle: "italic" }}>No sessions scheduled yet — waiting for student to schedule.</p>
              )}
            </div>
          );
        })}
      </div>

      {/* ---------- COMPLETED ---------- */}
      <h2 className="section-title">Completed Sessions</h2>
      <div className="list">
        {completed.length === 0 && <p>No completed sessions yet.</p>}
        {completed.slice((completedPage - 1) * 5, completedPage * 5).map((req) => {
          const reqSessions = sessions.filter(s => s.mentorshipRequestId === req.id);
          return (
            <div key={req.id} className="list-item" style={{ flexDirection: "column", alignItems: "stretch", gap: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <strong style={{ fontSize: "16px", color: "#041822" }}>{req.studentName}</strong>
                  <p className="request-topic">{req.topic}</p>
                </div>
                <span style={{ fontSize: "12px", fontWeight: 600, color: "#16a34a", background: "#dcfce7", padding: "5px 14px", borderRadius: "20px", whiteSpace: "nowrap" }}>✓ Completed</span>
              </div>
              {reqSessions.length > 0 && (
                <div style={{ borderTop: "1px solid #E5E7EB", paddingTop: "10px", display: "flex", flexDirection: "column", gap: "6px" }}>
                  {reqSessions.map(s => (
                    <div key={s.id} style={{ fontSize: "13px", color: "#6B7280" }}>
                      📅 {new Date(s.scheduledAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                      {s.agenda && ` — ${s.agenda}`}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Completed Pagination */}
      {Math.ceil(completed.length / COMPLETED_PER_PAGE) > 1 && (
        <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 6, marginTop: 12 }}>
          <button onClick={() => setCompletedPage(p => Math.max(p - 1, 1))} disabled={completedPage === 1}
            style={{ width: 34, height: 34, borderRadius: 8, border: "1px solid #E5E7EB", background: completedPage === 1 ? "#F8FAFC" : "#fff", cursor: completedPage === 1 ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: completedPage === 1 ? "#CBD5E1" : "#475569" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          {Array.from({ length: Math.ceil(completed.length / COMPLETED_PER_PAGE) }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setCompletedPage(p)}
              style={{ width: 34, height: 34, borderRadius: 8, border: `1px solid ${completedPage === p ? "#1D546D" : "#E5E7EB"}`, background: completedPage === p ? "#1D546D" : "#fff", color: completedPage === p ? "#fff" : "#475569", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
              {p}
            </button>
          ))}
          <button onClick={() => setCompletedPage(p => Math.min(p + 1, Math.ceil(completed.length / COMPLETED_PER_PAGE)))} disabled={completedPage === Math.ceil(completed.length / COMPLETED_PER_PAGE)}
            style={{ width: 34, height: 34, borderRadius: 8, border: "1px solid #E5E7EB", background: completedPage === Math.ceil(completed.length / COMPLETED_PER_PAGE) ? "#F8FAFC" : "#fff", cursor: completedPage === Math.ceil(completed.length / COMPLETED_PER_PAGE) ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: completedPage === Math.ceil(completed.length / COMPLETED_PER_PAGE) ? "#CBD5E1" : "#475569" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      )}
      </div>

      {/* SCHEDULE MEETING MODAL */}
      {scheduleModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", padding: "28px", borderRadius: "14px", width: "420px", boxShadow: "0 14px 35px rgba(0,0,0,0.15)" }}>
            <h3 style={{ margin: "0 0 6px", color: "#041822" }}>📅 Schedule Meeting</h3>
            <p style={{ fontSize: "13px", color: "#6B7280", marginBottom: "18px" }}>
              Student: <strong>{scheduleModal.studentName}</strong> · Topic: <strong>{scheduleModal.topic}</strong>
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontWeight: 600, fontSize: "13px", color: "#041822" }}>Date <span style={{ color: "#ef4444" }}>*</span></label>
                  <input type="date" value={scheduleForm.date}
                    onChange={e => setScheduleForm(p => ({ ...p, date: e.target.value }))}
                    style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #E5E7EB", marginTop: "6px", fontSize: "14px", boxSizing: "border-box" }} />
                </div>
                <div>
                  <label style={{ fontWeight: 600, fontSize: "13px", color: "#041822" }}>Time <span style={{ color: "#ef4444" }}>*</span></label>
                  <input type="time" value={scheduleForm.time}
                    onChange={e => setScheduleForm(p => ({ ...p, time: e.target.value }))}
                    style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #E5E7EB", marginTop: "6px", fontSize: "14px", boxSizing: "border-box" }} />
                </div>
              </div>
              <div>
                <label style={{ fontWeight: 600, fontSize: "13px", color: "#041822" }}>Agenda</label>
                <input type="text" value={scheduleForm.agenda} placeholder="e.g. Resume review, career roadmap"
                  onChange={e => setScheduleForm(p => ({ ...p, agenda: e.target.value }))}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #E5E7EB", marginTop: "6px", fontSize: "14px", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ fontWeight: 600, fontSize: "13px", color: "#041822" }}>Meet Link</label>
                <input type="text" value={scheduleForm.meetLink} placeholder="https://meet.google.com/..."
                  onChange={e => setScheduleForm(p => ({ ...p, meetLink: e.target.value }))}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #E5E7EB", marginTop: "6px", fontSize: "14px", boxSizing: "border-box" }} />
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "22px" }}>
              <button disabled={!scheduleForm.date || !scheduleForm.time || scheduling}
                onClick={async () => {
                  if (!scheduleForm.date || !scheduleForm.time) return;
                  const scheduledAt = `${scheduleForm.date}T${scheduleForm.time}`;
                  setScheduling(true);
                  try {
                    const res = await fetch("http://localhost:8080/api/mentorship-sessions", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        mentorshipRequestId: scheduleModal.id,
                        alumniId,
                        studentId: scheduleModal.studentId,
                        topic: scheduleModal.topic,
                        agenda: scheduleForm.agenda,
                        meetLink: scheduleForm.meetLink,
                        scheduledAt,
                        status: "Scheduled",
                      }),
                    });
                    const saved = res.ok ? await res.json() : null;
                    setSessions(prev => [...prev, saved || { mentorshipRequestId: scheduleModal.id, scheduledAt, agenda: scheduleForm.agenda, meetLink: scheduleForm.meetLink, status: "Scheduled" }]);
                    setScheduleModal(null);
                  } catch (e) { alert("Failed to schedule."); }
                  setScheduling(false);
                }}
                style={{ flex: 1, padding: "10px", background: !scheduleForm.date || !scheduleForm.time || scheduling ? "#9CA3AF" : "#8B5CF6", color: "#fff", border: "none", borderRadius: "8px", cursor: !scheduleForm.date || !scheduleForm.time || scheduling ? "not-allowed" : "pointer", fontWeight: 600 }}>
                {scheduling ? "Scheduling..." : "Confirm"}
              </button>
              <button onClick={() => setScheduleModal(null)}
                style={{ flex: 1, padding: "10px", background: "#E5E7EB", border: "none", borderRadius: "8px", cursor: "pointer" }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {/* RESCHEDULE MODAL */}
      {rescheduleTarget && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", padding: "28px", borderRadius: "14px", width: "420px", boxShadow: "0 14px 35px rgba(0,0,0,0.15)" }}>
            <h3 style={{ margin: "0 0 4px", color: "#041822" }}>↺ Reschedule Session</h3>
            <p style={{ fontSize: "13px", color: "#6B7280", marginBottom: "18px" }}>
              Student: <strong>{rescheduleTarget.req.studentName}</strong> · Topic: <strong>{rescheduleTarget.req.topic}</strong>
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontWeight: 600, fontSize: "13px", color: "#041822" }}>New Date <span style={{ color: "#ef4444" }}>*</span></label>
                  <input type="date" value={scheduleForm.date}
                    onChange={e => setScheduleForm(p => ({ ...p, date: e.target.value }))}
                    style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #E5E7EB", marginTop: "6px", fontSize: "14px", boxSizing: "border-box" }} />
                </div>
                <div>
                  <label style={{ fontWeight: 600, fontSize: "13px", color: "#041822" }}>New Time <span style={{ color: "#ef4444" }}>*</span></label>
                  <input type="time" value={scheduleForm.time}
                    onChange={e => setScheduleForm(p => ({ ...p, time: e.target.value }))}
                    style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #E5E7EB", marginTop: "6px", fontSize: "14px", boxSizing: "border-box" }} />
                </div>
              </div>
              <div>
                <label style={{ fontWeight: 600, fontSize: "13px", color: "#041822" }}>Agenda</label>
                <input type="text" value={scheduleForm.agenda} placeholder="e.g. Resume review, career roadmap"
                  onChange={e => setScheduleForm(p => ({ ...p, agenda: e.target.value }))}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #E5E7EB", marginTop: "6px", fontSize: "14px", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ fontWeight: 600, fontSize: "13px", color: "#041822" }}>Meet Link</label>
                <input type="text" value={scheduleForm.meetLink} placeholder="https://meet.google.com/..."
                  onChange={e => setScheduleForm(p => ({ ...p, meetLink: e.target.value }))}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #E5E7EB", marginTop: "6px", fontSize: "14px", boxSizing: "border-box" }} />
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "22px" }}>
              <button disabled={!scheduleForm.date || !scheduleForm.time || scheduling}
                onClick={async () => {
                  if (!scheduleForm.date || !scheduleForm.time) return;
                  const scheduledAt = `${scheduleForm.date}T${scheduleForm.time}`;
                  setScheduling(true);
                  try {
                    await fetch(`http://localhost:8080/api/mentorship-sessions/${rescheduleTarget.session.id}`, {
                      method: "PUT",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ scheduledAt, agenda: scheduleForm.agenda, meetLink: scheduleForm.meetLink, status: "Scheduled" }),
                    });
                    setSessions(prev => prev.map(s =>
                      s.id === rescheduleTarget.session.id
                        ? { ...s, scheduledAt, agenda: scheduleForm.agenda, meetLink: scheduleForm.meetLink }
                        : s
                    ));
                    setRescheduleTarget(null);
                  } catch { alert("Failed to reschedule."); }
                  setScheduling(false);
                }}
                style={{ flex: 1, padding: "10px", background: !scheduleForm.date || !scheduleForm.time || scheduling ? "#9CA3AF" : "#F59E0B", color: "#fff", border: "none", borderRadius: "8px", cursor: !scheduleForm.date || !scheduleForm.time || scheduling ? "not-allowed" : "pointer", fontWeight: 600 }}>
                {scheduling ? "Saving..." : "Confirm Reschedule"}
              </button>
              <button onClick={() => setRescheduleTarget(null)}
                style={{ flex: 1, padding: "10px", background: "#E5E7EB", border: "none", borderRadius: "8px", cursor: "pointer" }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Mentorship;
