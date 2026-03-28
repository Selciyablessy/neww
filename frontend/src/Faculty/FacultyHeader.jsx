import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import logo from "../assets/gradlink-dark.png";
import useWebSocketNotifications, { getIcon } from "../hooks/useWebSocketNotifications";
import useUnreadMessages from "../hooks/useUnreadMessages";

const FacultyHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme, colors: themeColors } = useTheme();
  const [showLogout, setShowLogout] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const faculty = JSON.parse(localStorage.getItem("user") || "{}");
  const { notifications, unreadCount: notifCount, markAllRead, markRead } = useWebSocketNotifications(faculty.id, "Faculty");
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);

  const timeAgo = (dt) => {
    if (!dt) return "";
    const diff = Date.now() - new Date(dt).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return "Just now";
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };
  const { unreadCount: unreadMessages } = useUnreadMessages(faculty.id, "Faculty");

  const navItems = [
    { label: "Students",  path: "/manage-students" },
    { label: "Alumni",    path: "/alumni-interaction" },
    { label: "Workshops", path: "/faculty-workshops" },
  ];

  const allPages = [
    { label: "Dashboard",          path: "/faculty-dashboard" },
    { label: "Manage Events",      path: "/manage-events" },
    { label: "Mentorship Panel",   path: "/mentorship" },
    { label: "Reports & Analytics",path: "/reports" },
    { label: "Faculty Profile",    path: "/faculty-profile" },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Notification Detail Popup */}
      {selectedNotif && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)", zIndex: 9998, display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={() => setSelectedNotif(null)}>
          <div style={{ background: "#fff", borderRadius: 18, padding: "28px 30px", width: 460, boxShadow: "0 20px 60px rgba(0,0,0,0.2)", position: "relative" }}
            onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedNotif(null)}
              style={{ position: "absolute", top: 14, right: 16, background: "#F3F4F6", border: "none", borderRadius: "50%", width: 30, height: 30, cursor: "pointer", fontSize: 16 }}>✕</button>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: "#E8F4F8", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>{getIcon(selectedNotif.type)}</div>
            <h3 style={{ margin: "0 0 6px", fontSize: 17, fontWeight: 700, color: "#0F0E0E" }}>{selectedNotif.type?.replace(/_/g, " ")}</h3>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: "#6B7280" }}>{timeAgo(selectedNotif.createdAt)}</p>
            <div style={{ background: "#F0F4F8", borderRadius: 12, padding: 16, fontSize: 14, color: "#0F0E0E", lineHeight: 1.7, border: "1px solid #E5E7EB" }}>
              {selectedNotif.message}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
              <button onClick={() => { setSelectedNotif(null); navigate("/notifications"); }}
                style={{ flex: 1, padding: 10, background: "#1D546D", color: "#fff", border: "none", borderRadius: 10, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                View All Notifications
              </button>
              <button onClick={() => setSelectedNotif(null)}
                style={{ flex: 1, padding: 10, background: "#fff", color: "#0F0E0E", border: "1px solid #E5E7EB", borderRadius: 10, fontWeight: 500, fontSize: 13, cursor: "pointer" }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showLogout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.45)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.2 }}
              style={{ background: "#FFFFFF", padding: "28px 30px", borderRadius: "12px", width: "340px", textAlign: "center", boxShadow: "0 14px 35px rgba(6,30,41,0.15)", border: `1px solid ${themeColors.border}` }}>
              <div style={{ width: 50, height: 50, borderRadius: 12, background: "#F3F4F4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 20 }}>⎋</div>
              <h3 style={{ color: "#041822", marginBottom: 6, fontSize: 18, fontWeight: 600 }}>Confirm Logout</h3>
              <p style={{ fontSize: 13.5, color: "#6B7280", marginBottom: 24, lineHeight: 1.6 }}>You are about to logout from the Faculty Portal. Please confirm to continue.</p>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setShowLogout(false)} style={{ flex: 1, padding: 10, borderRadius: 8, border: `1px solid ${themeColors.border}`, background: "#fff", color: "#041822", fontWeight: 500, cursor: "pointer" }}>Cancel</button>
                <button onClick={() => { localStorage.clear(); navigate("/login"); }} style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: "#1D546D", color: "#fff", fontWeight: 600, cursor: "pointer" }}>Logout</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <header style={{ background: "#041822", borderBottom: `1px solid ${themeColors.border}`, position: "sticky", top: 0, zIndex: 1000 }}>
        <div style={{ maxWidth: "1250px", margin: "0 auto", padding: "0 24px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>

          {/* Logo */}
          <div onClick={() => navigate("/faculty-dashboard")} style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
            <img src={logo} alt="GradLink" style={{ height: 48, width: "auto", objectFit: "contain", display: "block" }} />
          </div>

          {/* Nav + Icons */}
          <div style={{ display: "flex", alignItems: "center", gap: 26, fontSize: 14, fontWeight: 500, color: "#E2E8F0" }}>

            {navItems.map((item) => (
              <span key={item.path} onClick={() => navigate(item.path)}
                style={{ cursor: "pointer", color: isActive(item.path) ? "#5F9598" : "#E2E8F0", fontWeight: isActive(item.path) ? 600 : 500, borderBottom: isActive(item.path) ? "2px solid #5F9598" : "2px solid transparent", paddingBottom: 2, transition: "all 0.2s" }}>
                {item.label}
              </span>
            ))}

            {/* Theme toggle */}
            <div onClick={toggleTheme} style={{ cursor: "pointer", padding: 6, borderRadius: 8 }}>
              {theme === "dark" ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E2E8F0" strokeWidth="2">
                  <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                  <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              )}
            </div>

            {/* Inbox icon with badge */}
            <div onClick={() => navigate("/inbox")} style={{ position: "relative", cursor: "pointer", padding: 6, borderRadius: 8 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={isActive("/inbox") ? "#5F9598" : "#E2E8F0"} strokeWidth="2">
                <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/>
              </svg>
              {unreadMessages > 0 && (
                <span style={{ position: "absolute", top: -6, right: -6, background: "#EF4444", color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: "50%", width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 2px #041822" }}>
                  {unreadMessages > 9 ? "9+" : unreadMessages}
                </span>
              )}
            </div>

            {/* Bell icon with dropdown */}
            <div style={{ position: "relative" }}>
              <div onClick={() => setShowNotifications(p => !p)} style={{ position: "relative", cursor: "pointer", padding: 6, borderRadius: 8 }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={isActive("/notifications") ? "#5F9598" : "#E2E8F0"} strokeWidth="2">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
                {notifCount > 0 && (
                  <span style={{ position: "absolute", top: -6, right: -6, background: "#EF4444", color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: "50%", width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 2px #041822" }}>
                    {notifCount > 9 ? "9+" : notifCount}
                  </span>
                )}
              </div>
              {showNotifications && (
                <div style={{ position: "absolute", top: 40, right: 0, width: 320, background: "#fff", borderRadius: 14, boxShadow: "0 10px 40px rgba(0,0,0,0.18)", zIndex: 999, overflow: "hidden" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderBottom: "1px solid #E5E7EB" }}>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: "#0F0E0E" }}>🔔 Notifications</p>
                    <span onClick={() => { setShowNotifications(false); navigate("/notifications"); }}
                      style={{ fontSize: 12, color: "#1D546D", cursor: "pointer", fontWeight: 600 }}>View All</span>
                  </div>
                  <div style={{ maxHeight: 320, overflowY: "auto" }}>
                    {notifications.length === 0 ? (
                      <p style={{ padding: "20px 16px", fontSize: 13, color: "#6B7280", textAlign: "center" }}>No notifications yet</p>
                    ) : notifications.slice(0, 6).map((n) => (
                      <div key={n.id}
                        onClick={() => { setShowNotifications(false); setSelectedNotif(n); markRead(n.id); }}
                        style={{ display: "flex", gap: 10, padding: "11px 16px", borderBottom: "1px solid #E5E7EB", cursor: "pointer", background: !n.read ? "#F0F9FF" : "transparent" }}
                        onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                        onMouseLeave={e => e.currentTarget.style.background = !n.read ? "#F0F9FF" : "transparent"}>
                        <span style={{ fontSize: 20, flexShrink: 0 }}>{getIcon(n.type)}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ margin: 0, fontSize: 13, fontWeight: n.read ? 400 : 600, color: "#0F0E0E", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {n.message?.length > 55 ? n.message.slice(0, 55) + "..." : n.message}
                          </p>
                          <p style={{ margin: "2px 0 0", fontSize: 11, color: "#6B7280" }}>{timeAgo(n.createdAt)}</p>
                        </div>
                        {!n.read && <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#EF4444", flexShrink: 0, marginTop: 4 }} />}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Three-dot menu */}
            <div style={{ position: "relative" }}>
              <div onClick={() => setShowMenu(p => !p)}
                style={{ cursor: "pointer", padding: "6px 8px", borderRadius: 8, display: "flex", flexDirection: "column", gap: 4, alignItems: "center", justifyContent: "center" }}
                title="All Pages">
                {[0,1,2].map(i => <span key={i} style={{ width: 4, height: 4, borderRadius: "50%", background: "#E2E8F0", display: "block" }} />)}
              </div>
              {showMenu && (
                <>
                  <div style={{ position: "fixed", inset: 0, zIndex: 997 }} onClick={() => setShowMenu(false)} />
                  <div style={{ position: "absolute", top: 40, right: 0, width: 210, background: "#fff", borderRadius: 12, boxShadow: "0 10px 40px rgba(0,0,0,0.18)", zIndex: 998, overflow: "hidden", border: "1px solid #E5E7EB" }}>
                    {allPages.map(p => (
                      <div key={p.path}
                        onClick={() => { setShowMenu(false); navigate(p.path); }}
                        style={{ padding: "11px 16px", fontSize: 13, fontWeight: isActive(p.path) ? 700 : 500, color: isActive(p.path) ? "#1D546D" : "#0F0E0E", background: isActive(p.path) ? "#F0F9FF" : "transparent", cursor: "pointer", borderBottom: "1px solid #F3F4F6" }}
                        onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                        onMouseLeave={e => e.currentTarget.style.background = isActive(p.path) ? "#F0F9FF" : "transparent"}>
                        {p.label}
                      </div>
                    ))}
                    <div
                      onClick={() => { setShowMenu(false); setShowLogout(true); }}
                      style={{ padding: "11px 16px", fontSize: 13, fontWeight: 500, color: "#EF4444", background: "transparent", cursor: "pointer", borderTop: "1px solid #E5E7EB", display: "flex", alignItems: "center", gap: 8 }}
                      onMouseEnter={e => e.currentTarget.style.background = "#FEF2F2"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                        <polyline points="16 17 21 12 16 7"/>
                        <line x1="21" y1="12" x2="9" y2="12"/>
                      </svg>
                      Logout
                    </div>
                  </div>
                </>
              )}
            </div>

          </div>
        </div>
      </header>
    </>
  );
};

export default FacultyHeader;
