import React, { useState, useRef, useEffect } from "react";
import { Avatar } from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import logo from "../assets/gradlink-dark.png";
import useWebSocketNotifications, { getIcon } from "../hooks/useWebSocketNotifications";
import useUnreadMessages from "../hooks/useUnreadMessages";

const IcoSchool = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M6 12v5a6 3 0 0 0 12 0v-5"/></svg>;
const IcoWork = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>;
const IcoPeople = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const IcoArticle = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>;
const IcoEvent = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");
  const dropdownRef = useRef(null);
  const { theme, toggleTheme, colors } = { theme: "light", toggleTheme: () => {}, colors: { bg: "#F4F7FA", card: "#FFFFFF", border: "#E5E7EB", textPrimary: "#0F0E0E", textSecondary: "#6B7280" } };
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const { notifications, unreadCount, markAllRead, markRead } = useWebSocketNotifications(loggedInUser?.id, "Alumni");
  const { unreadCount: unreadMessages } = useUnreadMessages(loggedInUser?.id, "Alumni");

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({ studentsMentored: 0, postsCount: 0 });
  const [pendingRequests, setPendingRequests] = useState([]);
  const [events, setEvents] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const id = loggedInUser.id;
    if (!id) return;

    const safeJson = (r) => r.ok ? r.json() : Promise.resolve(null);

    // Fetch all in parallel
    Promise.all([
      fetch(`http://localhost:8080/api/alumni/${id}`).then(safeJson),
      fetch(`http://localhost:8080/api/alumni/${id}/stats`).then(safeJson),
      fetch(`http://localhost:8080/api/mentorship/alumni/${id}/status/Pending`).then(safeJson),
      fetch(`http://localhost:8080/api/events`).then(safeJson),
      fetch(`http://localhost:8080/api/alumni/search`).then(safeJson),
    ]).then(([profileData, statsData, mentorData, eventsData, alumniData]) => {
      if (profileData?.id) {
        setProfile(profileData);
        localStorage.setItem("user", JSON.stringify(profileData));
      }
      if (statsData) setStats(statsData);
      if (Array.isArray(mentorData)) setPendingRequests(mentorData.slice(0, 3));
      if (Array.isArray(eventsData)) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const upcoming = eventsData
          .filter((e) => e.status === "Upcoming" && e.date && new Date(e.date) >= today)
          .sort((a, b) => new Date(a.date) - new Date(b.date))
          .slice(0, 3);
        setEvents(upcoming);
      }
      if (Array.isArray(alumniData)) {
        setSuggestions(alumniData.filter((a) => a.id !== id).slice(0, 3));
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target))
        setShowNotifications(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const user = profile || loggedInUser;

  const calcCompletion = () => {
    if (!user) return 0;
    const fields = [user.name, user.email, user.phone, user.department, user.batch, user.jobTitle, user.about, user.linkedin];
    const filled = fields.filter(Boolean).length;
    return Math.round((filled / fields.length) * 100);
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

  const completion = calcCompletion();

  const allPages = [
    { label: "Profile", path: "/alumni-profile" },
  ];

  const card = {
    background: colors.card,
    borderRadius: 16,
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    marginBottom: 20,
    padding: 20,
    color: colors.textPrimary,
  };

  return (
    <div style={{ background: colors.bg, minHeight: "100vh", fontFamily: "Segoe UI, sans-serif" }}>

      {/* NOTIFICATION FULL POPUP */}
      {selectedNotif && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)", zIndex: 9998, display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={() => setSelectedNotif(null)}>
          <div style={{ background: colors.card, borderRadius: 18, padding: "28px 30px", width: 460, boxShadow: "0 20px 60px rgba(0,0,0,0.2)", position: "relative" }}
            onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedNotif(null)}
              style={{ position: "absolute", top: 14, right: 16, background: "#F3F4F6", border: "none", borderRadius: "50%", width: 30, height: 30, cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: "#E8F4F8", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>{getIcon(selectedNotif.type)}</div>
            <h3 style={{ margin: "0 0 6px", fontSize: 17, fontWeight: 700, color: colors.textPrimary }}>{selectedNotif.type?.replace(/_/g, " ")}</h3>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: colors.textSecondary }}>{timeAgo(selectedNotif.createdAt)}</p>
            <div style={{ background: colors.bg, borderRadius: 12, padding: "16px", fontSize: 14, color: colors.textPrimary, lineHeight: 1.7, border: `1px solid ${colors.border}` }}>
              {selectedNotif.message}
            </div>
            <button onClick={() => { setSelectedNotif(null); navigate("/alumni-dashboard"); }}
              style={{ marginTop: 18, width: "100%", padding: "10px", background: "#1D546D", color: "#fff", border: "none", borderRadius: 10, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* LOGOUT MODAL */}
      <AnimatePresence>
        {showLogout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.45)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.2 }}
              style={{ background: colors.card, padding: "28px 30px", borderRadius: 12, width: 340, textAlign: "center", boxShadow: "0 14px 35px rgba(6,30,41,0.15)", border: `1px solid ${colors.border}` }}>
              <div style={{ width: 50, height: 50, borderRadius: 12, background: colors.bg, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 20 }}>⎋</div>
              <h3 style={{ color: colors.textPrimary, marginBottom: 6, fontSize: 18, fontWeight: 600 }}>Confirm Logout</h3>
              <p style={{ fontSize: 13.5, color: colors.textSecondary, marginBottom: 24, lineHeight: 1.6 }}>You are about to logout from the Alumni Dashboard.</p>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setShowLogout(false)} style={{ flex: 1, padding: 10, borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.card, color: colors.textPrimary, fontWeight: 500, cursor: "pointer" }}>Cancel</button>
                <button onClick={() => { localStorage.clear(); navigate("/login"); }} style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: "#1D546D", color: "white", fontWeight: 600, cursor: "pointer" }}>Logout</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER */}
      <header style={{ background: "#041822", borderBottom: "1px solid #0a2535", position: "sticky", top: 0, zIndex: 1000 }}>
        <div style={{ maxWidth: "1250px", margin: "0 auto", padding: "0 24px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", boxSizing: "border-box" }}>
          <img src={logo} alt="GradLink" style={{ height: 48, objectFit: "contain", cursor: "pointer" }} onClick={() => navigate("/alumni-dashboard")} />

          <div style={{ display: "flex", alignItems: "center", gap: 26 }} ref={dropdownRef}>
            {/* Outside nav: Mentorship, Posts, Directory */}
            {[["Mentorship", "/alumni-mentorship"], ["Posts", "/alumni-post"], ["Directory", "/directory"], ["Career", "/alumni-career"], ["Internships", "/alumni-internships"], ["Workshops", "/alumni-workshops"], ["Sessions", "/alumni/mentoring-session"], ["Badges", "/alumni-badges"]].map(([label, path]) => (
              <span key={label} onClick={() => navigate(path)}
                style={{ cursor: "pointer", fontSize: 14, color: location.pathname === path ? "#5F9598" : "#E2E8F0", fontWeight: location.pathname === path ? 600 : 500, borderBottom: location.pathname === path ? "2px solid #5F9598" : "2px solid transparent", paddingBottom: 2, transition: "all 0.2s ease" }}>
                {label}
              </span>
            ))}
            {/* Bell */}
            <div style={{ position: "relative" }}>
              <div style={{ position: "relative", cursor: "pointer", padding: 6, borderRadius: 8 }} onClick={() => setShowNotifications((p) => !p)}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E2E8F0" strokeWidth="2">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
                {unreadCount > 0 && (
                  <span style={{ position: "absolute", top: -6, right: -6, background: "#EF4444", color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: "50%", width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 2px #041822" }}>
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </div>
              {showNotifications && (
                <div style={{ position: "absolute", top: 40, right: 0, width: 320, background: colors.card, borderRadius: 14, boxShadow: "0 10px 40px rgba(0,0,0,0.18)", zIndex: 999, overflow: "hidden" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderBottom: `1px solid ${colors.border}` }}>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: colors.textPrimary }}>🔔 Notifications</p>
                    <span onClick={() => { setShowNotifications(false); navigate("/alumni-notifications"); }}
                      style={{ fontSize: 12, color: "#1D546D", cursor: "pointer", fontWeight: 600 }}>View All</span>
                  </div>
                  <div style={{ maxHeight: 320, overflowY: "auto" }}>
                    {notifications.length === 0 ? (
                      <p style={{ padding: "20px 16px", fontSize: 13, color: colors.textSecondary, textAlign: "center" }}>No notifications yet</p>
                    ) : notifications.slice(0, 6).map((n) => (
                      <div key={n.id}
                        onClick={() => { setShowNotifications(false); setSelectedNotif(n); markRead(n.id); }}
                        style={{ display: "flex", gap: 10, padding: "11px 16px", borderBottom: `1px solid ${colors.border}`, cursor: "pointer", background: !n.read ? "#F0F9FF" : "transparent", transition: "background 0.15s" }}
                        onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                        onMouseLeave={e => e.currentTarget.style.background = !n.read ? "#F0F9FF" : "transparent"}>
                        <span style={{ fontSize: 20, flexShrink: 0 }}>{getIcon(n.type)}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ margin: 0, fontSize: 13, fontWeight: n.read ? 400 : 600, color: colors.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {n.message?.length > 55 ? n.message.slice(0, 55) + "..." : n.message}
                          </p>
                          <p style={{ margin: "2px 0 0", fontSize: 11, color: colors.textSecondary }}>{timeAgo(n.createdAt)}</p>
                        </div>
                        {!n.read && <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#EF4444", flexShrink: 0, marginTop: 4 }} />}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Inbox */}
            <div onClick={() => navigate("/alumni-inbox")} style={{ position: "relative", cursor: "pointer", padding: 6, borderRadius: 8, display: "flex", alignItems: "center" }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#E2E8F0" strokeWidth="2">
                <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/>
              </svg>
              {unreadMessages > 0 && (
                <span style={{ position: "absolute", top: -6, right: -6, background: "#EF4444", color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: "50%", width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 2px #041822" }}>
                  {unreadMessages > 9 ? "9+" : unreadMessages}
                </span>
              )}
            </div>

            {/* Theme toggle removed */}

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
                    {allPages.map(p => (
                      <div key={p.path}
                        onClick={() => { setShowMenu(false); navigate(p.path); }}
                        style={{ padding: "11px 16px", fontSize: 13, fontWeight: location.pathname === p.path ? 700 : 500, color: location.pathname === p.path ? "#1D546D" : "#0F0E0E", background: location.pathname === p.path ? "#F0F9FF" : "transparent", cursor: "pointer", borderBottom: "1px solid #F3F4F6" }}
                        onMouseEnter={e => e.currentTarget.style.background = "#F8FAFC"}
                        onMouseLeave={e => e.currentTarget.style.background = location.pathname === p.path ? "#F0F9FF" : "transparent"}>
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

      {/* MAIN GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr 300px", gap: 24, padding: "28px 40px", boxSizing: "border-box" }}>

        {/* LEFT */}
        <div>
          {/* Profile Card */}
          <div style={card}>
            <div style={{ textAlign: "center", paddingBottom: 16, borderBottom: `1px solid ${colors.border}` }}>
              <Avatar style={{ width: 72, height: 72, margin: "0 auto 10px", background: "#1D546D", fontSize: 28, fontWeight: 700 }}>
                {user.name?.charAt(0)?.toUpperCase() || "A"}
              </Avatar>
              <h3 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700, color: colors.textPrimary }}>{user.name || "Alumni"}</h3>
              {user.jobTitle && <p style={{ margin: "0 0 4px", fontSize: 13, color: "#1D546D", fontWeight: 500 }}>{user.jobTitle}</p>}
              <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap", marginTop: 6 }}>
                {user.department && (
                  <span style={{ fontSize: 12, background: "#e8f0f2", color: "#374151", padding: "3px 10px", borderRadius: 20, display: "flex", alignItems: "center", gap: 4 }}>
                    <IcoSchool />{user.department}
                  </span>
                )}
                {user.batch && (
                  <span style={{ fontSize: 12, background: "#e8f0f2", color: "#374151", padding: "3px 10px", borderRadius: 20, display: "flex", alignItems: "center", gap: 4 }}>
                    <IcoWork />Batch {user.batch}
                  </span>
                )}
              </div>
            </div>
            {/* Profile Completion */}
            <div style={{ paddingTop: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                <span style={{ color: colors.textSecondary }}>Profile Completion</span>
                <span style={{ fontWeight: 700, color: "#1D546D" }}>{completion}%</span>
              </div>
              <div style={{ height: 7, background: colors.border, borderRadius: 10, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${completion}%`, background: "linear-gradient(90deg, #1D546D, #5F9598)", borderRadius: 10, transition: "width 0.6s ease" }} />
              </div>
              {completion < 100 && (
                <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 6 }}>
                  Complete your profile to improve visibility
                </p>
              )}
            </div>
          </div>

          {/* Impact Stats */}
          <div style={card}>
            <p style={{ fontWeight: 700, fontSize: 14, marginBottom: 14, color: colors.textPrimary }}>Alumni Impact</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                { icon: <IcoPeople />, value: stats.studentsMentored, label: "Mentored" },
                { icon: <IcoArticle />, value: stats.postsCount, label: "Posts" },
              ].map((s) => (
                <div key={s.label} style={{ background: colors.bg, borderRadius: 12, padding: "12px 10px", textAlign: "center" }}>
                  {s.icon}
                  <p style={{ fontSize: 22, fontWeight: 800, color: "#1D546D", margin: "4px 0 2px" }}>{s.value}</p>
                  <p style={{ fontSize: 12, color: colors.textSecondary, margin: 0 }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div style={card}>
            <p style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, color: colors.textPrimary }}>Quick Links</p>
            {[
              { label: "Edit Profile", path: "/alumni-profile" },
              { label: "Career Timeline", path: "/alumni-career" },
              { label: "Mentorship Requests", path: "/alumni-mentorship" },
              { label: "Post Opportunity", path: "/alumni-internships" },
              { label: "My Workshops", path: "/alumni-workshops" },
              { label: "My Posts", path: "/alumni-post" },
              { label: "🏅 My Badges", path: "/alumni-badges" },
            ].map((l) => (
              <div key={l.path} onClick={() => navigate(l.path)}
                style={{ padding: "8px 0", borderBottom: `1px solid ${colors.border}`, fontSize: 13, color: "#1D546D", cursor: "pointer", fontWeight: 500 }}>
                → {l.label}
              </div>
            ))}
          </div>
        </div>

        {/* CENTER */}
        <div>
          {/* Quick Actions */}
          <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
            {[
              { label: "Offer Mentorship", path: "/alumni-mentorship" },
              { label: "Post Opportunity", path: "/alumni-internships" },
              { label: "Share Update", path: "/alumni-post" },
              { label: "Browse Directory", path: "/directory" },
            ].map((a) => (
              <button key={a.label} onClick={() => navigate(a.path)}
                style={{ flex: 1, padding: "10px 0", borderRadius: 25, border: "none", background: "linear-gradient(135deg, #1D546D, #5F9598)", color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                {a.label}
              </button>
            ))}
          </div>

          {/* Pending Mentorship Requests */}
          <div style={card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <p style={{ fontWeight: 700, fontSize: 14, margin: 0, color: colors.textPrimary }}>Pending Mentorship Requests</p>
              <span onClick={() => navigate("/alumni-mentorship")} style={{ fontSize: 12, color: "#1D546D", cursor: "pointer", fontWeight: 600 }}>View All</span>
            </div>
            {pendingRequests.length === 0 ? (
              <p style={{ fontSize: 13, color: colors.textSecondary }}>No pending requests.</p>
            ) : pendingRequests.map((r) => (
              <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: `1px solid ${colors.border}` }}>
                <Avatar style={{ width: 38, height: 38, background: "#5F9598", fontSize: 15 }}>S</Avatar>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: colors.textPrimary }}>Student #{r.studentId}</p>
                  <p style={{ margin: 0, fontSize: 12, color: colors.textSecondary }}>{r.message || "Requesting mentorship"}</p>
                </div>
                <span style={{ fontSize: 11, background: "#FEF3C7", color: "#92400E", padding: "3px 10px", borderRadius: 20, fontWeight: 600 }}>Pending</span>
              </div>
            ))}
          </div>

          {/* Upcoming Events */}
          <div style={card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <p style={{ fontWeight: 700, fontSize: 14, margin: 0, color: colors.textPrimary }}>Upcoming Events</p>
              <span style={{ fontSize: 12, color: "#1D546D", fontWeight: 600 }}>Faculty Events</span>
            </div>
            {events.length === 0 ? (
              <p style={{ fontSize: 13, color: colors.textSecondary }}>No upcoming events.</p>
            ) : events.map((e) => (
              <div key={e.id} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "10px 0", borderBottom: `1px solid ${colors.border}` }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: "#e8f0f2", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <IcoEvent />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: colors.textPrimary }}>{e.title}</p>
                  <p style={{ margin: "2px 0 0", fontSize: 12, color: colors.textSecondary }}>{e.date}{e.time ? ` • ${e.time}` : ""} • {e.location}</p>
                  <span style={{ fontSize: 11, color: "#5F9598", fontWeight: 500 }}>{e.type}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        <div>
          {/* Welcome Banner */}
          <div style={{ ...card, background: "linear-gradient(135deg, #041822, #1D546D)", color: "#fff", marginBottom: 20 }}>
            <p style={{ fontSize: 13, opacity: 0.8, margin: "0 0 4px" }}>Welcome back,</p>
            <h3 style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 700 }}>{user.name?.split(" ")[0] || "Alumni"} 👋</h3>
            <p style={{ fontSize: 12, opacity: 0.75, margin: 0 }}>{user.department || ""}{user.batch ? ` • Batch ${user.batch}` : ""}</p>
          </div>

          {/* Connect with Alumni */}
          <div style={card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <p style={{ fontWeight: 700, fontSize: 14, margin: 0, color: colors.textPrimary }}>Connect with Alumni</p>
              <span onClick={() => navigate("/directory")} style={{ fontSize: 12, color: "#1D546D", cursor: "pointer", fontWeight: 600 }}>See All</span>
            </div>
            {suggestions.length === 0 ? (
              <p style={{ fontSize: 13, color: colors.textSecondary }}>No suggestions available.</p>
            ) : suggestions.map((a, i) => (
              <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: i < suggestions.length - 1 ? `1px solid ${colors.border}` : "none" }}>
                <Avatar style={{ width: 36, height: 36, background: "#1D546D", fontSize: 14, fontWeight: 700 }}>
                  {a.name?.charAt(0)?.toUpperCase()}
                </Avatar>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: colors.textPrimary }}>{a.name}</p>
                  <p style={{ margin: 0, fontSize: 12, color: colors.textSecondary }}>{a.department || ""}{a.batch ? ` • ${a.batch}` : ""}</p>
                </div>
                <button onClick={() => navigate(`/alumni/${a.id}`)}
                  style={{ fontSize: 11, padding: "4px 10px", borderRadius: 20, border: "1px solid #1D546D", background: "transparent", color: "#1D546D", cursor: "pointer", fontWeight: 600 }}>
                  View
                </button>
              </div>
            ))}
          </div>

          {/* Profile Tips */}
          {completion < 100 && (
            <div style={{ ...card, border: "1px solid #e8f0f2" }}>
              <p style={{ fontWeight: 700, fontSize: 14, margin: "0 0 10px", color: colors.textPrimary }}>Complete Your Profile</p>
              {[
                { field: user.phone, label: "Add phone number" },
                { field: user.jobTitle, label: "Add job title" },
                { field: user.about, label: "Write your bio" },
                { field: user.linkedin, label: "Add LinkedIn URL" },
              ].filter((t) => !t.field).map((t) => (
                <div key={t.label} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", fontSize: 13, color: colors.textSecondary }}>
                  <span style={{ color: "#F59E0B" }}>○</span> {t.label}
                </div>
              ))}
              <button onClick={() => navigate("/alumni-profile")}
                style={{ marginTop: 12, width: "100%", padding: "8px 0", borderRadius: 8, border: "none", background: "#1D546D", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                Edit Profile
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
