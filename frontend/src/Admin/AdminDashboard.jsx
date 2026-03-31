import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Cell, RadialBarChart, RadialBar, Legend,
} from "recharts";
import logo from "../assets/sample.png";
import useWebSocketNotifications, { getIcon } from "../hooks/useWebSocketNotifications";
import useUnreadMessages from "../hooks/useUnreadMessages";

const IcoUsers = ({ color = "currentColor", size = 20 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const IcoCalendar = ({ color = "currentColor", size = 20 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
const IcoTrend = ({ color = "currentColor", size = 20 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>;
const IcoMsg = ({ color = "currentColor", size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
const IcoArrow = ({ color = "currentColor", size = 14 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>;
const IcoActivity = ({ color = "currentColor", size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>;

const C = {
  bg: "#F0F4F8", card: "#FFFFFF", header: "#0F0E0E",
  textPrimary: "#0F0E0E", textSecondary: "#6B7280",
  accent: "#1D546D", border: "#E5E7EB",
};

const roleColor = (role) => {
  const map = {
    Alumni:  { bg: "#EFF6FF", color: "#3B82F6" },
    Faculty: { bg: "#F5F3FF", color: "#8B5CF6" },
    Student: { bg: "#ECFDF5", color: "#10B981" },
    Admin:   { bg: "#FFFBEB", color: "#F59E0B" },
  };
  return map[role] || { bg: "#F3F4F6", color: "#6B7280" };
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#fff", border: "1px solid #E5E7EB", borderRadius: 10, padding: "10px 14px", fontSize: 13, boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}>
      <p style={{ margin: 0, fontWeight: 700, color: "#0F0E0E" }}>{label || payload[0].name}</p>
      <p style={{ margin: "4px 0 0", color: "#1D546D" }}>{payload[0].value}</p>
    </div>
  );
};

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

const AdminDashboard = () => {
  const navigate = useNavigate();
  const admin = JSON.parse(localStorage.getItem("user") || "{}");
  const { notifications, unreadCount, markAllRead, markRead } = useWebSocketNotifications(admin?.id, "Admin");
  const { unreadCount: unreadMessages } = useUnreadMessages(admin?.id, "Admin");
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const [showLogout, setShowLogout] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [queries, setQueries] = useState([]);
  const [querySearch, setQuerySearch] = useState("");
  const [queryRole, setQueryRole] = useState("All");
  const [stats, setStats] = useState({
    totalAlumni: 0, totalFaculty: 0, totalStudents: 0,
    totalEvents: 0, pendingAlumni: 0, pendingFaculty: 0,
    pendingStudents: 0, activeMentorships: 0,
  });
  const [alumni, setAlumni] = useState([]);
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch("http://localhost:8080/api/contact/all")
      .then((r) => r.ok ? r.json() : [])
      .then((d) => setQueries(Array.isArray(d) ? d : []))
      .catch(() => {});
    fetch("http://localhost:8080/api/admin/stats")
      .then((r) => r.ok ? r.json() : {})
      .then((d) => setStats((s) => ({ ...s, ...d })))
      .catch(() => {});
    fetch("http://localhost:8080/api/alumni")
      .then(r => r.ok ? r.json() : []).then(d => setAlumni(Array.isArray(d) ? d : [])).catch(() => {});
    fetch("http://localhost:8080/api/student")
      .then(r => r.ok ? r.json() : []).then(d => setStudents(Array.isArray(d) ? d : [])).catch(() => {});
    fetch("http://localhost:8080/api/faculty")
      .then(r => r.ok ? r.json() : []).then(d => setFaculty(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  const quickActions = [
    { title: "Manage Alumni",    path: "/admin/manage-alumni" },
    { title: "Manage Faculty",   path: "/admin/manage-faculty" },
    { title: "Manage Students",  path: "/admin/manage-students" },
    { title: "View All Events",  path: "/admin/events" },
    { title: "User Approvals",   path: "/admin/approvals" },
    { title: "View Queries",     path: "/admin/queries" },
    { title: "Inbox",            path: "/admin/inbox" },
    { title: "Profile Settings", path: "/admin-profile" },
  ];

  const filteredQueries = [...queries]
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
    .slice(0, 2)
    .filter((q) => {
      const s = querySearch.toLowerCase();
      return (
        (q.name.toLowerCase().includes(s) || q.email.toLowerCase().includes(s) || q.message.toLowerCase().includes(s)) &&
        (queryRole === "All" || q.role === queryRole)
      );
    });

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "'Segoe UI', sans-serif" }}>

      {/* Notification Full Popup */}
      {selectedNotif && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)", zIndex: 9998, display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={() => setSelectedNotif(null)}>
          <div style={{ background: C.card, borderRadius: 18, padding: "28px 30px", width: 460, boxShadow: "0 20px 60px rgba(0,0,0,0.2)", position: "relative" }}
            onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedNotif(null)}
              style={{ position: "absolute", top: 14, right: 16, background: "#F3F4F6", border: "none", borderRadius: "50%", width: 30, height: 30, cursor: "pointer", fontSize: 16 }}>✕</button>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: "#E8F4F8", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>{getIcon(selectedNotif.type)}</div>
            <h3 style={{ margin: "0 0 6px", fontSize: 17, fontWeight: 700, color: C.textPrimary }}>{selectedNotif.type?.replace(/_/g, " ")}</h3>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: C.textSecondary }}>{timeAgo(selectedNotif.createdAt)}</p>
            <div style={{ background: C.bg, borderRadius: 12, padding: 16, fontSize: 14, color: C.textPrimary, lineHeight: 1.7, border: `1px solid ${C.border}` }}>
              {selectedNotif.message}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
              <button onClick={() => { setSelectedNotif(null); navigate("/admin/notifications"); }}
                style={{ flex: 1, padding: 10, background: C.accent, color: "#fff", border: "none", borderRadius: 10, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                View All Notifications
              </button>
              <button onClick={() => setSelectedNotif(null)}
                style={{ flex: 1, padding: 10, background: "#fff", color: C.textPrimary, border: `1px solid ${C.border}`, borderRadius: 10, fontWeight: 500, fontSize: 13, cursor: "pointer" }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logout Modal */}
      <AnimatePresence>
        {showLogout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.45)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.2 }}
              style={{ background: C.card, padding: "28px 30px", borderRadius: 14, width: 340, textAlign: "center", boxShadow: "0 14px 35px rgba(6,30,41,0.15)", border: `1px solid ${C.border}` }}>
              <div style={{ width: 50, height: 50, borderRadius: 12, background: "#FEF2F2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 20 }}>⎋</div>
              <h3 style={{ color: C.textPrimary, marginBottom: 6, fontSize: 18, fontWeight: 700 }}>Confirm Logout</h3>
              <p style={{ fontSize: 13.5, color: C.textSecondary, marginBottom: 24, lineHeight: 1.6 }}>You are about to logout from the Admin Dashboard.</p>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setShowLogout(false)} style={{ flex: 1, padding: 10, borderRadius: 8, border: `1px solid ${C.border}`, background: C.card, color: C.textPrimary, fontWeight: 500, cursor: "pointer" }}>Cancel</button>
                <button onClick={() => navigate("/login")} style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: C.accent, color: "#fff", fontWeight: 600, cursor: "pointer" }}>Logout</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header style={{ background: C.header, position: "sticky", top: 0, zIndex: 1000 }}>
        <div style={{ maxWidth: "1250px", margin: "0 auto", padding: "0 24px", height: 64, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <img src={logo} alt="GradLink" style={{ height: 48, cursor: "pointer" }} onClick={() => navigate("/admin-dashboard")} />
        <div style={{ display: "flex", alignItems: "center", gap: 26, fontSize: 14, fontWeight: 500, color: "#E2E8F0" }}>

          {/* Nav links */}
          {[
            ["Alumni",    "/admin/manage-alumni"],
            ["Faculty",   "/admin/manage-faculty"],
            ["Students",  "/admin/manage-students"],
            ["Events",    "/admin/events"],
            ["Queries",   "/admin/queries"],
            ["Approvals", "/admin/approvals"],
          ].map(([label, path]) => (
            <span key={label} onClick={() => navigate(path)}
              style={{ cursor: "pointer", fontSize: 14, fontWeight: 500, color: "#E2E8F0", borderBottom: "2px solid transparent", paddingBottom: 2 }}>{label}</span>
          ))}

          {/* Inbox SVG icon */}
          <div onClick={() => navigate("/admin/inbox")} style={{ position: "relative", cursor: "pointer", padding: 6, borderRadius: 8, display: "flex", alignItems: "center" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E2E8F0" strokeWidth="2">
              <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/>
            </svg>
            {unreadMessages > 0 && (
              <span style={{ position: "absolute", top: -6, right: -6, background: "#EF4444", color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: "50%", width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 2px #0F0E0E" }}>
                {unreadMessages > 9 ? "9+" : unreadMessages}
              </span>
            )}
          </div>

          {/* Notification Bell */}
          <div style={{ position: "relative" }}>
            <div style={{ position: "relative", cursor: "pointer", padding: 6, borderRadius: 8 }} onClick={() => setShowNotifications(p => !p)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E2E8F0" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              {unreadCount > 0 && (
                <span style={{ position: "absolute", top: -6, right: -6, background: "#EF4444", borderRadius: "50%", fontSize: 10, color: "#fff", fontWeight: 700, width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 2px #0F0E0E" }}>
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </div>
            {showNotifications && (
              <div style={{ position: "absolute", top: 40, right: 0, width: 320, background: C.card, borderRadius: 14, boxShadow: "0 10px 40px rgba(0,0,0,0.18)", zIndex: 999, overflow: "hidden" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderBottom: `1px solid ${C.border}` }}>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: C.textPrimary }}>🔔 Notifications</p>
                  <span onClick={() => { setShowNotifications(false); navigate("/admin/notifications"); }}
                    style={{ fontSize: 12, color: C.accent, cursor: "pointer", fontWeight: 600 }}>View All</span>
                </div>
                <div style={{ maxHeight: 320, overflowY: "auto" }}>
                  {notifications.length === 0 ? (
                    <p style={{ padding: "20px 16px", fontSize: 13, color: C.textSecondary, textAlign: "center" }}>No notifications yet</p>
                  ) : notifications.slice(0, 6).map((n) => (
                    <div key={n.id}
                      onClick={() => { setShowNotifications(false); setSelectedNotif(n); markRead(n.id); }}
                      style={{ display: "flex", gap: 10, padding: "11px 16px", borderBottom: `1px solid ${C.border}`, cursor: "pointer", background: !n.read ? "#F0F9FF" : "transparent" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                      onMouseLeave={e => e.currentTarget.style.background = !n.read ? "#F0F9FF" : "transparent"}>
                      <span style={{ fontSize: 20, flexShrink: 0 }}>{getIcon(n.type)}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: n.read ? 400 : 600, color: C.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {n.message?.length > 55 ? n.message.slice(0, 55) + "..." : n.message}
                        </p>
                        <p style={{ margin: "2px 0 0", fontSize: 11, color: C.textSecondary }}>{timeAgo(n.createdAt)}</p>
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
              title="More">
              {[0,1,2].map(i => <span key={i} style={{ width: 4, height: 4, borderRadius: "50%", background: "#E2E8F0", display: "block" }} />)}
            </div>
            {showMenu && (
              <>
                <div style={{ position: "fixed", inset: 0, zIndex: 997 }} onClick={() => setShowMenu(false)} />
                <div style={{ position: "absolute", top: 40, right: 0, width: 210, background: "#fff", borderRadius: 12, boxShadow: "0 10px 40px rgba(0,0,0,0.18)", zIndex: 998, overflow: "hidden", border: "1px solid #E5E7EB" }}>
                  {[
                    { label: "Profile Settings", path: "/admin-profile" },
                  ].map(p => (
                    <div key={p.path}
                      onClick={() => { setShowMenu(false); navigate(p.path); }}
                      style={{ padding: "11px 16px", fontSize: 13, fontWeight: 500, color: "#0F0E0E", background: "transparent", cursor: "pointer", borderBottom: "1px solid #F3F4F6" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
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

      {/* Body */}
      <div style={{ padding: "32px 40px" }}>

        {/* Bento Grid Top */}
        <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr", gridTemplateRows: "auto auto", gap: 20, marginBottom: 24 }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
            style={{ gridRow: "1 / 3", background: "linear-gradient(145deg, #0F1E2E 0%, #1D546D 60%, #2A7A9B 100%)", borderRadius: 20, padding: "36px 32px", position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ position: "absolute", width: 260, height: 260, borderRadius: "50%", background: "rgba(255,255,255,0.04)", top: -80, right: -60 }} />
            <div style={{ position: "absolute", width: 160, height: 160, borderRadius: "50%", background: "rgba(255,255,255,0.05)", bottom: 20, right: 30 }} />
            <div style={{ position: "relative", zIndex: 1 }}>
              <span style={{ background: "rgba(255,255,255,0.12)", color: "#93C5FD", fontSize: 11, fontWeight: 700, padding: "4px 14px", borderRadius: 20, letterSpacing: 1.2 }}>● LIVE DASHBOARD</span>
              <h1 style={{ color: "#fff", fontSize: 30, fontWeight: 800, margin: "16px 0 8px", lineHeight: 1.2 }}>Welcome back,<br />Admin 👋</h1>
              <p style={{ color: "#94A3B8", fontSize: 14, margin: 0, lineHeight: 1.6 }}>Monitor your alumni portal activity,<br />manage users and track growth.</p>
            </div>
            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{ display: "flex", gap: 14, marginBottom: 24, flexWrap: "wrap" }}>
                {[
                  { label: "Total Users", value: stats.totalAlumni + stats.totalFaculty + stats.totalStudents, color: "#93C5FD" },
                  { label: "Pending",     value: stats.pendingAlumni + stats.pendingFaculty + stats.pendingStudents, color: "#FCD34D" },
                  { label: "Mentorships", value: stats.activeMentorships, color: "#6EE7B7" },
                ].map((item, i) => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.08)", borderRadius: 12, padding: "14px 18px", border: "1px solid rgba(255,255,255,0.1)", minWidth: 90 }}>
                    <p style={{ margin: 0, fontSize: 24, fontWeight: 800, color: item.color }}>{item.value}</p>
                    <p style={{ margin: "4px 0 0", fontSize: 11, color: "#94A3B8" }}>{item.label}</p>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => navigate("/admin/approvals")} style={{ padding: "10px 22px", background: "#fff", color: "#1D546D", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Review Approvals</button>
                <button onClick={() => navigate("/admin/queries")} style={{ padding: "10px 22px", background: "rgba(255,255,255,0.1)", color: "#fff", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 10, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>View Queries</button>
              </div>
            </div>
          </motion.div>

          {[
            { title: "Total Alumni",   value: stats.totalAlumni,   icon: <IcoUsers color="#1D546D" />, color: "#1D546D", bg: "#E8F4F8" },
            { title: "Total Faculty",  value: stats.totalFaculty,  icon: <IcoTrend color="#0EA5E9" />, color: "#0EA5E9", bg: "#E0F2FE" },
            { title: "Total Students", value: stats.totalStudents, icon: <IcoUsers color="#10B981" />, color: "#10B981", bg: "#ECFDF5" },
            { title: "Total Events",   value: stats.totalEvents,   icon: <IcoCalendar color="#8B5CF6" />, color: "#8B5CF6", bg: "#F5F3FF" },
          ].map((s, i) => (
            <motion.div key={i} whileHover={{ y: -4 }} transition={{ duration: 0.2 }}
              style={{ background: C.card, borderRadius: 16, padding: "20px 22px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", color: s.color, flexShrink: 0 }}>{s.icon}</div>
              <div>
                <p style={{ margin: 0, fontSize: 24, fontWeight: 800, color: C.textPrimary }}>{s.value}</p>
                <p style={{ margin: "2px 0 0", fontSize: 12, color: C.textSecondary }}>{s.title}</p>
              </div>
              <IcoArrow color={s.color} />
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr 1fr", gap: 20, marginBottom: 24 }}>

          {/* Radial Bar — User Role Overview */}
          <div style={{ background: C.card, borderRadius: 18, padding: "24px 20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: `1px solid ${C.border}` }}>
            <p style={{ margin: "0 0 2px", fontWeight: 700, fontSize: 15, color: C.textPrimary }}>User Role Overview</p>
            <p style={{ margin: "0 0 8px", fontSize: 12, color: C.textSecondary }}>Breakdown by role</p>
            <ResponsiveContainer width="100%" height={220}>
              <RadialBarChart
                cx="50%" cy="50%" innerRadius={30} outerRadius={90}
                data={[
                  { name: "Students", value: stats.totalStudents, fill: "#10B981" },
                  { name: "Alumni",   value: stats.totalAlumni,   fill: "#1D546D" },
                  { name: "Faculty",  value: stats.totalFaculty,  fill: "#8B5CF6" },
                ]}
                startAngle={180} endAngle={-180}>
                <RadialBar dataKey="value" cornerRadius={6} background={{ fill: "#F1F5F9" }} />
                <Legend iconType="circle" iconSize={10} formatter={v => <span style={{ fontSize: 12, color: C.textPrimary }}>{v}</span>} />
                <Tooltip content={<CustomTooltip />} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>

          {/* Area Chart — Alumni Batch Trend */}
          <div style={{ background: C.card, borderRadius: 18, padding: "24px 20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: `1px solid ${C.border}` }}>
            <p style={{ margin: "0 0 2px", fontWeight: 700, fontSize: 15, color: C.textPrimary }}>Alumni Batch Trend</p>
            <p style={{ margin: "0 0 12px", fontSize: 12, color: C.textSecondary }}>Number of alumni per batch year</p>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart
                data={(() => {
                  const map = {};
                  alumni.forEach(a => { const b = a.batch || "N/A"; map[b] = (map[b] || 0) + 1; });
                  return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0])).map(([batch, count]) => ({ batch, count }));
                })()}
                margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="alumniGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1D546D" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#1D546D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                <XAxis dataKey="batch" tick={{ fontSize: 11, fill: C.textSecondary }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: C.textSecondary }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="count" stroke="#1D546D" strokeWidth={2.5} fill="url(#alumniGrad)" dot={{ r: 4, fill: "#1D546D" }} activeDot={{ r: 6 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Stacked Bar — Approval Status per Role */}
          <div style={{ background: C.card, borderRadius: 18, padding: "24px 20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: `1px solid ${C.border}` }}>
            <p style={{ margin: "0 0 2px", fontWeight: 700, fontSize: 15, color: C.textPrimary }}>Approval by Role</p>
            <p style={{ margin: "0 0 12px", fontSize: 12, color: C.textSecondary }}>Approved vs Pending vs Rejected</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart
                data={[
                  {
                    role: "Alumni",
                    Approved: alumni.filter(a => a.status === "Approved").length,
                    Pending:  alumni.filter(a => a.status === "Pending").length,
                    Rejected: alumni.filter(a => a.status === "Rejected").length,
                  },
                  {
                    role: "Faculty",
                    Approved: faculty.filter(f => f.status === "Approved").length,
                    Pending:  faculty.filter(f => f.status === "Pending").length,
                    Rejected: faculty.filter(f => f.status === "Rejected").length,
                  },
                  {
                    role: "Students",
                    Approved: students.filter(s => s.status === "Approved").length,
                    Pending:  students.filter(s => s.status === "Pending").length,
                    Rejected: students.filter(s => s.status === "Rejected").length,
                  },
                ]}
                margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                <XAxis dataKey="role" tick={{ fontSize: 11, fill: C.textSecondary }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: C.textSecondary }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={9} formatter={v => <span style={{ fontSize: 11, color: C.textPrimary }}>{v}</span>} />
                <Bar dataKey="Approved" stackId="a" fill="#10B981" radius={[0,0,0,0]} maxBarSize={40} />
                <Bar dataKey="Pending"  stackId="a" fill="#F59E0B" maxBarSize={40} />
                <Bar dataKey="Rejected" stackId="a" fill="#EF4444" radius={[4,4,0,0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Queries Table */}
        <div style={{ background: C.card, borderRadius: 18, padding: "26px 28px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: `1px solid ${C.border}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <IcoMsg color={C.accent} />
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: C.textPrimary }}>Recent Queries</h3>
              <span style={{ background: "#E8F4F8", color: C.accent, fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20 }}>Latest 2</span>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <input type="text" placeholder="Search queries..." value={querySearch} onChange={(e) => setQuerySearch(e.target.value)}
                style={{ padding: "8px 14px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 13, outline: "none", width: 200 }} />
              <div style={{ display: "flex", gap: 6 }}>
                {["All", "Alumni", "Faculty", "Student", "Admin"].map((role) => (
                  <button key={role} onClick={() => setQueryRole(role)}
                    style={{ padding: "6px 12px", borderRadius: 20, border: `1px solid ${C.border}`, cursor: "pointer", fontSize: 12, fontWeight: 500,
                      background: queryRole === role ? C.accent : "#fff", color: queryRole === role ? "#fff" : C.textSecondary }}>
                    {role}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: C.bg }}>
                  {["#", "Name", "Email", "Role", "Message", "Submitted At"].map((h) => (
                    <th key={h} style={{ padding: "10px 14px", textAlign: "left", color: C.textSecondary, fontWeight: 600, fontSize: 12, borderBottom: `1px solid ${C.border}` }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredQueries.length === 0 ? (
                  <tr><td colSpan={6} style={{ padding: 36, textAlign: "center", color: C.textSecondary, fontSize: 14 }}>No queries found.</td></tr>
                ) : filteredQueries.map((q, i) => {
                  const rc = roleColor(q.role);
                  return (
                    <tr key={q.id} style={{ borderBottom: `1px solid ${C.border}` }}
                      onMouseEnter={(e) => e.currentTarget.style.background = C.bg}
                      onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                      <td style={{ padding: "12px 14px", color: C.textSecondary, fontSize: 13 }}>{i + 1}</td>
                      <td style={{ padding: "12px 14px", fontWeight: 600, fontSize: 14, color: C.textPrimary }}>{q.name}</td>
                      <td style={{ padding: "12px 14px", color: C.textSecondary, fontSize: 13 }}>{q.email}</td>
                      <td style={{ padding: "12px 14px" }}><span style={{ padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: rc.bg, color: rc.color }}>{q.role}</span></td>
                      <td style={{ padding: "12px 14px", maxWidth: 280, fontSize: 13, color: "#374151", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{q.message}</td>
                      <td style={{ padding: "12px 14px", color: C.textSecondary, fontSize: 13, whiteSpace: "nowrap" }}>{q.submittedAt ? new Date(q.submittedAt).toLocaleString() : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: 18, textAlign: "right" }}>
            <button onClick={() => navigate("/admin/queries")}
              style={{ padding: "9px 22px", background: C.accent, color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 600, fontSize: 13 }}>
              View All Queries →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
