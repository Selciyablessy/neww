import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import logo from "../assets/gradlink-dark.png";
import { FiBell } from "react-icons/fi";
import useNotifications from "./useNotifications";

const StudentHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogout, setShowLogout] = useState(false);
  const student = JSON.parse(localStorage.getItem("user") || "{}");
  const { unreadCount } = useNotifications(student.id);

  const navItems = [
    { label: "Home", path: "/student-dashboard" },
    { label: "Alumni", path: "/alumni-list" },
    { label: "Mentorship", path: "/request-mentorship" },
    { label: "Sessions", path: "/my-mentorship" },
    { label: "Workshops", path: "/student-workshops" },
    { label: "Internships", path: "/student-internships" },
    { label: "Profile", path: "/student-profile" },
    { label: "Inbox", path: "/student-inbox" },
  ];

  const colors = {
    primary: "#041822",
    secondary: "#1D546D",
    accent: "#5F9598",
    border: "#E6EEF2",
    textLight: "#6B7280",
  };

  const container = {
    maxWidth: "1250px",
    margin: "0 auto",
    padding: "0 24px",
  };

  const handleLogout = () => {
    navigate("/login");
  };

  const formatUnread = (count) => {
    if (count > 4) return "4+";
    return count;
  };

  return (
    <>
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
                  color: colors.primary,
                  fontWeight: "600",
                }}
              >
                ⎋
              </div>

              <h3
                style={{
                  color: colors.primary,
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
                  color: colors.textLight,
                  marginBottom: "24px",
                  lineHeight: "1.6",
                }}
              >
                You are about to logout from the Student Portal. Please confirm
                to continue.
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
                    color: colors.primary,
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
            onClick={() => navigate("/student-dashboard")}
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

          <div style={{ display: "flex", alignItems: "center", gap: "20px", fontSize: "14px", fontWeight: "500", color: "#E2E8F0" }}>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <span
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  style={{
                    cursor: "pointer",
                    color: isActive ? colors.accent : "#E2E8F0",
                    fontWeight: isActive ? "600" : "500",
                    borderBottom: isActive ? `2px solid ${colors.accent}` : "2px solid transparent",
                    paddingBottom: "2px",
                  }}
                >
                  {item.label}
                </span>
              );
            })}

            <div onClick={() => navigate("/student-notifications")} style={{ position: "relative", cursor: "pointer", padding: "6px", borderRadius: "8px" }}>
              <FiBell size={22} color="#E2E8F0" />
              {unreadCount > 0 && (
                <span style={{ position: "absolute", top: "-6px", right: "-6px", background: "#EF4444", color: "#fff", fontSize: "10px", fontWeight: "700", borderRadius: "50%", width: "20px", height: "20px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 2px #041822" }}>
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </div>

            <span onClick={() => setShowLogout(true)} style={{ cursor: "pointer", color: colors.accent, fontWeight: 600 }}>Logout</span>
          </div>
        </div>
      </header>
    </>
  );
};

export default StudentHeader;
