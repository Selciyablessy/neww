import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import logoLight from "../assets/gradlink-dark.png";
import {
  FiEye, FiTrash2, FiPlus, FiUsers, FiCalendar, FiUserCheck,
  FiBarChart2, FiUser, FiBookOpen, FiX, FiUpload, FiShare2, FiSend, FiSearch,
} from "react-icons/fi";

const EVENT_TYPES = ["Workshop", "Webinar", "Seminar", "Meet", "Other"];

const EMPTY_FORM = {
  title: "", type: "Workshop", date: "", time: "", location: "",
  description: "", poster: null, posterPreview: null,
};

const ManageEvents = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { colors } = useTheme();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [viewEvent, setViewEvent] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [inboxShareEvent, setInboxShareEvent] = useState(null);
  const [inboxUsers, setInboxUsers] = useState([]);
  const [inboxGroups, setInboxGroups] = useState([]);
  const [inboxTab, setInboxTab] = useState("users");
  const [inboxSearch, setInboxSearch] = useState("");
  const [inboxSending, setInboxSending] = useState(false);
  const [inboxSentIds, setInboxSentIds] = useState({});
  const [regEvent, setRegEvent] = useState(null);
  const [regStudents, setRegStudents] = useState([]);
  const [regLoading, setRegLoading] = useState(false);

  const BASE = "http://localhost:8080/api/events";
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const formatTime12Hour = (time24) => {
    if (!time24) return "";
    const [hours, minutes] = time24.split(":");
    const h = parseInt(hours);
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 || 12;
    return `${h12}:${minutes} ${ampm}`;
  };

  useEffect(() => {
    setLoading(true);
    fetch(BASE)
      .then((r) => r.ok ? r.json() : [])
      .then((data) => setEvents(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const types = ["All", ...new Set(events.map((e) => e.type))];

  const filteredEvents = events.filter((e) => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "All" || e.type === typeFilter;
    const matchDate = !dateFilter || e.date === dateFilter;
    return matchSearch && matchType && matchDate;
  });

  const navItems = [
    { label: "Manage Students", icon: <FiBookOpen size={16} />, path: "/manage-students" },
    { label: "Alumni Interaction", icon: <FiUsers size={16} />, path: "/alumni-interaction" },
    { label: "Manage Events", icon: <FiCalendar size={16} />, path: "/manage-events" },
    { label: "Mentorship Panel", icon: <FiUserCheck size={16} />, path: "/mentorship" },
    { label: "Reports & Analytics", icon: <FiBarChart2 size={16} />, path: "/reports" },
    { label: "Faculty Profile", icon: <FiUser size={16} />, path: "/faculty-profile" },
  ];

  const handlePosterChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) =>
      setForm((f) => ({ ...f, poster: file, posterPreview: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.date || !form.location.trim()) {
      setFormError("Title, Date, and Location are required.");
      return;
    }
    const payload = {
      title: form.title,
      type: form.type,
      date: form.date,
      time: form.time || null,
      location: form.location,
      description: form.description,
      posterBase64: form.posterPreview || null,
      createdByFacultyId: user.id || null,
    };
    try {
      const res = await fetch(BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await res.text());
      const saved = await res.json();
      setEvents((prev) => [...prev, saved]);
      setForm(EMPTY_FORM);
      setFormError("");
      setShowModal(false);
    } catch (e) {
      setFormError(e.message || "Failed to create event.");
    }
  };

  const closeModal = () => {
    setForm(EMPTY_FORM);
    setFormError("");
    setShowModal(false);
  };

  const buildEventMessage = (event) => {
    const lines = [
      `📢 You're invited to an upcoming event!`,
      ``,
      `🎯 Event  : ${event.title}`,
      `📌 Type   : ${event.type}`,
      `📅 Date   : ${event.date}${event.time ? " at " + formatTime12Hour(event.time) : ""}`,
      `📍 Venue  : ${event.location}`,
    ];
    if (event.description) lines.push(`📝 Details : ${event.description}`);
    lines.push(``, `We hope to see you there! 🎉`);
    return lines.join("\n");
  };

  const handleShare = async (event) => {
    const text = buildEventMessage(event);
    if (navigator.share) {
      const shareData = { title: event.title, text };
      if (event.posterBase64 && navigator.canShare) {
        try {
          const res = await fetch(event.posterBase64);
          const blob = await res.blob();
          const ext = blob.type.includes("png") ? "png" : "jpg";
          const file = new File([blob], `${event.title}.${ext}`, { type: blob.type });
          if (navigator.canShare({ files: [file] })) shareData.files = [file];
        } catch (_) {}
      }
      navigator.share(shareData);
    } else {
      navigator.clipboard.writeText(text).then(() => alert("Event details copied to clipboard!"));
    }
  };

  const openInboxShare = (event) => {
    setInboxShareEvent(event);
    setInboxSentIds({});
    setInboxSearch("");
    setInboxTab("users");
    if (inboxUsers.length === 0) {
      fetch("http://localhost:8080/api/chat/faculty-users")
        .then((r) => r.ok ? r.json() : [])
        .then(d => setInboxUsers(Array.isArray(d) ? d : []))
        .catch(() => {});
    }
  };

  const sendToInbox = async (key, payload) => {
    if (inboxSentIds[key] || inboxSending) return;
    setInboxSending(true);
    const message = buildEventMessage(inboxShareEvent);
    try {
      const res = await fetch("http://localhost:8080/api/chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, message, senderType: "Faculty" }),
      });
      const saved = await res.json();
      setInboxSentIds((prev) => ({ ...prev, [key]: saved.id }));
    } catch (_) {}
    setInboxSending(false);
  };

  const unsendFromInbox = async (key) => {
    const msgId = inboxSentIds[key];
    if (!msgId) return;
    try {
      await fetch(`http://localhost:8080/api/chat/${msgId}`, { method: "DELETE" });
      setInboxSentIds((prev) => { const n = { ...prev }; delete n[key]; return n; });
    } catch (_) {}
  };

  const addInboxGroup = () => {
    const name = prompt("Group name:");
    if (!name?.trim()) return;
    setInboxGroups((prev) => [...prev, { id: Date.now(), name: name.trim(), members: inboxUsers }]);
  };

  const openRegistrations = async (event) => {
    setRegEvent(event);
    setRegStudents([]);
    setRegLoading(true);
    try {
      const res = await fetch(`${BASE}/${event.id}/registrations`);
      const data = await res.json();
      setRegStudents(Array.isArray(data) ? data : []);
    } catch (_) {}
    setRegLoading(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`${BASE}/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setEvents((prev) => prev.filter((e) => e.id !== deleteTarget.id));
    } catch (_) {}
    setDeleteTarget(null);
  };

  /* ── styles ── */
  const card = {
    background: colors.card,
    borderRadius: "14px",
    border: `1px solid ${colors.border}`,
    boxShadow: "0 6px 18px rgba(0,0,0,0.05)",
    overflow: "hidden",
  };

  const tableGrid = {
    display: "grid",
    gridTemplateColumns: "2fr 1fr 1.2fr 1.6fr 1fr 2.4fr",
    alignItems: "center",
    padding: "18px 24px",
    columnGap: "18px",
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: `1px solid ${colors.border}`,
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
    background: "#fff",
  };

  const labelStyle = {
    fontSize: "13px",
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: "6px",
    display: "block",
  };

  const getStatusStyle = (status) => ({
    padding: "6px 12px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "600",
    background: status === "Upcoming" ? "#DCFCE7" : status === "Closed" ? "#FEF2F2" : "#E2E8F0",
    color: status === "Upcoming" ? "#10B981" : status === "Closed" ? "#EF4444" : "#475569",
  });

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: colors.bg, minHeight: "100vh" }}>

      {/* ── HEADER ── */}
      <header style={{ background: "#041822", borderBottom: `1px solid ${colors.border}` }}>
        <div style={{ maxWidth: "1250px", margin: "0 auto", padding: "0 24px", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <img src={logoLight} alt="GradLink" style={{ height: "48px", cursor: "pointer" }} onClick={() => navigate("/faculty-dashboard")} />
          <nav style={{ display: "flex", alignItems: "center", gap: "26px", fontSize: "14px", fontWeight: "500" }}>
            {navItems.map((item, i) => {
              const isActive = location.pathname === item.path;
              return (
                <div key={i} onClick={() => navigate(item.path)} style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", color: isActive ? colors.accent : "#E2E8F0", fontWeight: isActive ? "600" : "500", borderBottom: isActive ? `2px solid ${colors.accent}` : "2px solid transparent", paddingBottom: "4px", transition: "all 0.2s ease" }}>
                  {item.icon}<span>{item.label}</span>
                </div>
              );
            })}
          </nav>
        </div>
      </header>

      {/* ── MAIN ── */}
      <div style={{ maxWidth: "1250px", margin: "0 auto", padding: "28px 24px 40px" }}>
        <h1 style={{ margin: 0, fontSize: "26px", color: colors.textPrimary }}>Manage Events</h1>

        {/* FILTER PANEL */}
        <div style={{ ...card, padding: "18px", marginBottom: "22px", display: "flex", gap: "14px", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: "1 1 280px" }}>
            <FiSearch style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#9CA3AF" }} />
            <input type="text" placeholder="Search events by title..." value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "11px 10px 11px 36px", borderRadius: "8px", border: `1px solid ${colors.border}`, outline: "none", fontSize: "14px", boxSizing: "border-box" }} />
          </div>

          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
            style={{ padding: "10px 14px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: "#fff", cursor: "pointer", minWidth: "160px" }}>
            {types.map((t, i) => <option key={i} value={t}>{t === "All" ? "All Types" : t}</option>)}
          </select>

          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}
            title="Filter by date"
            style={{ padding: "10px 14px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: "#fff", cursor: "pointer", fontSize: "14px" }} />

          {dateFilter && (
            <button onClick={() => setDateFilter("")}
              style={{ padding: "6px 8px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#EF4444" }}>
              <FiX size={16} />
            </button>
          )}

          <button onClick={() => setShowModal(true)}
            style={{ display: "flex", alignItems: "center", gap: "6px", padding: "10px 16px", borderRadius: "8px", border: "none", background: colors.secondary, color: "#fff", fontWeight: "600", cursor: "pointer" }}>
            <FiPlus size={16} /> Add Event
          </button>
        </div>

        {/* TABLE */}
        <div style={card}>
          <div style={{ ...tableGrid, background: "#F1F5F9", fontWeight: "600", color: colors.secondary, fontSize: "14px" }}>
            <div>Event Title</div><div>Type</div><div>Date</div><div>Location</div>
            <div style={{ textAlign: "center" }}>Status</div>
            <div style={{ textAlign: "center" }}>Actions</div>
          </div>

          {loading && (
            <div style={{ padding: "32px", textAlign: "center", color: "#94A3B8" }}>Loading...</div>
          )}
          {!loading && filteredEvents.length === 0 && (
            <div style={{ padding: "32px", textAlign: "center", color: "#94A3B8" }}>No events found.</div>
          )}

          {filteredEvents.map((event, index) => (
            <div key={event.id} style={{ ...tableGrid, borderTop: `1px solid ${colors.border}`, background: index % 2 === 0 ? "#FFFFFF" : "#FAFBFC" }}>
              <div style={{ fontWeight: 600, color: "#000", display: "flex", alignItems: "center", gap: "10px" }}>
                {event.posterBase64 && (
                  <img src={event.posterBase64} alt="poster" style={{ width: "36px", height: "36px", borderRadius: "6px", objectFit: "cover", border: `1px solid ${colors.border}` }} />
                )}
                {event.title}
              </div>
              <div style={{ color: "#000" }}>{event.type}</div>
              <div style={{ color: "#000" }}>
                <div>{event.date}</div>
                {event.time && <div style={{ fontSize: "12px", color: "#64748B", marginTop: "2px" }}>{formatTime12Hour(event.time)}</div>}
              </div>
              <div style={{ color: "#000" }}>{event.location}</div>
              <div style={{ textAlign: "center" }}><span style={getStatusStyle(event.status)}>{event.status}</span></div>
              <div style={{ display: "flex", justifyContent: "center", gap: "8px", flexWrap: "wrap" }}>
                <button onClick={() => setViewEvent(event)} style={{ display: "flex", alignItems: "center", gap: "5px", padding: "7px 10px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: "#fff", cursor: "pointer", fontWeight: "500", fontSize: "13px" }}>
                  <FiEye size={15} /> View
                </button>
                <button onClick={() => handleShare(event)} style={{ display: "flex", alignItems: "center", gap: "5px", padding: "7px 10px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: "#fff", cursor: "pointer", fontWeight: "500", color: "#1D546D", fontSize: "13px" }}>
                  <FiShare2 size={15} /> Share
                </button>
                <button onClick={() => openInboxShare(event)} style={{ display: "flex", alignItems: "center", gap: "5px", padding: "7px 10px", borderRadius: "8px", border: "none", background: "#1D546D", color: "#fff", cursor: "pointer", fontWeight: "500", fontSize: "13px" }}>
                  <FiSend size={15} /> Inbox
                </button>
                <button onClick={() => openRegistrations(event)} style={{ display: "flex", alignItems: "center", gap: "5px", padding: "7px 10px", borderRadius: "8px", border: "none", background: "#10B981", color: "#fff", cursor: "pointer", fontWeight: "500", fontSize: "13px" }}>
                  <FiUsers size={15} /> Registrations
                </button>
                <button onClick={() => setDeleteTarget(event)} style={{ display: "flex", alignItems: "center", gap: "5px", padding: "7px 10px", borderRadius: "8px", border: "none", background: "#EF4444", color: "#fff", cursor: "pointer", fontWeight: "500", fontSize: "13px" }}>
                  <FiTrash2 size={15} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── REGISTRATIONS MODAL ── */}
      {regEvent && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1200, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", width: "100%", maxWidth: "560px", maxHeight: "85vh", display: "flex", flexDirection: "column", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 24px", borderBottom: "1px solid #E2E8F0" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: "17px", color: "#041822" }}>Registered Students</h2>
                <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748B" }}>{regEvent.title}</p>
              </div>
              <button onClick={() => setRegEvent(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748B" }}><FiX size={20} /></button>
            </div>
            <div style={{ overflowY: "auto", flex: 1 }}>
              {regLoading ? (
                <p style={{ padding: "40px", textAlign: "center", color: "#94A3B8" }}>Loading...</p>
              ) : regStudents.length === 0 ? (
                <p style={{ padding: "40px", textAlign: "center", color: "#94A3B8" }}>No students registered yet.</p>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                  <thead>
                    <tr style={{ background: "#F1F5F9" }}>
                      {["Name", "Email", "Dept", "Year", "Register No."].map((h) => (
                        <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontWeight: "600", color: "#1D546D", whiteSpace: "nowrap" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {regStudents.map((s, i) => (
                      <tr key={s.id} style={{ borderTop: "1px solid #F1F5F9", background: i % 2 === 0 ? "#fff" : "#FAFBFC" }}>
                        <td style={{ padding: "10px 16px", fontWeight: "600", color: "#041822" }}>{s.name}</td>
                        <td style={{ padding: "10px 16px", color: "#475569" }}>{s.email}</td>
                        <td style={{ padding: "10px 16px", color: "#475569" }}>{s.department || "—"}</td>
                        <td style={{ padding: "10px 16px", color: "#475569" }}>{s.year || "—"}</td>
                        <td style={{ padding: "10px 16px", color: "#475569" }}>{s.registerNumber || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <div style={{ padding: "14px 24px", borderTop: "1px solid #E2E8F0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "13px", color: "#64748B", fontWeight: "600" }}>{regStudents.length} student{regStudents.length !== 1 ? "s" : ""} registered</span>
              <button onClick={() => setRegEvent(null)} style={{ padding: "9px 22px", borderRadius: "8px", border: "none", background: colors.secondary, color: "#fff", fontWeight: "600", cursor: "pointer" }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ── DELETE CONFIRMATION MODAL ── */}
      {deleteTarget && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1200, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "12px", width: "100%", maxWidth: "300px", padding: "20px 18px", boxShadow: "0 12px 40px rgba(0,0,0,0.18)", textAlign: "center" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#FEF2F2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                <path d="M10 11v6"/><path d="M14 11v6"/>
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
              </svg>
            </div>
            <h3 style={{ margin: "0 0 6px", fontSize: "15px", fontWeight: "700", color: "#041822" }}>Delete Event?</h3>
            <p style={{ margin: "0 0 16px", fontSize: "12px", color: "#64748B", lineHeight: "1.5" }}>Delete <strong style={{ color: "#1E293B" }}>'{deleteTarget.title}'</strong>? This cannot be undone.</p>
            <div style={{ display: "flex", gap: "8px" }}>
              <button onClick={() => setDeleteTarget(null)}
                style={{ flex: 1, padding: "8px", borderRadius: "8px", border: "1px solid #E2E8F0", background: "#fff", fontWeight: "600", fontSize: "13px", cursor: "pointer", color: "#475569" }}>
                Cancel
              </button>
              <button onClick={handleDelete}
                style={{ flex: 1, padding: "8px", borderRadius: "8px", border: "none", background: "#EF4444", color: "#fff", fontWeight: "600", fontSize: "13px", cursor: "pointer" }}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── VIEW EVENT MODAL ── */}
      {viewEvent && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", width: "100%", maxWidth: "500px", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: "1px solid #E2E8F0" }}>
              <h2 style={{ margin: 0, fontSize: "18px", color: "#041822" }}>Event Details</h2>
              <button onClick={() => setViewEvent(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748B" }}><FiX size={20} /></button>
            </div>
            <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "14px" }}>
              {viewEvent.posterBase64 && (
                <img src={viewEvent.posterBase64} alt="poster" style={{ width: "100%", maxHeight: "200px", objectFit: "cover", borderRadius: "10px", border: "1px solid #E2E8F0" }} />
              )}
              {[
                ["Title", viewEvent.title],
                ["Type", viewEvent.type],
                ["Date", viewEvent.date],
                ["Time", viewEvent.time ? formatTime12Hour(viewEvent.time) : "—"],
                ["Location", viewEvent.location],
                ["Status", viewEvent.status],
                ["Description", viewEvent.description || "—"],
              ].map(([label, value]) => (
                <div key={label} style={{ display: "flex", gap: "12px" }}>
                  <span style={{ minWidth: "90px", fontWeight: "600", fontSize: "13px", color: "#64748B" }}>{label}</span>
                  <span style={{ fontSize: "14px", color: "#1E293B" }}>{value}</span>
                </div>
              ))}
            </div>
            <div style={{ padding: "16px 24px", borderTop: "1px solid #E2E8F0", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => handleShare(viewEvent)} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "10px 16px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: "#fff", cursor: "pointer", fontWeight: "600", color: "#1D546D" }}>
                  <FiShare2 size={16} /> Share
                </button>
                <button onClick={() => { setViewEvent(null); openInboxShare(viewEvent); }} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "10px 16px", borderRadius: "8px", border: "none", background: "#1D546D", color: "#fff", cursor: "pointer", fontWeight: "600" }}>
                  <FiSend size={16} /> Send to Inbox
                </button>
              </div>
              <button onClick={() => setViewEvent(null)} style={{ padding: "10px 24px", borderRadius: "8px", border: "none", background: colors.secondary, color: "#fff", fontWeight: "600", cursor: "pointer" }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ── INBOX SHARE MODAL ── */}
      {inboxShareEvent && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", width: "100%", maxWidth: "480px", maxHeight: "85vh", display: "flex", flexDirection: "column", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>

            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 24px", borderBottom: "1px solid #E2E8F0" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: "17px", color: "#041822" }}>Send to Inbox</h2>
                <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748B" }}>Share "{inboxShareEvent.title}"</p>
              </div>
              <button onClick={() => setInboxShareEvent(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748B" }}><FiX size={20} /></button>
            </div>

            {/* Tabs */}
            <div style={{ display: "flex", borderBottom: "1px solid #E2E8F0" }}>
              {["users", "groups"].map((tab) => (
                <button key={tab} onClick={() => { setInboxTab(tab); setInboxSearch(""); }}
                  style={{ flex: 1, padding: "11px", border: "none", background: "none", fontWeight: "600", fontSize: "13px", cursor: "pointer",
                    color: inboxTab === tab ? "#1D546D" : "#94A3B8",
                    borderBottom: inboxTab === tab ? "2px solid #1D546D" : "2px solid transparent" }}>
                  {tab === "users" ? `👤 Users (${inboxUsers.length})` : `👥 Groups (${inboxGroups.length})`}
                </button>
              ))}
            </div>

            {/* Search */}
            <div style={{ padding: "12px 24px", borderBottom: "1px solid #E2E8F0", display: "flex", gap: "8px" }}>
              <div style={{ position: "relative", flex: 1 }}>
                <FiSearch style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} size={14} />
                <input type="text" placeholder={`Search ${inboxTab}...`} value={inboxSearch} onChange={(e) => setInboxSearch(e.target.value)}
                  style={{ width: "100%", padding: "8px 12px 8px 30px", borderRadius: "8px", border: "1px solid #E2E8F0", fontSize: "13px", outline: "none", boxSizing: "border-box" }} />
              </div>
              {inboxTab === "groups" && (
                <button onClick={addInboxGroup}
                  style={{ display: "flex", alignItems: "center", gap: "5px", padding: "8px 12px", borderRadius: "8px", border: "none", background: "#1D546D", color: "#fff", fontWeight: "600", fontSize: "12px", cursor: "pointer", whiteSpace: "nowrap" }}>
                  <FiPlus size={13} /> New Group
                </button>
              )}
            </div>

            {/* List */}
            <div style={{ overflowY: "auto", flex: 1 }}>
              {inboxTab === "users" ? (
                inboxUsers.filter((u) =>
                  u.name.toLowerCase().includes(inboxSearch.toLowerCase()) ||
                  u.email.toLowerCase().includes(inboxSearch.toLowerCase())
                ).length === 0 ? (
                  <p style={{ padding: "24px", textAlign: "center", color: "#94A3B8", fontSize: "13px" }}>No users found.</p>
                ) : inboxUsers
                    .filter((u) => u.name.toLowerCase().includes(inboxSearch.toLowerCase()) || u.email.toLowerCase().includes(inboxSearch.toLowerCase()))
                    .map((u) => {
                      const key = `${u.id}-${u.role}`;
                      const sentId = inboxSentIds[key];
                      return (
                        <div key={key} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 24px", borderBottom: "1px solid #F1F5F9" }}>
                          <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: u.role === "Alumni" ? "#3B82F620" : "#10B98120", color: u.role === "Alumni" ? "#3B82F6" : "#10B981", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "14px", flexShrink: 0 }}>
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ margin: 0, fontWeight: "600", fontSize: "13px", color: "#1E293B" }}>{u.name}</p>
                            <p style={{ margin: 0, fontSize: "11px", color: "#64748B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.email} · {u.role}</p>
                          </div>
                          <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                            {sentId ? (
                              <>
                                <span style={{ fontSize: "12px", color: "#10B981", fontWeight: "600", alignSelf: "center" }}>✓ Sent</span>
                                <button onClick={() => unsendFromInbox(key)}
                                  style={{ padding: "6px 10px", borderRadius: "8px", border: "1px solid #EF4444", background: "#fff", color: "#EF4444", fontWeight: "600", fontSize: "12px", cursor: "pointer" }}>
                                  Unsend
                                </button>
                              </>
                            ) : (
                              <button onClick={() => sendToInbox(key, { facultyId: user.id, userId: u.id, userRole: u.role })} disabled={inboxSending}
                                style={{ display: "flex", alignItems: "center", gap: "5px", padding: "7px 14px", borderRadius: "8px", border: "none", background: "#1D546D", color: "#fff", fontWeight: "600", fontSize: "12px", cursor: "pointer" }}>
                                <FiSend size={13} /> Send
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
              ) : (
                inboxGroups.filter((g) => g.name.toLowerCase().includes(inboxSearch.toLowerCase())).length === 0 ? (
                  <p style={{ padding: "24px", textAlign: "center", color: "#94A3B8", fontSize: "13px" }}>No groups yet. Create one above.</p>
                ) : inboxGroups
                    .filter((g) => g.name.toLowerCase().includes(inboxSearch.toLowerCase()))
                    .map((g) => {
                      const key = `group-${g.id}`;
                      const sentId = inboxSentIds[key];
                      return (
                        <div key={key} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 24px", borderBottom: "1px solid #F1F5F9" }}>
                          <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#1D546D20", color: "#1D546D", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <FiUsers size={16} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ margin: 0, fontWeight: "600", fontSize: "13px", color: "#1E293B" }}>{g.name}</p>
                            <p style={{ margin: 0, fontSize: "11px", color: "#64748B" }}>{g.members.length} members</p>
                          </div>
                          <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                            {sentId ? (
                              <>
                                <span style={{ fontSize: "12px", color: "#10B981", fontWeight: "600", alignSelf: "center" }}>✓ Sent</span>
                                <button onClick={() => unsendFromInbox(key)}
                                  style={{ padding: "6px 10px", borderRadius: "8px", border: "1px solid #EF4444", background: "#fff", color: "#EF4444", fontWeight: "600", fontSize: "12px", cursor: "pointer" }}>
                                  Unsend
                                </button>
                              </>
                            ) : (
                              <button onClick={async () => {
                                  for (const m of g.members) {
                                    const mKey = `${m.id}-${m.role}`;
                                    if (!inboxSentIds[mKey]) {
                                      await sendToInbox(mKey, { facultyId: user.id, userId: m.id, userRole: m.role });
                                    }
                                  }
                                  setInboxSentIds((prev) => ({ ...prev, [key]: true }));
                                }} disabled={inboxSending}
                                style={{ display: "flex", alignItems: "center", gap: "5px", padding: "7px 14px", borderRadius: "8px", border: "none", background: "#1D546D", color: "#fff", fontWeight: "600", fontSize: "12px", cursor: "pointer" }}>
                                <FiSend size={13} /> Send to All
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
              )}
            </div>

            <div style={{ padding: "14px 24px", borderTop: "1px solid #E2E8F0", textAlign: "right" }}>
              <button onClick={() => setInboxShareEvent(null)} style={{ padding: "9px 22px", borderRadius: "8px", border: "none", background: colors.secondary, color: "#fff", fontWeight: "600", cursor: "pointer" }}>Done</button>
            </div>
          </div>
        </div>
      )}

      {/* ── ADD EVENT MODAL ── */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", width: "100%", maxWidth: "540px", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>

            {/* Modal Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: "1px solid #E2E8F0" }}>
              <h2 style={{ margin: 0, fontSize: "18px", color: "#041822" }}>Create New Event</h2>
              <button onClick={closeModal} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748B" }}><FiX size={20} /></button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "18px" }}>

              {/* Title */}
              <div>
                <label style={labelStyle}>Event Title <span style={{ color: "red" }}>*</span></label>
                <input style={inputStyle} placeholder="e.g. Annual Alumni Meet 2025" value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
              </div>

              {/* Type */}
              <div>
                <label style={labelStyle}>Event Type <span style={{ color: "red" }}>*</span></label>
                <select style={inputStyle} value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                  {EVENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* Date, Time & Location row */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                <div>
                  <label style={labelStyle}>Date <span style={{ color: "red" }}>*</span></label>
                  <input type="date" style={inputStyle} value={form.date}
                    onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
                </div>
                <div>
                  <label style={labelStyle}>Time <span style={{ color: "#94A3B8", fontWeight: 400 }}>(optional)</span></label>
                  <input type="time" style={inputStyle} value={form.time}
                    onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} />
                </div>
              </div>

              {/* Location */}
              <div>
                <label style={labelStyle}>Location <span style={{ color: "red" }}>*</span></label>
                <input style={inputStyle} placeholder="e.g. Auditorium / Online" value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
              </div>

              {/* Description */}
              <div>
                <label style={labelStyle}>Description <span style={{ color: "#94A3B8", fontWeight: 400 }}>(optional)</span></label>
                <textarea style={{ ...inputStyle, resize: "vertical", minHeight: "80px" }} placeholder="Brief description of the event..."
                  value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
              </div>

              {/* Poster Upload */}
              <div>
                <label style={labelStyle}>Event Poster <span style={{ color: "#94A3B8", fontWeight: 400 }}>(optional)</span></label>
                <label style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 14px", borderRadius: "8px", border: `2px dashed ${colors.border}`, cursor: "pointer", color: "#64748B", fontSize: "14px" }}>
                  <FiUpload size={18} />
                  {form.poster ? form.poster.name : "Click to upload image (JPG, PNG)"}
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={handlePosterChange} />
                </label>
                {form.posterPreview && (
                  <div style={{ marginTop: "10px", position: "relative", display: "inline-block" }}>
                    <img src={form.posterPreview} alt="preview" style={{ width: "100%", maxHeight: "180px", objectFit: "cover", borderRadius: "8px", border: `1px solid ${colors.border}` }} />
                    <button onClick={() => setForm((f) => ({ ...f, poster: null, posterPreview: null }))}
                      style={{ position: "absolute", top: "6px", right: "6px", background: "rgba(0,0,0,0.55)", border: "none", borderRadius: "50%", width: "24px", height: "24px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#fff" }}>
                      <FiX size={13} />
                    </button>
                  </div>
                )}
              </div>

              {formError && <p style={{ color: "red", fontSize: "13px", margin: 0 }}>{formError}</p>}
            </div>

            {/* Modal Footer */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", padding: "16px 24px", borderTop: "1px solid #E2E8F0" }}>
              <button onClick={closeModal} style={{ padding: "10px 20px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: "#fff", cursor: "pointer", fontWeight: "600", color: "#475569" }}>
                Cancel
              </button>
              <button onClick={handleSubmit} style={{ padding: "10px 24px", borderRadius: "8px", border: "none", background: colors.secondary, color: "#fff", fontWeight: "600", cursor: "pointer" }}>
                Create Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageEvents;
