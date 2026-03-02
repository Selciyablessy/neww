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
  const [showLogout, setShowLogout] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  /* ---------- DUMMY INCOMING STUDENT REQUESTS ---------- */
  const [requests, setRequests] = useState([
    {
      id: 1,
      studentName: "Riya Patel",
      topic: "Frontend Career Guidance",
      message: "I need help preparing for React interviews.",
      status: "Pending",
    },
    {
      id: 2,
      studentName: "Karthik S",
      topic: "Data Science Roadmap",
      message: "Please guide me on projects and internships.",
      status: "Pending",
    },
  ]);

  /* ---------- ACTIVE SESSIONS ---------- */
  const [activeSessions, setActiveSessions] = useState([]);

  /* ---------- ACCEPT REQUEST ---------- */
  const handleAccept = (req) => {
    // Remove from pending list
    setRequests(requests.filter((r) => r.id !== req.id));

    // Add to active sessions
    setActiveSessions([
      ...activeSessions,
      {
        id: req.id,
        studentName: req.studentName,
        topic: req.topic,
        date: "15 Mar 2026",
        meetingLink: "#",
      },
    ]);
  };

  /* ---------- REJECT REQUEST ---------- */
  const handleReject = (req) => {
    setRequests(requests.filter((r) => r.id !== req.id));
  };

  /* ---------- MARK SESSION COMPLETE ---------- */
  const completeSession = (sessionId) => {
    setActiveSessions(activeSessions.filter((s) => s.id !== sessionId));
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
              <Badge badgeContent={3} color="error">
                <NotificationsNoneIcon style={{ color: "#E2E8F0", fontSize: "24px" }} />
              </Badge>
            </div>

            <ChatBubbleOutlineIcon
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

      {/* ---------- INCOMING REQUESTS ---------- */}
      <h2 className="section-title">Student Requests</h2>

      <div className="list">
        {requests.length === 0 && <p>No pending requests.</p>}

        {requests.map((req) => (
          <div key={req.id} className="list-item">
            <div>
              <strong>{req.studentName}</strong>
              <p className="request-topic">{req.topic}</p>
              <p className="request-message">{req.message}</p>
            </div>

            <div className="action-buttons">
              <button
                className="success-btn"
                onClick={() => handleAccept(req)}
              >
                Accept
              </button>

              <button
                className="secondary-btn"
                onClick={() => handleReject(req)}
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ---------- ACTIVE SESSIONS ---------- */}
      <h2 className="section-title">Active Mentorship Sessions</h2>

      <div className="list">
        {activeSessions.length === 0 && <p>No active sessions.</p>}

        {activeSessions.map((session) => (
          <div key={session.id} className="list-item">
            <div>
              <strong>{session.studentName}</strong>
              <p className="request-topic">{session.topic}</p>
              <p className="session-date">Date: {session.date}</p>
            </div>

            <div className="action-buttons">
             <button
  className="primary-btn"
  onClick={() => navigate("/alumni/mentoring-session")}
>
  Join
</button>


              <button
                className="secondary-btn"
                onClick={() => completeSession(session.id)}
              >
                Complete
              </button>
            </div>
          </div>
        ))}
      </div>
      </div>
    </>
  );
};

export default Mentorship;
