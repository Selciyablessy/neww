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
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Avatar, Badge } from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import logo from "../assets/gradlink-dark.png";
import "./Mentorship.css";

const Mentorship = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");
  const alumniId = loggedInUser.id;
  const [showLogout, setShowLogout] = useState(false);
  const [requests, setRequests] = useState([]);
  const [notifCount, setNotifCount] = useState(0);
  const [sessions, setSessions] = useState([]);
  const [chatCounts, setChatCounts] = useState({}); // requestId -> message count
  const [scheduleModal, setScheduleModal] = useState(null); // request object
  const [scheduleForm, setScheduleForm] = useState({ scheduledAt: "", agenda: "", meetLink: "" });
  const [scheduling, setScheduling] = useState(false);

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

  const pending = requests.filter((r) => r.status === "PendingAlumni");
  const accepted = requests.filter((r) => r.status === "Accepted");
  const completed = requests.filter((r) => r.status === "Completed");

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

  const headerStyles = {
    header: {
      background: "#041822",
      borderBottom: "1px solid #E5E7EB",
      position: "sticky",
      top: 0,
      zIndex: 1000,
      width: "100%",
    },
    container: {
      height: "64px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 40px",
      boxSizing: "border-box",
    },
    logo: {
      height: "42px",
      cursor: "pointer",
      objectFit: "contain",
    },
    navCenter: {
      display: "flex",
      alignItems: "center",
      gap: "28px",
      color: "#E2E8F0",
      fontSize: "14px",
      fontWeight: 500,
      marginLeft: "40px",
    },
    rightMenu: {
      display: "flex",
      alignItems: "center",
      gap: "20px",
      color: "#E2E8F0",
    },
    iconWrapper: {
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
    },
  };

  const navItems = [
    { label: "Dashboard", path: "/alumni-dashboard" },
    { label: "Profile", path: "/alumni-profile" },
    { label: "Career", path: "/alumni-career" },
    { label: "Mentorship", path: "/alumni-mentorship" },
    { label: "Sessions", path: "/alumni/mentoring-session" },
    { label: "Posts", path: "/alumni-post" },
    { label: "Directory", path: "/directory" },
  ];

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

      <header style={headerStyles.header}>
        <div style={headerStyles.container}>
          <img
            src={logo}
            alt="GradLink"
            style={headerStyles.logo}
            onClick={() => navigate("/alumni-dashboard")}
          />

          <div style={headerStyles.navCenter}>
            {navItems.map((item, index) => {
              const isActive = location.pathname === item.path;
              return (
                <span
                  key={index}
                  onClick={() => navigate(item.path)}
                  style={{
                    cursor: "pointer",
                    color: isActive ? "#5F9598" : "#E2E8F0",
                    fontWeight: isActive ? 600 : 500,
                    borderBottom: isActive
                      ? "2px solid #5F9598"
                      : "2px solid transparent",
                    paddingBottom: "4px",
                    transition: "all 0.2s ease",
                  }}
                >
                  {item.label}
                </span>
              );
            })}
          </div>

          <div style={headerStyles.rightMenu}>
            <div style={headerStyles.iconWrapper}>
              <Badge badgeContent={notifCount || 0} color="error">
                <NotificationsNoneIcon style={{ color: "#E2E8F0", fontSize: "24px" }} onClick={() => { if (notifCount > 0) { fetch(`http://localhost:8080/api/notifications/${alumniId}/read-all`, { method: "PATCH" }).then(() => setNotifCount(0)).catch(() => {}); } }} />
              </Badge>
            </div>

            <ChatBubbleOutlineIcon
              onClick={() => navigate("/alumni-inbox")}
              style={{ color: "#E2E8F0", cursor: "pointer", fontSize: "24px" }}
            />

            <LogoutIcon
              onClick={() => setShowLogout(true)}
              style={{ color: "#E2E8F0", cursor: "pointer", fontSize: "24px" }}
            />
          </div>
        </div>
      </header>

      <div className="mentorship-container">
      <h1 className="mentorship-title">Mentorship Management</h1>

      {/* ---------- PENDING REQUESTS ---------- */}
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
      <div style={{ marginBottom: "12px" }}>
        <button onClick={() => navigate("/alumni/mentoring-session")}
          style={{ padding: "8px 18px", background: "#8B5CF6", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "13px" }}>
          🎓 Manage All Sessions →
        </button>
      </div>
      <div className="list">
        {accepted.length === 0 && <p>No active sessions.</p>}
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
                      onClick={() => { setScheduleModal(req); setScheduleForm({ scheduledAt: "", agenda: "", meetLink: "" }); }}>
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
                        <span style={{
                          fontSize: "12px", fontWeight: 600, padding: "4px 12px", borderRadius: "20px",
                          background: s.status === "Scheduled" ? "#EDE9FE" : s.status === "Completed" ? "#DCFCE7" : "#FEE2E2",
                          color: s.status === "Scheduled" ? "#7C3AED" : s.status === "Completed" ? "#16a34a" : "#DC2626",
                        }}>{s.status}</span>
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
        {completed.map((req) => {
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
              <div>
                <label style={{ fontWeight: 600, fontSize: "13px", color: "#041822" }}>Date & Time <span style={{ color: "#ef4444" }}>*</span></label>
                <input type="datetime-local" value={scheduleForm.scheduledAt}
                  onChange={e => setScheduleForm(p => ({ ...p, scheduledAt: e.target.value }))}
                  style={{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #E5E7EB", marginTop: "6px", fontSize: "14px", boxSizing: "border-box" }} />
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
              <button disabled={!scheduleForm.scheduledAt || scheduling}
                onClick={async () => {
                  if (!scheduleForm.scheduledAt) return;
                  setScheduling(true);
                  try {
                    await fetch("http://localhost:8080/api/mentorship-sessions", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        mentorshipRequestId: scheduleModal.id,
                        alumniId,
                        studentId: scheduleModal.studentId,
                        topic: scheduleModal.topic,
                        agenda: scheduleForm.agenda,
                        meetLink: scheduleForm.meetLink,
                        scheduledAt: scheduleForm.scheduledAt,
                        status: "Scheduled",
                      }),
                    });
                    setSessions(prev => [...prev, { mentorshipRequestId: scheduleModal.id, ...scheduleForm, status: "Scheduled" }]);
                    setScheduleModal(null);
                  } catch (e) { alert("Failed to schedule."); }
                  setScheduling(false);
                }}
                style={{ flex: 1, padding: "10px", background: !scheduleForm.scheduledAt || scheduling ? "#9CA3AF" : "#8B5CF6", color: "#fff", border: "none", borderRadius: "8px", cursor: !scheduleForm.scheduledAt || scheduling ? "not-allowed" : "pointer", fontWeight: 600 }}>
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
    </>
  );
};

export default Mentorship;
