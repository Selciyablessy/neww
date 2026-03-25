import React, { useState, useRef, useEffect } from "react";
import { Avatar, Badge } from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import EventNoteOutlinedIcon from "@mui/icons-material/EventNoteOutlined";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { FiSun, FiMoon } from "react-icons/fi";
import logo from "../assets/gradlink-dark.png";

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");
  const dropdownRef = useRef(null);
  const { theme, toggleTheme, colors } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const [notifications, setNotifications] = useState([]);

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

    // fetch notification count
    fetch(`http://localhost:8080/api/notifications/${id}/count`)
      .then((r) => r.ok ? r.json() : { count: 0 })
      .then((d) => setNotifCount(d.count || 0))
      .catch(() => {});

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

  const completion = calcCompletion();

  const navItems = [
    { label: "Dashboard", path: "/alumni-dashboard" },
    { label: "Profile", path: "/alumni-profile" },
    { label: "Career", path: "/alumni-career" },
    { label: "Mentorship", path: "/alumni-mentorship" },
    { label: "Internships", path: "/alumni-internships" },
    { label: "Workshops", path: "/alumni-workshops" },
    { label: "Posts", path: "/alumni-post" },
    { label: "Directory", path: "/directory" },
    { label: "Inbox", path: "/alumni-inbox" },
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
        <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 40px", boxSizing: "border-box" }}>
          <img src={logo} alt="GradLink" style={{ height: 42, objectFit: "contain", cursor: "pointer" }} onClick={() => navigate("/alumni-dashboard")} />
          <div style={{ display: "flex", alignItems: "center", gap: 28, fontSize: 14, fontWeight: 500, marginLeft: 40, flex: 1 }}>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <span key={item.path} onClick={() => navigate(item.path)}
                  style={{ cursor: "pointer", color: isActive ? "#5F9598" : "#E2E8F0", fontWeight: isActive ? 600 : 500, borderBottom: isActive ? "2px solid #5F9598" : "2px solid transparent", paddingBottom: 4, transition: "all 0.2s ease" }}>
                  {item.label}
                </span>
              );
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }} ref={dropdownRef}>
    <div style={{ position: "relative", cursor: "pointer" }} onClick={() => {
              setShowNotifications((p) => !p);
              if (!showNotifications && notifCount > 0) {
                fetch(`http://localhost:8080/api/notifications/${loggedInUser.id}/read-all`, { method: "PATCH" })
                  .then(() => setNotifCount(0)).catch(() => {});
                fetch(`http://localhost:8080/api/notifications/${loggedInUser.id}`)
                  .then((r) => r.ok ? r.json() : [])
                  .then((d) => setNotifications(Array.isArray(d) ? d : []))
                  .catch(() => {});
              }
            }}>
              <Badge badgeContent={notifCount || 0} color="error">
                <NotificationsNoneIcon style={{ color: "#E2E8F0", fontSize: 24 }} />
              </Badge>
              {showNotifications && (
                <div style={{ position: "absolute", top: 40, right: 0, width: 300, background: colors.card, borderRadius: 12, boxShadow: "0 8px 25px rgba(0,0,0,0.15)", padding: 16, zIndex: 999, color: colors.textPrimary }}>
                  <p style={{ fontWeight: 700, marginBottom: 10, fontSize: 14 }}>Notifications</p>
                  {notifications.length === 0 ? (
                    <p style={{ fontSize: 13, color: colors.textSecondary }}>No new notifications</p>
                  ) : notifications.slice(0, 5).map((n) => (
                    <div key={n.id} style={{ padding: "8px 0", borderBottom: `1px solid ${colors.border}` }}>
                      <p style={{ margin: 0, fontSize: 13, color: colors.textPrimary }}>{n.message}</p>
                      <small style={{ color: colors.textSecondary }}>{new Date(n.createdAt).toLocaleString()}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <ChatBubbleOutlineIcon onClick={() => navigate("/alumni-inbox")} style={{ color: "#E2E8F0", cursor: "pointer", fontSize: 24 }} />
            <div onClick={toggleTheme} style={{ cursor: "pointer", display: "flex", alignItems: "center" }}>
              {theme === "light" ? <FiMoon size={22} color="#E2E8F0" /> : <FiSun size={22} color="#E2E8F0" />}
            </div>
            <LogoutIcon onClick={() => setShowLogout(true)} style={{ color: "#E2E8F0", cursor: "pointer", fontSize: 24 }} />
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
                    <SchoolOutlinedIcon style={{ fontSize: 12 }} />{user.department}
                  </span>
                )}
                {user.batch && (
                  <span style={{ fontSize: 12, background: "#e8f0f2", color: "#374151", padding: "3px 10px", borderRadius: 20, display: "flex", alignItems: "center", gap: 4 }}>
                    <WorkOutlineIcon style={{ fontSize: 12 }} />Batch {user.batch}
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
                { icon: <PeopleAltOutlinedIcon style={{ fontSize: 20, color: "#1D546D" }} />, value: stats.studentsMentored, label: "Mentored" },
                { icon: <ArticleOutlinedIcon style={{ fontSize: 20, color: "#1D546D" }} />, value: stats.postsCount, label: "Posts" },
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
                  <EventNoteOutlinedIcon style={{ fontSize: 20, color: "#1D546D" }} />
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
