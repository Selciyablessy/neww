import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiCalendar, FiSearch, FiX, FiEye, FiMapPin, FiClock } from "react-icons/fi";

const colors = {
  bg: "#F4F7FA", card: "#FFFFFF", header: "#0F0E0E",
  textPrimary: "#0F0E0E", textSecondary: "#6B7280",
  accent: "#1D546D", border: "#E5E7EB",
};

const getStatusStyle = (status) => ({
  padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: "600",
  background: status === "Upcoming" ? "#DCFCE7" : "#E2E8F0",
  color: status === "Upcoming" ? "#10B981" : "#475569",
});

const AdminEvents = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [viewEvent, setViewEvent] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch("http://localhost:8080/api/events")
      .then((r) => r.ok ? r.json() : [])
      .then(data => setEvents(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const types = ["All", ...new Set(events.map((e) => e.type))];

  const filtered = events.filter((e) => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "All" || e.type === typeFilter;
    const matchDate = !dateFilter || e.date === dateFilter;
    return matchSearch && matchType && matchDate;
  });

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "Segoe UI, sans-serif" }}>

      {/* Header */}
      <header style={{ background: colors.header, height: "64px", display: "flex", justifyContent: "space-between", alignItems: "center", color: "#fff", padding: "0 30px" }}>
        <img src={require("../assets/sample.png")} alt="GradLink" style={{ height: 45, cursor: "pointer" }} onClick={() => navigate("/admin-dashboard")} />
        <div style={{ display: "flex", alignItems: "center", gap: "25px", fontSize: "14px", fontWeight: "500" }}>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/manage-alumni")}>Alumni</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/manage-faculty")}>Faculty</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/manage-students")}>Students</span>
          <span style={{ cursor: "pointer", color: "#5F9EA0", fontWeight: "600" }}>Events</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/queries")}>Queries</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/inbox")}>Inbox</span>
          <button onClick={() => navigate("/admin-dashboard")} style={{ background: colors.accent, border: "none", padding: "8px 16px", borderRadius: "8px", color: "#fff", cursor: "pointer", fontWeight: "600" }}>Dashboard</button>
        </div>
      </header>

      <div style={{ padding: "30px 40px" }}>
        {/* Page Title */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
          <FiCalendar size={22} color={colors.accent} />
          <h2 style={{ margin: 0, color: colors.textPrimary, fontSize: "22px" }}>All Events</h2>
        </div>
        <p style={{ color: colors.textSecondary, marginBottom: "24px" }}>Browse all events created across the portal.</p>

        {/* Filters */}
        <div style={{ background: colors.card, borderRadius: "12px", border: `1px solid ${colors.border}`, padding: "16px 20px", marginBottom: "22px", display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative", flex: "1 1 260px" }}>
            <FiSearch style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }} size={15} />
            <input type="text" placeholder="Search by title..." value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "9px 12px 9px 32px", borderRadius: "8px", border: `1px solid ${colors.border}`, fontSize: "14px", outline: "none", boxSizing: "border-box" }} />
          </div>

          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
            style={{ padding: "9px 14px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: "#fff", cursor: "pointer", fontSize: "14px", minWidth: "150px" }}>
            {types.map((t, i) => <option key={i} value={t}>{t === "All" ? "All Types" : t}</option>)}
          </select>

          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}
            style={{ padding: "9px 14px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: "#fff", fontSize: "14px", cursor: "pointer" }} />

          {dateFilter && (
            <button onClick={() => setDateFilter("")}
              style={{ padding: "8px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: "#fff", cursor: "pointer", color: "#EF4444", display: "flex", alignItems: "center" }}>
              <FiX size={15} />
            </button>
          )}

          <span style={{ marginLeft: "auto", fontSize: "13px", color: colors.textSecondary, whiteSpace: "nowrap" }}>
            {filtered.length} event{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Events Grid */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px", color: colors.textSecondary }}>Loading events...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px", color: colors.textSecondary }}>No events found.</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
            {filtered.map((event) => (
              <div key={event.id} style={{ background: colors.card, borderRadius: "14px", border: `1px solid ${colors.border}`, boxShadow: "0 4px 14px rgba(0,0,0,0.06)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
                {event.posterBase64 ? (
                  <img src={event.posterBase64} alt="poster" style={{ width: "100%", height: "160px", objectFit: "cover" }} />
                ) : (
                  <div style={{ width: "100%", height: "100px", background: `${colors.accent}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <FiCalendar size={36} color={colors.accent} style={{ opacity: 0.4 }} />
                  </div>
                )}
                <div style={{ padding: "16px", flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
                    <h3 style={{ margin: 0, fontSize: "15px", fontWeight: "700", color: colors.textPrimary, lineHeight: "1.3" }}>{event.title}</h3>
                    <span style={getStatusStyle(event.status)}>{event.status}</span>
                  </div>
                  <span style={{ display: "inline-block", padding: "2px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", background: "#1D546D15", color: colors.accent, alignSelf: "flex-start" }}>{event.type}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: colors.textSecondary }}>
                    <FiClock size={13} />
                    {event.date}{event.time ? ` at ${event.time}` : ""}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: colors.textSecondary }}>
                    <FiMapPin size={13} />
                    {event.location}
                  </div>
                  {event.description && (
                    <p style={{ margin: 0, fontSize: "12px", color: colors.textSecondary, lineHeight: "1.5", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                      {event.description}
                    </p>
                  )}
                  <button onClick={() => setViewEvent(event)}
                    style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", padding: "9px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: "#fff", cursor: "pointer", fontWeight: "600", fontSize: "13px", color: colors.accent }}>
                    <FiEye size={14} /> View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* View Event Modal */}
      {viewEvent && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", width: "100%", maxWidth: "500px", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 24px", borderBottom: "1px solid #E2E8F0" }}>
              <h2 style={{ margin: 0, fontSize: "17px", color: colors.textPrimary }}>Event Details</h2>
              <button onClick={() => setViewEvent(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748B" }}><FiX size={20} /></button>
            </div>
            <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: "14px" }}>
              {viewEvent.posterBase64 && (
                <img src={viewEvent.posterBase64} alt="poster" style={{ width: "100%", maxHeight: "200px", objectFit: "cover", borderRadius: "10px", border: "1px solid #E2E8F0" }} />
              )}
              {[
                ["Title", viewEvent.title],
                ["Type", viewEvent.type],
                ["Date", viewEvent.date],
                ["Time", viewEvent.time || "—"],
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
            <div style={{ padding: "14px 24px", borderTop: "1px solid #E2E8F0", textAlign: "right" }}>
              <button onClick={() => setViewEvent(null)} style={{ padding: "9px 24px", borderRadius: "8px", border: "none", background: colors.accent, color: "#fff", fontWeight: "600", cursor: "pointer" }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEvents;
