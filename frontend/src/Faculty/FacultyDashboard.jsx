import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import logo from "../assets/gradlink-dark.png";
import { FiBell } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";
import useFacultyNotifications from "./useFacultyNotifications";

const FacultyDashboard = () => {
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);
  const { theme, toggleTheme, colors: themeColors } = useTheme();

  const faculty = JSON.parse(localStorage.getItem("user") || "{}");
  const { unreadCount: notifications, unreadMessages } = useFacultyNotifications(faculty.id);
  const [stats, setStats] = useState({ students: "...", alumni: "...", mentorship: "...", events: "..." });
  const [loginTime] = useState(() => {
    const t = localStorage.getItem("faculty_login_time");
    return t ? new Date(t).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : null;
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    const dept = faculty.department;
    Promise.all([
      fetch(`http://localhost:8080/api/student/department/${dept}`).then((r) => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/alumni/status/approved`).then((r) => r.ok ? r.json() : []),
      fetch("http://localhost:8080/api/events").then((r) => r.ok ? r.json() : []),
    ])
      .then(([students, alumni, events]) => {
        const today = new Date(); today.setHours(0,0,0,0);
        const upcoming = Array.isArray(events)
          ? events.filter(e => e.date && new Date(e.date) >= today).length
          : 0;
        const deptAlumni = Array.isArray(alumni)
          ? alumni.filter(a => a.department === dept).length
          : 0;
        setStats((prev) => ({
          ...prev,
          students: Array.isArray(students) ? students.length : 0,
          alumni: deptAlumni,
          events: upcoming,
        }));
      })
      .catch(() => setStats((prev) => ({ ...prev, students: "N/A", alumni: "N/A", events: "N/A" })));
  }, []);

  const colors = {
    primary: "#041822",
    secondary: themeColors.secondary,
    accent: themeColors.accent,
    background: themeColors.bg,
    card: themeColors.card,
    border: themeColors.border,
    textLight: themeColors.textSecondary,
    textPrimary: themeColors.textPrimary,
    headerText: themeColors.headerText,
  };

  const container = {
    maxWidth: "1250px",
    margin: "0 auto",
    padding: "0 24px",
  };

  const cardStyle = {
    background: colors.card,
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 8px 22px rgba(6,30,41,0.08)",
    border: `1px solid ${colors.border}`,
  };

  const statCard = {
    ...cardStyle,
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  };

  const actionCard = {
    ...cardStyle,
    cursor: "pointer",
    transition: "all 0.25s ease",
  };

  const handleLogout = () => {
    navigate("/login");
  };

  return (
    <div
      style={{
        fontFamily: "Segoe UI, sans-serif",
        background: colors.background,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
    >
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
              zIndex: 50,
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
                border: `1px solid ${colors.border}`,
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
                You are about to logout from the Faculty Dashboard.
                Please confirm to continue.
              </p>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={() => setShowLogout(false)}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "8px",
                    border: `1px solid ${colors.border}`,
                    background: "#ffffff",
                    color: "#041822",
                    fontWeight: "500",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>

                <button
                  onClick={handleLogout}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: colors.secondary,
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

      <header
        style={{
          background: colors.primary,
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        <div
          style={{
            ...container,
            height: "64px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            onClick={() => navigate("/faculty-dashboard")}
            style={{
              display: "flex",
              alignItems: "center",
              cursor: "pointer",
              gap: "8px",
            }}
          >
            <img
              src={logo}
              alt="GradLink"
              style={{
                height: "48px",
                width: "auto",
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "26px",
              fontSize: "14px",
              fontWeight: "500",
              color: "#E2E8F0",
            }}
          >
            <span
              style={{ cursor: "pointer" }}
              onClick={() => navigate("/manage-students")}
            >
              Students
            </span>

            <span
              style={{ cursor: "pointer" }}
              onClick={() => navigate("/alumni-interaction")}
            >
              Alumni
            </span>

            <span
              style={{ cursor: "pointer" }}
              onClick={() => navigate("/faculty-workshops")}
            >
              Workshops
            </span>

            <div
              onClick={toggleTheme}
              style={{
                cursor: "pointer",
                padding: "6px",
                borderRadius: "8px",
              }}
            >
              {theme === "dark" ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E2E8F0" strokeWidth="2">
                  <circle cx="12" cy="12" r="5"/>
                  <line x1="12" y1="1" x2="12" y2="3"/>
                  <line x1="12" y1="21" x2="12" y2="23"/>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                  <line x1="1" y1="12" x2="3" y2="12"/>
                  <line x1="21" y1="12" x2="23" y2="12"/>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              )}
            </div>

            <div
              onClick={() => navigate("/inbox")}
              style={{
                position: "relative",
                cursor: "pointer",
                padding: "6px",
                borderRadius: "8px",
              }}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="2"
              >
                <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
              </svg>

              {unreadMessages > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "-6px",
                    right: "-6px",
                    background: "#EF4444",
                    color: "#fff",
                    fontSize: "10px",
                    fontWeight: "700",
                    borderRadius: "50%",
                    width: "18px",
                    height: "18px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {unreadMessages}
                </span>
              )}
            </div>

            <div
              onClick={() => navigate("/notifications")}
              style={{
                position: "relative",
                cursor: "pointer",
                padding: "6px",
                borderRadius: "8px",
              }}
            >
              <FiBell size={22} color="#E2E8F0" />

              {notifications > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "-6px",
                    right: "-6px",
                    background: "#EF4444",
                    color: "#fff",
                    fontSize: "10px",
                    fontWeight: "700",
                    borderRadius: "50%",
                    width: "20px",
                    height: "20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 0 0 2px #041822",
                  }}
                >
                  {notifications > 4 ? "4+" : notifications}

                </span>
              )}
            </div>

            <span
              onClick={() => setShowLogout(true)}
              style={{
                cursor: "pointer",
                color: colors.accent,
                fontWeight: 600,
              }}
            >
              Logout
            </span>
          </div>
        </div>
      </header>

      <main style={{ ...container, padding: "30px 0", flex: 1 }}>
        <div style={{ marginBottom: "25px" }}>
          <h2
            style={{
              color: colors.primary,
              marginBottom: "6px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke={colors.secondary}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M6 12v5a6 3 0 0 0 12 0v-5" />
              <path d="M12 17v5" />
            </svg>
            Welcome, {faculty.name || "Faculty"}
          </h2>
          <p style={{ color: colors.textLight, fontSize: "14px" }}>
            {faculty.department ? `Department: ${faculty.department} · ` : ""}Manage students, alumni engagement, mentorship, and academic insights.
          </p>
          {loginTime && (
            <p style={{ color: colors.textLight, fontSize: "13px", marginTop: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              Last login: {loginTime}
            </p>
          )}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "20px",
            marginBottom: "30px",
          }}
        >
          {[
            { value: stats.students, label: `${faculty.department || "Dept"} Students` },
            { value: stats.alumni, label: `${faculty.department || "Dept"} Alumni` },
            { value: stats.mentorship, label: "Mentorship Requests" },
            { value: stats.events, label: "Upcoming Events" },
          ].map((item, i) => (
            <div key={i} style={statCard}>
              <h3 style={{ color: colors.secondary, margin: 0 }}>
                {item.value}
              </h3>
              <span style={{ color: colors.textLight, fontSize: "13px" }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>

        <h3 style={{ color: colors.primary, marginBottom: "15px" }}>
          Faculty Controls
        </h3>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "22px",
          }}
        >
          {[
            {
              title: (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2" style={{ marginRight: "8px", verticalAlign: "middle" }}>
                    <path d="M22 10v6M2 10v6" />
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M6 12v5a6 3 0 0 0 12 0v-5" />
                  </svg>
                  Manage Students
                </>
              ),
              desc: "View student profiles, academic progress, and batch details.",
              path: "/manage-students",
            },
            {
              title: (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2" style={{ marginRight: "8px", verticalAlign: "middle" }}>
                    <path d="M16 11c1.657 0 3-1.79 3-4s-1.343-4-3-4-3 1.79-3 4 1.343 4 3 4z" />
                    <path d="M8 11c1.657 0 3-1.79 3-4S9.657 3 8 3 5 4.79 5 7s1.343 4 3 4z" />
                    <path d="M2 21v-2a4 4 0 0 1 4-4h4" />
                    <path d="M22 21v-2a4 4 0 0 0-4-4h-4" />
                  </svg>
                  Alumni Interaction
                </>
              ),
              desc: "Connect with alumni for mentorship and collaboration programs.",
              path: "/alumni-interaction",
            },
            {
              title: (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2" style={{ marginRight: "8px", verticalAlign: "middle" }}>
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  Manage Events
                </>
              ),
              desc: "Organize alumni meets, webinars, and academic events.",
              path: "/manage-events",
            },
            {
              title: (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2" style={{ marginRight: "8px", verticalAlign: "middle" }}>
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a7.97 7.97 0 0 0 .6-3 7.97 7.97 0 0 0-.6-3l2.1-1.6-2-3.4-2.5 1a8.1 8.1 0 0 0-5-2l-.5-2h-4l-.5 2a8.1 8.1 0 0 0-5 2l-2.5-1-2 3.4L4.6 9a7.97 7.97 0 0 0-.6 3c0 1.04.2 2.04.6 3l-2.1 1.6 2 3.4 2.5-1a8.1 8.1 0 0 0 5 2l.5 2h4l.5-2a8.1 8.1 0 0 0 5-2l2.5 1 2-3.4-2.1-1.6z" />
                  </svg>
                  Mentorship Panel
                </>
              ),
              desc: "Approve and assign mentorship between alumni and students.",
              path: "/mentorship",
            },
            {
              title: (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2" style={{ marginRight: "8px", verticalAlign: "middle" }}>
                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                  </svg>
                  Workshops
                </>
              ),
              desc: "Create workshops, invite alumni experts, and manage the full pipeline.",
              path: "/faculty-workshops",
            },
            {
              title: (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2" style={{ marginRight: "8px", verticalAlign: "middle" }}>
                    <line x1="18" y1="20" x2="18" y2="10" />
                    <line x1="12" y1="20" x2="12" y2="4" />
                    <line x1="6" y1="20" x2="6" y2="14" />
                  </svg>
                  Reports & Analytics
                </>
              ),
              desc: "View engagement analytics and alumni career insights.",
              path: "/reports",
            },
            {
              title: (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2" style={{ marginRight: "8px", verticalAlign: "middle" }}>
                    <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M4 21v-2a4 4 0 0 1 3-3.87" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  Faculty Profile
                </>
              ),
              desc: "Update your faculty details and department information.",
              path: "/faculty-profile",
            },
          ].map((card, index) => (
            <div
              key={index}
              style={actionCard}
              onClick={() => navigate(card.path)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-6px)";
                e.currentTarget.style.border = `1px solid ${colors.accent}`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.border = `1px solid ${colors.border}`;
              }}
            >
              <h4
                style={{
                  color: colors.secondary,
                  marginBottom: "6px",
                  display: "flex",
                  alignItems: "center",
                  fontSize: "16px",
                  fontWeight: "600",
                }}
              >
                {card.title}
              </h4>
              <p style={{ fontSize: "13px", color: colors.textLight }}>
                {card.desc}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default FacultyDashboard;
