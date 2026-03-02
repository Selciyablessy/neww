import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import logo from "../assets/gradlink-dark.png";
import { FiBell } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";

const StudentView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { theme, toggleTheme, colors: themeColors } = useTheme();
  const [showLogout, setShowLogout] = useState(false);
  const [unreadMessages] = useState(3);
  const [notifications] = useState(5);

  useEffect(() => {
    window.scrollTo(0, 0);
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
  };

  const container = {
    maxWidth: "100%",
    margin: "0",
    padding: "0 50px",
  };

  const cardStyle = {
    background: colors.card,
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 8px 22px rgba(6,30,41,0.08)",
    border: `1px solid ${colors.border}`,
  };

  const students = [
    {
      id: 1,
      name: "Arun Kumar",
      batch: "2022",
      department: "Computer Science",
      email: "arun@example.com",
      phone: "+91 9876543210",
      mentor: "Priya Sharma",
      cgpa: 8.7,
      attendance: 92,
      credits: 120,
      progress: 85,
      subjects: [
        { name: "Data Structures", marks: 88, grade: "A" },
        { name: "DBMS", marks: 91, grade: "A+" },
        { name: "Operating Systems", marks: 84, grade: "A" },
        { name: "Computer Networks", marks: 79, grade: "B+" },
      ],
    },
  ];

  const student = students.find((s) => s.id === Number(id));

  if (!student) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: colors.textPrimary }}>
        Student Not Found
      </div>
    );
  }

  const getStatus = (progress) => {
    if (progress >= 80) return { label: "Excellent", color: "#10B981" };
    if (progress >= 60) return { label: "Good", color: "#F59E0B" };
    return { label: "At Risk", color: "#EF4444" };
  };

  const status = getStatus(student.progress);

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

      <main style={{ padding: "40px 50px", flex: 1 }}>
        <div style={{ marginBottom: "25px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2
              style={{
                color: colors.textPrimary,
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
                <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M4 21v-2a4 4 0 0 1 3-3.87" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              {student.name} - Academic Profile
            </h2>
            <p style={{ color: colors.textLight, fontSize: "14px" }}>
              {student.department} • Batch {student.batch} • Mentor: {student.mentor}
            </p>
          </div>
          <div
            onClick={() => navigate("/manage-students")}
            style={{
              cursor: "pointer",
              padding: "10px",
              borderRadius: "8px",
              background: colors.card,
              border: `1px solid ${colors.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = colors.background;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = colors.card;
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke={colors.secondary}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "24px",
            marginBottom: "40px",
          }}
        >
          {[
            { value: student.cgpa, label: "CGPA" },
            { value: `${student.attendance}%`, label: "Attendance" },
            { value: student.credits, label: "Credits Earned" },
            { value: `${student.progress}%`, label: "Progress", status: status },
          ].map((item, i) => (
            <div key={i} style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: "6px" }}>
              <h3 style={{ color: item.status ? item.status.color : colors.secondary, margin: 0 }}>
                {item.value}
              </h3>
              <span style={{ color: colors.textLight, fontSize: "13px" }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "30px",
            marginBottom: "40px",
          }}
        >
          <div style={{ ...cardStyle, padding: "28px" }}>
            <h3 style={{ color: colors.textPrimary, marginBottom: "20px", fontSize: "18px" }}>
              Basic Information
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <InfoRow label="Email" value={student.email} colors={colors} />
              <InfoRow label="Phone" value={student.phone} colors={colors} />
              <InfoRow label="Department" value={student.department} colors={colors} />
              <InfoRow label="Batch" value={student.batch} colors={colors} />
              <InfoRow label="Mentor" value={student.mentor} colors={colors} />
            </div>
          </div>

          <div style={{ ...cardStyle, padding: "28px" }}>
            <h3 style={{ color: colors.textPrimary, marginBottom: "20px", fontSize: "18px" }}>
              Subject Performance Chart
            </h3>
            <div
              style={{
                height: "360px",
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-around",
                gap: "24px",
                padding: "20px 10px",
              }}
            >
              {student.subjects.map((sub, index) => (
                <div
                  key={index}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: `${(sub.marks / 100) * 280}px`,
                      background: `linear-gradient(180deg, ${colors.secondary}, ${colors.accent})`,
                      borderRadius: "8px 8px 0 0",
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "center",
                      paddingTop: "12px",
                      color: "#fff",
                      fontWeight: "600",
                      fontSize: "16px",
                      transition: "all 0.3s ease",
                    }}
                  >
                    {sub.marks}
                  </div>
                  <div
                    style={{
                      fontSize: "13px",
                      color: colors.textLight,
                      textAlign: "center",
                      fontWeight: "500",
                    }}
                  >
                    {sub.name.split(" ")[0]}
                  </div>
                  <div
                    style={{
                      fontSize: "12px",
                      color: colors.secondary,
                      fontWeight: "600",
                    }}
                  >
                    {sub.grade}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ ...cardStyle, padding: "28px" }}>
          <h3 style={{ color: colors.textPrimary, marginBottom: "20px", fontSize: "18px" }}>
            Subject Details
          </h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: colors.background, textAlign: "left" }}>
                <th style={{ padding: "14px", fontWeight: 600, color: colors.secondary }}>Subject</th>
                <th style={{ padding: "14px", fontWeight: 600, color: colors.secondary }}>Marks</th>
                <th style={{ padding: "14px", fontWeight: 600, color: colors.secondary }}>Grade</th>
              </tr>
            </thead>
            <tbody>
              {student.subjects.map((sub, index) => (
                <tr key={index} style={{ borderTop: `1px solid ${colors.border}` }}>
                  <td style={{ padding: "14px", color: colors.textPrimary, fontSize: "15px" }}>{sub.name}</td>
                  <td style={{ padding: "14px", color: colors.textPrimary, fontSize: "15px" }}>{sub.marks}</td>
                  <td style={{ padding: "14px", fontWeight: 600, color: colors.secondary, fontSize: "15px" }}>{sub.grade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

const InfoRow = ({ label, value, colors }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
    <span style={{ color: colors.textLight, fontSize: "14px" }}>{label}:</span>
    <span style={{ color: colors.textPrimary, fontSize: "14px", fontWeight: 500 }}>{value}</span>
  </div>
);

export default StudentView;
