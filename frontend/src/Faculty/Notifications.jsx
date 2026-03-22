import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logoLight from "../assets/gradlink-dark.png";
import { FiBell } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import useFacultyNotifications from "./useFacultyNotifications";

const Notifications = () => {
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);
  const { colors } = useTheme();

  const faculty = JSON.parse(localStorage.getItem("user") || "{}");
  const { notifications, markSeen, unreadCount, unreadMessages } = useFacultyNotifications(faculty.id);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const [category, setCategory] = useState("all");
  const [selectedNotification, setSelectedNotification] = useState(null);

  const filteredNotifications = useMemo(() => {
    if (category === "all") return notifications;
    return notifications.filter((n) => n.type === category);
  }, [category, notifications]);

  const openNotification = (notif) => {
    setSelectedNotification(notif);
    if (notif.unread) markSeen(notif.id);
  };

  const formatUnread = (count) => (count > 4 ? "4+" : count);

  const timeLabel = (iso) => {
    if (!iso) return "";
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} hour${hrs > 1 ? "s" : ""} ago`;
    return `${Math.floor(hrs / 24)} day${Math.floor(hrs / 24) > 1 ? "s" : ""} ago`;
  };

  const handleLogout = () => { navigate("/login"); };

  return (
    <div
      style={{
        height: "100vh",
        background: colors.bg,
        display: "flex",
        flexDirection: "column",
fontFamily: "Segoe UI, sans-serif",      }}
    >
      {/* ================= LOGOUT MODAL (SAME AS DASHBOARD) ================= */}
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
            color: colors.subText,
            marginBottom: "24px",
            lineHeight: "1.6",
          }}
        >
          You are about to logout from the Faculty Portal.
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
      {/* =========================================================
                          🧭 HEADER (EXACT SAME AS INBOX)
      ========================================================= */}
      <header
        style={{
          background: "#041822",
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        <div
          style={{
            maxWidth: "1250px",
            margin: "0 auto",
            padding: "0 24px",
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
        src={logoLight}
        alt="GradLink"
        style={{
          height: "48px",
          width: "auto",
          objectFit: "contain",
          display: "block",
        }}
      />
    </div>

    {/* MENU + ICONS */}
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "26px",           // ⭐ SAME spacing as dashboard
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

      {/* Inbox Icon */}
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

      {/* Bell (ACTIVE PAGE) */}
      <div
        onClick={() => navigate("/notifications")}
        style={{
          position: "relative",
          cursor: "pointer",
          padding: "6px",
          borderRadius: "8px",
          background: "rgba(95,149,152,0.25)", // active highlight
        }}
      >
        <FiBell size={22} color="#E2E8F0" />

        {unreadCount > 0 && (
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
            {formatUnread(unreadCount)}
          </span>
        )}
      </div>

      <span
  onClick={() => setShowLogout(true)} // ⭐ opens modal instead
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

      {/* =========================================================
                      🔔 MAIN NOTIFICATION CENTER
      ========================================================= */}
      <div style={{ flex: 1, display: "flex", gap: "20px", padding: "24px 32px" }}>
        
        {/* ===== LEFT: NOTIFICATION LIST ===== */}
        <div
          style={{
            width: "320px",
            background: colors.white,
            borderRadius: "18px",
            border: `1px solid ${colors.border}`,
            boxShadow: "0 8px 30px rgba(6,30,41,0.06)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* TITLE */}
          

          {/* FILTER BUTTONS */}
          <div style={{ padding: "12px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {["all", "alumni", "message", "mentorship", "student", "system"].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                style={{
                  padding: "6px 10px",
                  borderRadius: "8px",
                  border: "none",
                  background: category === cat ? colors.secondary : colors.card,
                  color: category === cat ? "#fff" : colors.textPrimary,
                  fontSize: "12px",
                  cursor: "pointer",
                  textTransform: "capitalize",
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* LIST */}
          <div style={{ overflowY: "auto" }}>
            {filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => openNotification(notif)}
                style={{
                  padding: "14px 16px",
                  cursor: "pointer",
                  borderTop: `1px solid ${colors.border}`,
                  background:
                    selectedNotification?.id === notif.id
                      ? colors.activeItem
                      : "transparent",
                }}
              >
                <div style={{ fontWeight: 600, fontSize: "14px", color: colors.textPrimary }}>
                  {notif.title}
                </div>
                <div style={{ fontSize: "12px", color: colors.textSecondary, marginTop: "4px" }}>
                  {timeLabel(notif.time)}
                </div>

                {notif.unread && (
                  <span
                    style={{
                      marginTop: "6px",
                      display: "inline-block",
                      background: colors.badge,
                      color: "#fff",
                      borderRadius: "999px",
                      padding: "2px 8px",
                      fontSize: "10px",
                      fontWeight: 700,
                    }}
                  >
                    New
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ===== RIGHT: NOTIFICATION DETAILS ===== */}
        <div
          style={{
            flex: 1,
            background: colors.white,
            borderRadius: "18px",
            border: `1px solid ${colors.border}`,
            boxShadow: "0 8px 30px rgba(6,30,41,0.06)",
            padding: "24px",
          }}
        >
          {!selectedNotification ? (
            <div
              style={{
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: colors.textSecondary,
                fontSize: "16px",
                fontWeight: 500,
              }}
            >
              Select a notification to view details
            </div>
          ) : (
            <>
              <h2 style={{ marginBottom: "10px", color: colors.textPrimary }}>
                {selectedNotification.title}
              </h2>

              <p style={{ color: colors.textSecondary, marginBottom: "20px" }}>
                {timeLabel(selectedNotification.time)} · Notification
              </p>

              <div
                style={{
                  padding: "18px",
                  borderRadius: "12px",
background: colors.card, // ⭐ match dashboard cards
                  border: `1px solid ${colors.border}`,
                  fontSize: "15px",
                  lineHeight: "1.6",
                  color: colors.textPrimary,
                }}
              >
                {selectedNotification.message}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;