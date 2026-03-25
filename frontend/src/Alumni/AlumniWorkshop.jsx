import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { Badge } from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import { motion, AnimatePresence } from "framer-motion";
import { FiSun, FiMoon, FiX } from "react-icons/fi";
import logo from "../assets/gradlink-dark.png";

const BASE = "http://localhost:8080/api/workshops";

const STATUS_COLOR = {
  Draft: { bg: "#F1F5F9", color: "#64748B" },
  Published: { bg: "#DCFCE7", color: "#16A34A" },
  Ongoing: { bg: "#FEF9C3", color: "#CA8A04" },
  Completed: { bg: "#EDE9FE", color: "#7C3AED" },
};

const AlumniWorkshop = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme, colors } = useTheme();
  const dropdownRef = useRef(null);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const [responseModal, setResponseModal] = useState(null); // workshop for accept/decline
  const [prepNote, setPrepNote] = useState("");
  const [resourceModal, setResourceModal] = useState(null); // workshop for posting resources
  const [resourceText, setResourceText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPropose, setShowPropose] = useState(false);
  const [proposeForm, setProposeForm] = useState({ title: "", topic: "", date: "", time: "", location: "", mode: "Online", capacity: "", description: "" });
  const [proposeError, setProposeError] = useState("");

  const navItems = [
    { label: "Dashboard", path: "/alumni-dashboard" },
    { label: "Profile", path: "/alumni-profile" },
    { label: "Career", path: "/alumni-career" },
    { label: "Mentorship", path: "/alumni-mentorship" },
    { label: "Internships", path: "/alumni-internships" },
    { label: "Workshops", path: "/alumni-workshops" },
    { label: "Events", path: "/alumni-events" },
    { label: "Posts", path: "/alumni-post" },
    { label: "Directory", path: "/directory" },
    { label: "Inbox", path: "/alumni-inbox" },
  ];

  useEffect(() => {
    setLoading(true);
    fetch(`${BASE}/alumni/${user.id}`)
      .then((r) => r.ok ? r.json() : [])
      .then((d) => setWorkshops(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false));

    fetch(`http://localhost:8080/api/notifications/${user.id}/count`)
      .then((r) => r.ok ? r.json() : { count: 0 })
      .then((d) => setNotifCount(d.count || 0))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target))
        setShowNotifications(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleResponse = async (status) => {
    if (!responseModal) return;
    setSubmitting(true);
    const res = await fetch(`${BASE}/${responseModal.id}/alumni-response`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, note: prepNote }),
    });
    if (res.ok) {
      const updated = await res.json();
      setWorkshops((p) => p.map((w) => w.id === updated.id ? updated : w));
    }
    setResponseModal(null); setPrepNote(""); setSubmitting(false);
  };

  const handlePostResources = async () => {
    if (!resourceModal || !resourceText.trim()) return;
    setSubmitting(true);
    const res = await fetch(`${BASE}/${resourceModal.id}/resources`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resources: resourceText }),
    });
    if (res.ok) {
      const updated = await res.json();
      setWorkshops((p) => p.map((w) => w.id === updated.id ? updated : w));
    }
    setResourceModal(null); setResourceText(""); setSubmitting(false);
  };

  const handlePropose = async () => {
    if (!proposeForm.title.trim() || !proposeForm.date || !proposeForm.location.trim()) {
      setProposeError("Title, Date and Location are required."); return;
    }
    setSubmitting(true);
    const payload = {
      alumniId: user.id, alumniName: user.name,
      title: proposeForm.title, topic: proposeForm.topic,
      date: proposeForm.date, time: proposeForm.time || null,
      location: proposeForm.location, mode: proposeForm.mode,
      capacity: proposeForm.capacity ? Number(proposeForm.capacity) : null,
      description: proposeForm.description,
    };
    try {
      const res = await fetch(`${BASE}/propose`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await res.text());
      const saved = await res.json();
      setWorkshops((p) => [saved, ...p]);
      setShowPropose(false);
      setProposeForm({ title: "", topic: "", date: "", time: "", location: "", mode: "Online", capacity: "", description: "" });
      setProposeError("");
    } catch (e) { setProposeError(e.message || "Failed to submit."); }
    setSubmitting(false);
  };

  const card = { background: colors.card, borderRadius: 14, border: `1px solid ${colors.border}`, marginBottom: 16, padding: 20 };
  const btn = (bg, color = "#fff") => ({ padding: "7px 16px", borderRadius: 8, border: "none", background: bg, color, fontWeight: 600, fontSize: 13, cursor: "pointer" });
  const inputStyle = { width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${colors.border}`, fontSize: 14, outline: "none", boxSizing: "border-box", background: "#fff" };

  const proposals = workshops.filter((w) => w.proposedByAlumni);
  const invites = workshops.filter((w) => !w.proposedByAlumni);
  const pending = invites.filter((w) => w.alumniStatus === "Pending");
  const accepted = invites.filter((w) => w.alumniStatus === "Accepted");
  const declined = invites.filter((w) => w.alumniStatus === "Declined");

  const renderWorkshop = (w) => (
    <div key={w.id} style={card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: colors.textPrimary }}>{w.title}</h3>
            <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 20, fontWeight: 600, ...STATUS_COLOR[w.workshopStatus] }}>{w.workshopStatus}</span>
          </div>
          <p style={{ margin: "0 0 2px", fontSize: 12, color: colors.textSecondary }}>🎓 {w.topic} &nbsp;|&nbsp; 📅 {w.date}{w.time ? ` • ${w.time}` : ""} &nbsp;|&nbsp; 📍 {w.location}</p>
          <p style={{ margin: "0 0 2px", fontSize: 12, color: colors.textSecondary }}>👨‍🏫 Faculty: {w.facultyName} &nbsp;|&nbsp; 🖥 {w.mode}</p>
          {w.meetLink && <p style={{ margin: "2px 0 0", fontSize: 12 }}>🔗 <a href={w.meetLink} target="_blank" rel="noreferrer" style={{ color: "#1D546D" }}>{w.meetLink}</a></p>}
          {w.description && <p style={{ margin: "6px 0 0", fontSize: 13, color: colors.textSecondary }}>{w.description}</p>}
          {w.alumniPreparationNote && (
            <div style={{ marginTop: 8, padding: "8px 12px", background: "#F0FDF4", borderRadius: 8, border: "1px solid #BBF7D0" }}>
              <p style={{ margin: 0, fontSize: 12, color: "#16A34A", fontWeight: 600 }}>📝 Your Preparation Note:</p>
              <p style={{ margin: "2px 0 0", fontSize: 13, color: "#166534" }}>{w.alumniPreparationNote}</p>
            </div>
          )}
          {w.resources && (
            <div style={{ marginTop: 8, padding: "8px 12px", background: "#F5F3FF", borderRadius: 8, border: "1px solid #DDD6FE" }}>
              <p style={{ margin: 0, fontSize: 12, color: "#7C3AED", fontWeight: 600 }}>📚 Resources Posted:</p>
              <p style={{ margin: "2px 0 0", fontSize: 13, color: "#4C1D95", whiteSpace: "pre-wrap" }}>{w.resources}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
          {/* Step 2: Accept/Decline */}
          {w.alumniStatus === "Pending" && (
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => { setResponseModal(w); setPrepNote(""); }} style={btn("#16A34A")}>✅ Accept</button>
              <button onClick={async () => {
                await fetch(`${BASE}/${w.id}/alumni-response`, {
                  method: "PATCH", headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ status: "Declined", note: "" }),
                });
                setWorkshops((p) => p.map((x) => x.id === w.id ? { ...x, alumniStatus: "Declined" } : x));
              }} style={btn("#EF4444")}>❌ Decline</button>
            </div>
          )}

          {/* Step 10: Post Resources */}
          {w.alumniStatus === "Accepted" && w.workshopStatus === "Completed" && !w.resources && (
            <button onClick={() => { setResourceModal(w); setResourceText(""); }} style={btn("#7C3AED")}>📚 Post Resources</button>
          )}
          {w.resources && (
            <button onClick={() => { setResourceModal(w); setResourceText(w.resources); }} style={{ ...btn("#F5F3FF", "#7C3AED"), border: "1px solid #DDD6FE" }}>✏️ Edit Resources</button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ background: colors.bg, minHeight: "100vh", fontFamily: "Segoe UI, sans-serif" }}>

      {/* LOGOUT MODAL */}
      <AnimatePresence>
        {showLogout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.45)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              style={{ background: colors.card, padding: "28px 30px", borderRadius: 12, width: 340, textAlign: "center", border: `1px solid ${colors.border}` }}>
              <h3 style={{ color: colors.textPrimary, marginBottom: 6, fontSize: 18 }}>Confirm Logout</h3>
              <p style={{ fontSize: 13.5, color: colors.textSecondary, marginBottom: 24 }}>You are about to logout.</p>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setShowLogout(false)} style={{ flex: 1, padding: 10, borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.card, cursor: "pointer" }}>Cancel</button>
                <button onClick={() => { localStorage.clear(); navigate("/login"); }} style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: "#1D546D", color: "white", fontWeight: 600, cursor: "pointer" }}>Logout</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER */}
      <header style={{ background: "#041822", borderBottom: "1px solid #0a2535", position: "sticky", top: 0, zIndex: 1000 }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 32px" }}>
          <img src={logo} alt="GradLink" style={{ height: 42, cursor: "pointer" }} onClick={() => navigate("/alumni-dashboard")} />
          <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 13, fontWeight: 500, flex: 1, marginLeft: 32, flexWrap: "wrap" }}>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <span key={item.path} onClick={() => navigate(item.path)}
                  style={{ cursor: "pointer", color: isActive ? "#5F9598" : "#E2E8F0", borderBottom: isActive ? "2px solid #5F9598" : "2px solid transparent", paddingBottom: 4 }}>
                  {item.label}
                </span>
              );
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }} ref={dropdownRef}>
            <div style={{ position: "relative", cursor: "pointer" }} onClick={() => {
              setShowNotifications((p) => !p);
              if (!showNotifications && notifCount > 0) {
                fetch(`http://localhost:8080/api/notifications/${user.id}/read-all`, { method: "PATCH" }).then(() => setNotifCount(0)).catch(() => {});
                fetch(`http://localhost:8080/api/notifications/${user.id}`).then((r) => r.ok ? r.json() : []).then((d) => setNotifications(Array.isArray(d) ? d : [])).catch(() => {});
              }
            }}>
              <Badge badgeContent={notifCount} color="error">
                <NotificationsNoneIcon style={{ color: "#E2E8F0", fontSize: 24 }} />
              </Badge>
              {showNotifications && (
                <div style={{ position: "absolute", top: 40, right: 0, width: 300, background: colors.card, borderRadius: 12, boxShadow: "0 8px 25px rgba(0,0,0,0.15)", padding: 16, zIndex: 999 }}>
                  <p style={{ fontWeight: 700, marginBottom: 10, fontSize: 14, color: colors.textPrimary }}>Notifications</p>
                  {notifications.length === 0 ? <p style={{ fontSize: 13, color: colors.textSecondary }}>No new notifications</p>
                    : notifications.slice(0, 5).map((n) => (
                      <div key={n.id} style={{ padding: "8px 0", borderBottom: `1px solid ${colors.border}` }}>
                        <p style={{ margin: 0, fontSize: 13, color: colors.textPrimary }}>{n.message}</p>
                        <small style={{ color: colors.textSecondary }}>{new Date(n.createdAt).toLocaleString()}</small>
                      </div>
                    ))}
                </div>
              )}
            </div>
            <ChatBubbleOutlineIcon onClick={() => navigate("/alumni-inbox")} style={{ color: "#E2E8F0", cursor: "pointer", fontSize: 24 }} />
            <div onClick={toggleTheme} style={{ cursor: "pointer" }}>
              {theme === "light" ? <FiMoon size={22} color="#E2E8F0" /> : <FiSun size={22} color="#E2E8F0" />}
            </div>
            <LogoutIcon onClick={() => setShowLogout(true)} style={{ color: "#E2E8F0", cursor: "pointer", fontSize: 24 }} />
          </div>
        </div>
      </header>

      {/* MAIN */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "28px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
          <div>
            <h1 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 700, color: colors.textPrimary }}>My Workshops</h1>
            <p style={{ margin: 0, fontSize: 13, color: colors.textSecondary }}>Accept invites, propose workshops, and share post-workshop resources</p>
          </div>
          <button onClick={() => setShowPropose(true)}
            style={{ padding: "9px 18px", borderRadius: 8, border: "none", background: "#1D546D", color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
            💡 Propose Workshop
          </button>
        </div>

        {loading ? (
          <p style={{ textAlign: "center", color: colors.textSecondary, padding: 40 }}>Loading...</p>
        ) : workshops.length === 0 ? (
          <div style={{ ...card, textAlign: "center", padding: 50 }}>
            <p style={{ fontSize: 15, fontWeight: 600, color: colors.textPrimary, margin: "0 0 6px" }}>No workshop invites yet</p>
            <p style={{ fontSize: 13, color: colors.textSecondary }}>Faculty will invite you to conduct workshops. They'll appear here.</p>
          </div>
        ) : (
          <>
            {proposals.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <p style={{ fontWeight: 700, fontSize: 14, color: "#1D546D", margin: "0 0 12px" }}>💡 My Proposals</p>
                {proposals.map((w) => (
                  <div key={w.id} style={card}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: colors.textPrimary }}>{w.title}</h3>
                          <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 20, fontWeight: 600,
                            background: w.alumniStatus === "Proposed" ? "#FEF3C7" : w.alumniStatus === "Accepted" ? "#DCFCE7" : "#FEE2E2",
                            color: w.alumniStatus === "Proposed" ? "#92400E" : w.alumniStatus === "Accepted" ? "#16A34A" : "#DC2626" }}>
                            {w.alumniStatus === "Proposed" ? "⏳ Awaiting Approval" : w.alumniStatus === "Accepted" ? "✅ Approved" : "❌ Rejected"}
                          </span>
                        </div>
                        <p style={{ margin: 0, fontSize: 12, color: colors.textSecondary }}>🎓 {w.topic} &nbsp;|&nbsp; 📅 {w.date} &nbsp;|&nbsp; 📍 {w.location}</p>
                        {w.facultyName && <p style={{ margin: "2px 0 0", fontSize: 12, color: "#1D546D" }}>👨‍🏫 Approved by: {w.facultyName}</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {pending.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <p style={{ fontWeight: 700, fontSize: 14, color: "#92400E", margin: "0 0 12px" }}>⏳ Pending Invites ({pending.length})</p>
                {pending.map(renderWorkshop)}
              </div>
            )}
            {accepted.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <p style={{ fontWeight: 700, fontSize: 14, color: "#16A34A", margin: "0 0 12px" }}>✅ Accepted ({accepted.length})</p>
                {accepted.map(renderWorkshop)}
              </div>
            )}
            {declined.length > 0 && (
              <div>
                <p style={{ fontWeight: 700, fontSize: 14, color: "#DC2626", margin: "0 0 12px" }}>❌ Declined ({declined.length})</p>
                {declined.map(renderWorkshop)}
              </div>
            )}
          </>
        )}
      </div>

      {/* PROPOSE MODAL */}
      {showPropose && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 18, width: "100%", maxWidth: 540, maxHeight: "94vh", overflowY: "auto", boxShadow: "0 24px 64px rgba(0,0,0,0.25)" }}>

            {/* Modal Header */}
            <div style={{ background: "linear-gradient(135deg, #041822 0%, #1D546D 100%)", borderRadius: "18px 18px 0 0", padding: "22px 24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#fff" }}>💡 Propose a Workshop</h2>
                  <p style={{ margin: "4px 0 0", fontSize: 12, color: "#94C5D1" }}>Fill in the details — faculty will review and approve your proposal</p>
                </div>
                <button onClick={() => { setShowPropose(false); setProposeError(""); setProposeForm({ title: "", topic: "", date: "", time: "", location: "", mode: "Online", capacity: "", description: "" }); }}
                  style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: 8, cursor: "pointer", padding: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <FiX size={18} color="#fff" />
                </button>
              </div>
            </div>

            <div style={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 18 }}>

              {/* Section: Workshop Identity */}
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", letterSpacing: 1 }}>Workshop Details</p>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "#041822", display: "block", marginBottom: 5 }}>
                    Title <span style={{ color: "#EF4444" }}>*</span>
                  </label>
                  <input
                    style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${proposeForm.title ? "#1D546D" : "#E2E8F0"}`, fontSize: 14, outline: "none", boxSizing: "border-box", transition: "border-color 0.2s" }}
                    placeholder="e.g. Introduction to Cloud Computing"
                    value={proposeForm.title}
                    onChange={(e) => setProposeForm((f) => ({ ...f, title: e.target.value }))} />
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "#041822", display: "block", marginBottom: 5 }}>Topic / Domain</label>
                  <input
                    style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${proposeForm.topic ? "#1D546D" : "#E2E8F0"}`, fontSize: 14, outline: "none", boxSizing: "border-box" }}
                    placeholder="e.g. AWS, React, Machine Learning, DevOps"
                    value={proposeForm.topic}
                    onChange={(e) => setProposeForm((f) => ({ ...f, topic: e.target.value }))} />
                </div>
              </div>

              {/* Divider */}
              <div style={{ borderTop: "1px solid #F1F5F9" }} />

              {/* Section: Schedule */}
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", letterSpacing: 1 }}>Schedule & Venue</p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, color: "#041822", display: "block", marginBottom: 5 }}>Date <span style={{ color: "#EF4444" }}>*</span></label>
                    <input type="date"
                      style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${proposeForm.date ? "#1D546D" : "#E2E8F0"}`, fontSize: 14, outline: "none", boxSizing: "border-box" }}
                      value={proposeForm.date}
                      onChange={(e) => setProposeForm((f) => ({ ...f, date: e.target.value }))} />
                  </div>
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, color: "#041822", display: "block", marginBottom: 5 }}>Time <span style={{ color: "#94A3B8", fontWeight: 400 }}>(optional)</span></label>
                    <input type="time"
                      style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${proposeForm.time ? "#1D546D" : "#E2E8F0"}`, fontSize: 14, outline: "none", boxSizing: "border-box" }}
                      value={proposeForm.time}
                      onChange={(e) => setProposeForm((f) => ({ ...f, time: e.target.value }))} />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, color: "#041822", display: "block", marginBottom: 5 }}>Location <span style={{ color: "#EF4444" }}>*</span></label>
                    <input
                      style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${proposeForm.location ? "#1D546D" : "#E2E8F0"}`, fontSize: 14, outline: "none", boxSizing: "border-box" }}
                      placeholder="Room no. / Online"
                      value={proposeForm.location}
                      onChange={(e) => setProposeForm((f) => ({ ...f, location: e.target.value }))} />
                  </div>
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 600, color: "#041822", display: "block", marginBottom: 5 }}>Mode</label>
                    <select
                      style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 14, outline: "none", boxSizing: "border-box", background: "#fff" }}
                      value={proposeForm.mode}
                      onChange={(e) => setProposeForm((f) => ({ ...f, mode: e.target.value }))}>
                      {["Online", "Offline", "Hybrid"].map((m) => <option key={m}>{m}</option>)}
                    </select>
                  </div>
                </div>

                <div style={{ maxWidth: 180 }}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "#041822", display: "block", marginBottom: 5 }}>Max Capacity <span style={{ color: "#94A3B8", fontWeight: 400 }}>(optional)</span></label>
                  <input type="number" min="1"
                    style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 14, outline: "none", boxSizing: "border-box" }}
                    placeholder="e.g. 50"
                    value={proposeForm.capacity}
                    onChange={(e) => setProposeForm((f) => ({ ...f, capacity: e.target.value }))} />
                </div>
              </div>

              {/* Divider */}
              <div style={{ borderTop: "1px solid #F1F5F9" }} />

              {/* Section: Description */}
              <div>
                <p style={{ margin: "0 0 12px", fontSize: 11, fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", letterSpacing: 1 }}>About This Workshop</p>
                <div style={{ position: "relative" }}>
                  <textarea
                    style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${proposeForm.description ? "#1D546D" : "#E2E8F0"}`, fontSize: 14, outline: "none", boxSizing: "border-box", minHeight: 100, resize: "vertical", lineHeight: 1.6 }}
                    placeholder="Describe what you'll cover, what students will learn, and why this topic matters. This helps faculty evaluate your proposal."
                    value={proposeForm.description}
                    onChange={(e) => setProposeForm((f) => ({ ...f, description: e.target.value }))} />
                  <span style={{ position: "absolute", bottom: 8, right: 10, fontSize: 11, color: proposeForm.description.length > 400 ? "#EF4444" : "#94A3B8" }}>
                    {proposeForm.description.length}/500
                  </span>
                </div>
                <p style={{ margin: "5px 0 0", fontSize: 11, color: "#94A3B8" }}>💡 Tip: A detailed description increases your chances of approval</p>
              </div>

              {proposeError && (
                <div style={{ padding: "10px 14px", background: "#FEF2F2", borderRadius: 8, border: "1px solid #FECACA" }}>
                  <p style={{ margin: 0, fontSize: 13, color: "#DC2626", fontWeight: 500 }}>⚠️ {proposeError}</p>
                </div>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, padding: "16px 24px", borderTop: "1px solid #F1F5F9", background: "#FAFAFA", borderRadius: "0 0 18px 18px" }}>
              <button onClick={() => { setShowPropose(false); setProposeError(""); setProposeForm({ title: "", topic: "", date: "", time: "", location: "", mode: "Online", capacity: "", description: "" }); }}
                style={{ padding: "10px 20px", borderRadius: 8, border: "1px solid #E2E8F0", background: "#fff", fontWeight: 600, cursor: "pointer", color: "#475569", fontSize: 13 }}>Cancel</button>
              <button onClick={handlePropose} disabled={submitting}
                style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: submitting ? "#94A3B8" : "#1D546D", color: "#fff", fontWeight: 600, cursor: submitting ? "not-allowed" : "pointer", fontSize: 13, transition: "background 0.2s" }}>
                {submitting ? "Submitting..." : "💡 Submit Proposal"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACCEPT MODAL (with prep note) */}
      {responseModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 460, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 24px", borderBottom: "1px solid #E2E8F0" }}>
              <h2 style={{ margin: 0, fontSize: 17, color: "#041822" }}>Accept Workshop Invite</h2>
              <button onClick={() => setResponseModal(null)} style={{ background: "none", border: "none", cursor: "pointer" }}><FiX size={20} /></button>
            </div>
            <div style={{ padding: 24 }}>
              <p style={{ margin: "0 0 4px", fontWeight: 600, fontSize: 14, color: "#041822" }}>{responseModal.title}</p>
              <p style={{ margin: "0 0 16px", fontSize: 13, color: "#64748B" }}>📅 {responseModal.date} &nbsp;|&nbsp; 🎓 {responseModal.topic}</p>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#041822", display: "block", marginBottom: 6 }}>
                Preparation Note <span style={{ color: "#94A3B8", fontWeight: 400 }}>(optional)</span>
              </label>
              <textarea value={prepNote} onChange={(e) => setPrepNote(e.target.value)}
                placeholder="What content will you cover? Any requirements for students?"
                style={{ ...inputStyle, minHeight: 90, resize: "vertical" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, padding: "14px 24px", borderTop: "1px solid #E2E8F0" }}>
              <button onClick={() => setResponseModal(null)} style={{ padding: "9px 18px", borderRadius: 8, border: "1px solid #E2E8F0", background: "#fff", fontWeight: 600, cursor: "pointer", color: "#475569" }}>Cancel</button>
              <button onClick={() => handleResponse("Accepted")} disabled={submitting}
                style={{ padding: "9px 22px", borderRadius: 8, border: "none", background: "#16A34A", color: "#fff", fontWeight: 600, cursor: "pointer", opacity: submitting ? 0.7 : 1 }}>
                {submitting ? "Accepting..." : "✅ Accept"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESOURCES MODAL */}
      {resourceModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 500, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 24px", borderBottom: "1px solid #E2E8F0" }}>
              <h2 style={{ margin: 0, fontSize: 17, color: "#041822" }}>Post Workshop Resources</h2>
              <button onClick={() => setResourceModal(null)} style={{ background: "none", border: "none", cursor: "pointer" }}><FiX size={20} /></button>
            </div>
            <div style={{ padding: 24 }}>
              <p style={{ margin: "0 0 14px", fontSize: 13, color: "#64748B" }}>Share links, notes, slides, or any resources for "{resourceModal.title}"</p>
              <textarea value={resourceText} onChange={(e) => setResourceText(e.target.value)}
                placeholder="e.g. Slides: https://... &#10;GitHub: https://... &#10;Notes: ..."
                style={{ ...inputStyle, minHeight: 120, resize: "vertical" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, padding: "14px 24px", borderTop: "1px solid #E2E8F0" }}>
              <button onClick={() => setResourceModal(null)} style={{ padding: "9px 18px", borderRadius: 8, border: "1px solid #E2E8F0", background: "#fff", fontWeight: 600, cursor: "pointer", color: "#475569" }}>Cancel</button>
              <button onClick={handlePostResources} disabled={submitting || !resourceText.trim()}
                style={{ padding: "9px 22px", borderRadius: 8, border: "none", background: "#7C3AED", color: "#fff", fontWeight: 600, cursor: "pointer", opacity: (submitting || !resourceText.trim()) ? 0.6 : 1 }}>
                {submitting ? "Posting..." : "📚 Post Resources"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlumniWorkshop;
