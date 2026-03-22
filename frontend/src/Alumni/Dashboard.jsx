import React, { useState, useRef, useEffect } from "react";
import { Avatar, Badge, Button } from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { FiSun, FiMoon } from "react-icons/fi";
import logo from "../assets/gradlink-dark.png";

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);
  const { theme, toggleTheme, colors, themeError } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLogout, setShowLogout] = useState(false);

  const notifications = [
    { id: 1, text: "Shreya requested mentorship", time: "2 hrs ago" },
    { id: 2, text: "New alumni event announced", time: "5 hrs ago" },
    { id: 3, text: "Your profile reached 80% completion", time: "1 day ago" },
  ];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ===== STYLES (ALL IN ONE FILE) =====
 const styles = {
  page: {
    background: colors.bg,
    minHeight: "100vh",
    fontFamily: "Segoe UI, sans-serif",
    margin: 0,
    padding: 0,
  },
    header: {
      background: "#041822",
      borderBottom: "1px solid #0a2535",
      position: "sticky",
      top: 0,
      zIndex: 1000,
      width: "100%",
    },
    headerContainer: {
      width: "100%",
      height: "64px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 40px",
      boxSizing: "border-box",
    },
    logo: {
      height: "42px",
      objectFit: "contain",
      cursor: "pointer",
    },
    rightMenu: {
      display: "flex",
      alignItems: "center",
      gap: "20px",
      color: "#E2E8F0",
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
    
    navLink: {
      cursor: "pointer",
      transition: "0.2s",
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "280px 1fr 320px",
      gap: "25px",
      padding: "30px 40px", // SAME horizontal padding as header (alignment fix)
    },
    card: {
      background: colors.card,
      padding: "20px",
      borderRadius: "16px",
      boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
      marginBottom: "20px",
      color: colors.textPrimary,
    },
    profileAvatar: {
      width: "80px",
      height: "80px",
      marginBottom: "10px",
    },
    company: {
      color: "gray",
      fontSize: "14px",
    },
    progressBar: {
      height: "8px",
      background: "#e0e0e0",
      borderRadius: "10px",
      margin: "8px 0",
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      width: "80%",
      background: "#0a66c2",
      borderRadius: "10px",
    },
    impactStats: {
      display: "flex",
      justifyContent: "space-between",
      textAlign: "center",
    },
    quickActions: {
      display: "flex",
      gap: "15px",
      marginBottom: "20px",
    },
    button: {
      flex: 1,
      padding: "10px",
      borderRadius: "25px",
      border: "none",
      background: "#0a66c2",
      color: "#fff",
      cursor: "pointer",
    },
    activityItem: {
      display: "flex",
      gap: "10px",
      marginTop: "15px",
      alignItems: "center",
    },
    suggestionItem: {
      display: "flex",
      gap: "10px",
      alignItems: "center",
      marginTop: "10px",
    },
    notificationDropdown: {
      position: "absolute",
      top: "45px",
      right: 0,
      width: "300px",
      background: colors.card,
      borderRadius: "12px",
      boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
      padding: "15px",
      zIndex: 999,
      color: colors.textPrimary,
    },
    notificationItem: {
      padding: "10px 0",
      borderBottom: `1px solid ${colors.border}`,
    },
    iconWrapper: {
      position: "relative",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
    },
  };

  return (
    <div style={styles.page}>

      {/* ===== THEME ERROR TOAST ===== */}
      {themeError && (
        <div style={{
          position: "fixed", bottom: "24px", right: "24px", zIndex: 99999,
          background: "#EF4444", color: "#fff", padding: "12px 20px",
          borderRadius: "10px", fontSize: "14px", fontWeight: "500",
          boxShadow: "0 6px 20px rgba(0,0,0,0.2)",
          display: "flex", alignItems: "center", gap: "8px"
        }}>
          ⚠️ {themeError}
        </div>
      )}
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
                background: colors.card,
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
                  background: colors.bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 16px",
                  fontSize: "20px",
                  color: colors.textPrimary,
                  fontWeight: "600",
                }}
              >
                ⎋
              </div>

              <h3
                style={{
                  color: colors.textPrimary,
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
                  color: colors.textSecondary,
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
                    border: `1px solid ${colors.border}`,
                    background: colors.card,
                    color: colors.textPrimary,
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

      {/* ===== HEADER ===== */}
      <header style={styles.header}>
        <div style={styles.headerContainer}>
          {/* LOGO */}
          <img
            src={logo}
            alt="GradLink"
            style={styles.logo}
            onClick={() => navigate("/alumni-dashboard")}
          />

          {/* NAV ITEMS (DYNAMIC ACTIVE HIGHLIGHT) */}
          <div style={styles.navCenter}>
            {[
              { label: "Dashboard", path: "/alumni-dashboard" },
              { label: "Profile", path: "/alumni-profile" },
              { label: "Career", path: "/alumni-career" },
              { label: "Mentorship", path: "/alumni-mentorship" },
              { label: "Posts", path: "/alumni-post" },
              { label: "Directory", path: "/directory" },
              { label: "Inbox", path: "/alumni-inbox" },
            ].map((item, index) => {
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

          {/* RIGHT ICONS */}
          <div style={styles.rightMenu} ref={dropdownRef}>
            <div
              style={styles.iconWrapper}
              onClick={() => setShowNotifications((prev) => !prev)}
            >
              <Badge badgeContent={notifications.length} color="error">
                <NotificationsNoneIcon style={{ color: "#E2E8F0", fontSize: "24px" }} />
              </Badge>

              {showNotifications && (
                <div style={styles.notificationDropdown}>
                  <h4 style={{ marginBottom: "10px", color: colors.secondary }}>
                    Notifications
                  </h4>
                  {notifications.map((note) => (
                    <div key={note.id} style={styles.notificationItem}>
                      <p style={{ margin: 0, fontSize: "14px" }}>
                        {note.text}
                      </p>
                      <small style={{ color: "gray" }}>{note.time}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <ChatBubbleOutlineIcon
              onClick={() => navigate("/alumni-inbox")}
              style={{ color: "#E2E8F0", cursor: "pointer", fontSize: "24px" }}
            />

            <div onClick={toggleTheme} style={{ cursor: "pointer", display: "flex", alignItems: "center" }}>
              {theme === "light" ? <FiMoon size={22} color="#E2E8F0" /> : <FiSun size={22} color="#E2E8F0" />}
            </div>

            <LogoutIcon
              onClick={() => setShowLogout(true)}
              style={{ color: "#E2E8F0", cursor: "pointer", fontSize: "24px" }}
            />
          </div>
        </div>
      </header>

      {/* ===== MAIN GRID ===== */}
      <div style={styles.grid}>
        {/* LEFT PANEL */}
        <div>
          <div style={styles.card}>
            <Avatar style={styles.profileAvatar}>A</Avatar>
            <h3>Arun Kumar</h3>
            <p>B.Tech CSE • 2018</p>
            <p style={styles.company}>Senior Developer at TCS</p>

            <div>
              <span>Profile Completion</span>
              <div style={styles.progressBar}>
                <div style={styles.progressFill}></div>
              </div>
              <small>80% Completed</small>
            </div>
          </div>

          <div style={styles.card}>
            <h4>Alumni Impact</h4>
            <div style={styles.impactStats}>
              <div>
                <h3 style={{ color: "#0a66c2" }}>15</h3>
                <p>Students Mentored</p>
              </div>
              <div>
                <h3 style={{ color: "#0a66c2" }}>4</h3>
                <p>Jobs Posted</p>
              </div>
              <div>
                <h3 style={{ color: "#0a66c2" }}>2</h3>
                <p>Events Hosted</p>
              </div>
            </div>
          </div>
        </div>

        {/* CENTER PANEL */}
        <div>
          <div style={styles.quickActions}>
            <button style={styles.button}>Offer Mentorship</button>
            <button style={styles.button}>Post a Job</button>
            <button style={styles.button}>Share Update</button>
          </div>

          <div style={styles.card}>
            <h4>Recent Activity</h4>
            <div style={styles.activityItem}>
              <Avatar>S</Avatar>
              <div>
                <p>
                  <strong>Shreya</strong> requested mentorship
                </p>
                <small>2 hours ago</small>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div>
          <div style={styles.card}>
            <h4>Upcoming Alumni Events</h4>
            <p>🎓 Annual Alumni Meet - April 10</p>
            <p>💼 Career Networking Day - May 2</p>
          </div>

          <div style={styles.card}>
            <h4>Connect with Alumni</h4>
            <div style={styles.suggestionItem}>
              <Avatar>M</Avatar>
              <span>Meena • 2018 CSE</span>
            </div>
            <div style={styles.suggestionItem}>
              <Avatar>K</Avatar>
              <span>Karthik • 2017 IT</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;