import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/gradlink-dark.png";
import { FiBell } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";

const StudentNotifications = () => {
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);

  const colors = {
    primary: "#041822",
    secondary: "#1D546D",
    accent: "#5F9598",
    pageBg: "#F3F4F4",
    white: "#FFFFFF",
    border: "#E6EEF2",
    text: "#0F172A",
    subText: "#64748B",
    activeItem: "#EAF6F8",
    badge: "#EF4444",
  };

  const [unreadMessages] = useState(3);
  const [notificationCount, setNotificationCount] = useState(4);

  const container = {
    maxWidth: "1250px",
    margin: "0 auto",
    padding: "0 24px",
  };

  const [category, setCategory] = useState("all");
  const [selectedNotification, setSelectedNotification] = useState(null);

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Mentorship Request Accepted",
      message:
        "Arun Kumar (Alumni - CSE 2018) has accepted your mentorship request. You can now schedule a session.",
      type: "mentorship",
      time: "5 min ago",
      unread: true,
    },
    {
      id: 2,
      title: "New Workshop Available",
      message:
        "Workshop on 'Full Stack Development' by TCS Alumni is now open for registration. Limited seats available.",
      type: "workshop",
      time: "2 hours ago",
      unread: true,
    },
    {
      id: 3,
      title: "Internship Opportunity",
      message:
        "New internship posted by Infosys Alumni - Software Development Intern. Apply before March 30.",
      type: "internship",
      time: "Yesterday",
      unread: false,
    },
    {
      id: 4,
      title: "Alumni Event Reminder",
      message:
        "Annual Alumni Meet 2026 is scheduled for April 10. Register now to connect with industry professionals.",
      type: "event",
      time: "2 days ago",
      unread: false,
    },
  ]);

  const filteredNotifications = useMemo(() => {
    if (category === "all") return notifications;
    return notifications.filter((n) => n.type === category);
  }, [category, notifications]);

  const openNotification = (notif) => {
    setSelectedNotification(notif);

    const updated = notifications.map((n) =>
      n.id === notif.id ? { ...n, unread: false } : n
    );
    setNotifications(updated);
    setNotificationCount(updated.filter((n) => n.unread).length);
  };

  const formatUnread = (count) => {
    if (count > 4) return "4+";
    return count;
  };

  const handleLogout = () => {
    navigate("/login");
  };

  return (
    <div
      style={{
        height: "100vh",
        background: colors.pageBg,
        display: "flex",
        flexDirection: "column",
        fontFamily: "Segoe UI, sans-serif",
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
              onClick={() => navigate("/alumni-list")}
            >
              Alumni
            </span>

            <span
              style={{ cursor: "pointer" }}
              onClick={() => navigate("/my-mentorship")}
            >
              Mentorship
            </span>

            <div
              onClick={() => navigate("/student-notifications")}
              style={{
                position: "relative",
                cursor: "pointer",
                padding: "6px",
                borderRadius: "8px",
                background: "rgba(95,149,152,0.25)",
              }}
            >
              <FiBell size={22} color="#E2E8F0" />

              {notificationCount > 0 && (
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
                  {formatUnread(notificationCount)}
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

      <div
        style={{ flex: 1, display: "flex", gap: "20px", padding: "24px 32px" }}
      >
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
          <div
            style={{
              padding: "12px",
              display: "flex",
              gap: "8px",
              flexWrap: "wrap",
            }}
          >
            {["all", "mentorship", "workshop", "internship", "event"].map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  style={{
                    padding: "6px 10px",
                    borderRadius: "8px",
                    border: "none",
                    background:
                      category === cat ? colors.secondary : "#F3F4F4",
                    color: category === cat ? "#fff" : colors.text,
                    fontSize: "12px",
                    cursor: "pointer",
                    textTransform: "capitalize",
                  }}
                >
                  {cat}
                </button>
              )
            )}
          </div>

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
                <div style={{ fontWeight: 600, fontSize: "14px" }}>
                  {notif.title}
                </div>

                <div
                  style={{
                    fontSize: "12px",
                    color: colors.subText,
                    marginTop: "4px",
                  }}
                >
                  {notif.time}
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
                color: colors.subText,
                fontSize: "16px",
                fontWeight: 500,
              }}
            >
              Select a notification to view details
            </div>
          ) : (
            <>
              <h2 style={{ marginBottom: "10px", color: colors.text }}>
                {selectedNotification.title}
              </h2>

              <p style={{ color: colors.subText, marginBottom: "20px" }}>
                {selectedNotification.time} • Student Alert
              </p>

              <div
                style={{
                  padding: "18px",
                  borderRadius: "12px",
                  background: "#FFFFFF",
                  border: `1px solid ${colors.border}`,
                  fontSize: "15px",
                  lineHeight: "1.6",
                  color: colors.text,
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

export default StudentNotifications;
