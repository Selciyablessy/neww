import React, { useState, useEffect } from "react";
import StudentHeader from "./StudentHeader";
import { addNotification } from "./useNotifications";

const StudentWorkshops = () => {
  const colors = {
    primary: "#041822",
    secondary: "#1D546D",
    accent: "#5F9598",
    background: "#F3F4F4",
    card: "#FFFFFF",
    border: "#E5E7EB",
    textLight: "#6B7280",
  };

  const student = JSON.parse(localStorage.getItem("user") || "{}");

  const [events, setEvents] = useState([]);
  const [registeredIds, setRegisteredIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [successMsg, setSuccessMsg] = useState("");
  const registeredRef = React.useRef(null);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [evRes, regRes] = await Promise.all([
        fetch("http://localhost:8080/api/events"),
        fetch(`http://localhost:8080/api/events/registered?studentId=${student.id}`),
      ]);
      const evData = await evRes.json();
      const regData = await regRes.json();
      setEvents(Array.isArray(evData) ? evData : []);
      setRegisteredIds(Array.isArray(regData) ? regData : []);
    } catch (_) {}
    setLoading(false);
  };

  const handleRegister = async (eventId) => {
    setRegistering(eventId);
    try {
      const res = await fetch(`http://localhost:8080/api/events/${eventId}/register?studentId=${student.id}`, { method: "POST" });
      if (res.ok) {
        const ev = events.find((e) => e.id === eventId);
        setRegisteredIds((prev) => [...prev, eventId]);
        addNotification(student.id, {
          title: "Event Registration Confirmed",
          message: `You have successfully registered for "${ev?.title}". Date: ${ev?.date || ""}${ev?.time ? " at " + ev.time : ""}. Location: ${ev?.location || ""}.`,
          type: "event",
        });
        showSuccess("Registered successfully!");
      }
    } catch (_) {}
    setRegistering(null);
  };

  const handleUnregister = async (eventId) => {
    setRegistering(eventId);
    try {
      const res = await fetch(`http://localhost:8080/api/events/${eventId}/register?studentId=${student.id}`, { method: "DELETE" });
      if (res.ok) {
        setRegisteredIds((prev) => prev.filter((id) => id !== eventId));
        showSuccess("Unregistered successfully.");
      }
    } catch (_) {}
    setRegistering(null);
  };

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const types = ["All", ...new Set(events.map((e) => e.type).filter(Boolean))];

  const filtered = events.filter((e) => {
    const matchSearch = e.title?.toLowerCase().includes(search.toLowerCase()) ||
      e.location?.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "All" || e.type === filterType;
    return matchSearch && matchType;
  });

  const upcomingFiltered = filtered.filter((e) => e.status?.toLowerCase() !== "completed");
  const myEvents = events.filter((e) => registeredIds.includes(e.id));

  const statusBadge = (status) => {
    const s = status?.toLowerCase();
    if (s === "upcoming") return { bg: "#DBEAFE", color: "#1E40AF", label: "Upcoming" };
    if (s === "closed") return { bg: "#FEF2F2", color: "#EF4444", label: "Closed" };
    return { bg: "#FEF3C7", color: "#92400E", label: status || "—" };
  };

  const isEventClosed = (ev) => {
    if (!ev.date) return false;
    try {
      const eventDate = new Date(ev.date);
      if (ev.time) {
        const [hours, minutes] = ev.time.split(":");
        eventDate.setHours(parseInt(hours), parseInt(minutes));
      }
      return eventDate < new Date();
    } catch {
      return false;
    }
  };

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: colors.background, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <StudentHeader notificationCount={4} />

      {/* Success Toast */}
      {successMsg && (
        <div style={{ position: "fixed", top: "80px", right: "24px", zIndex: 9999, background: "#10B981", color: "#fff", padding: "12px 20px", borderRadius: "10px", fontWeight: "600", fontSize: "14px", boxShadow: "0 4px 16px rgba(0,0,0,0.15)" }}>
          {successMsg}
        </div>
      )}

      <main style={{ flex: 1, padding: "40px" }}>
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "18px", marginBottom: "28px" }}>
          {[
            { value: events.length, label: "Total Events", color: "#3B82F6", onClick: null },
            { value: registeredIds.length, label: "Registered", color: "#10B981", onClick: () => registeredRef.current?.scrollIntoView({ behavior: "smooth" }) },
            { value: upcomingFiltered.length, label: "Upcoming", color: "#F59E0B", onClick: null },
          ].map((stat, i) => (
            <div key={i} onClick={stat.onClick}
              style={{ background: colors.card, padding: "20px", borderRadius: "12px", border: `1px solid ${colors.border}`, boxShadow: "0 4px 12px rgba(0,0,0,0.04)", cursor: stat.onClick ? "pointer" : "default" }}>
              <h3 style={{ color: stat.color, fontSize: "32px", margin: 0 }}>{stat.value}</h3>
              <span style={{ color: colors.textLight, fontSize: "14px" }}>{stat.label}</span>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap", alignItems: "center" }}>
          <input
            type="text" placeholder="Search events..." value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ padding: "9px 14px", borderRadius: "8px", border: `1px solid ${colors.border}`, fontSize: "14px", outline: "none", minWidth: "220px" }}
          />
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {types.map((t) => (
              <button key={t} onClick={() => setFilterType(t)}
                style={{ padding: "6px 14px", borderRadius: "20px", border: `1px solid ${colors.border}`, cursor: "pointer", fontSize: "13px", fontWeight: "500",
                  background: filterType === t ? colors.secondary : "#fff",
                  color: filterType === t ? "#fff" : colors.textLight }}>
                {t}
              </button>
            ))}
          </div>
        </div>

        <h2 style={{ color: colors.primary, marginBottom: "16px", fontSize: "20px" }}>All Events</h2>

        {loading ? (
          <p style={{ color: colors.textLight, textAlign: "center", padding: "60px" }}>Loading events...</p>
        ) : filtered.length === 0 ? (
          <p style={{ color: colors.textLight, textAlign: "center", padding: "60px" }}>No events found.</p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "20px", marginBottom: "40px" }}>
            {filtered.map((ev) => {
              const isReg = registeredIds.includes(ev.id);
              const badge = statusBadge(ev.status);
              const isClosed = ev.status?.toLowerCase() === "closed";
              return (
                <div key={ev.id}
                  style={{ background: colors.card, borderRadius: "14px", border: `1px solid ${colors.border}`, boxShadow: "0 6px 20px rgba(6,30,41,0.06)", overflow: "hidden", transition: "all 0.2s ease" }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 10px 28px rgba(6,30,41,0.1)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(6,30,41,0.06)"; }}>

                  {/* Poster */}
                  {ev.posterBase64 ? (
                    <img src={ev.posterBase64} alt={ev.title} style={{ width: "100%", height: "160px", objectFit: "cover" }} />
                  ) : (
                    <div style={{ width: "100%", height: "160px", background: "linear-gradient(135deg, #1D546D, #5F9598)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    </div>
                  )}

                  <div style={{ padding: "20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px", gap: "8px" }}>
                      <h3 style={{ margin: 0, color: colors.primary, fontSize: "16px", flex: 1 }}>{ev.title}</h3>
                      <span style={{ padding: "3px 9px", borderRadius: "6px", fontSize: "11px", fontWeight: "600", background: badge.bg, color: badge.color, flexShrink: 0 }}>{badge.label}</span>
                    </div>

                    {ev.type && (
                      <span style={{ display: "inline-block", padding: "3px 10px", background: "#F3F4F6", borderRadius: "6px", fontSize: "12px", color: colors.secondary, fontWeight: "600", marginBottom: "10px" }}>{ev.type}</span>
                    )}

                    <div style={{ marginBottom: "14px" }}>
                      {ev.date && <p style={{ fontSize: "13px", color: colors.textLight, margin: "5px 0", display: "flex", alignItems: "center", gap: "7px" }}>📅 {ev.date}{ev.time ? ` · ${ev.time}` : ""}</p>}
                      {ev.location && <p style={{ fontSize: "13px", color: colors.textLight, margin: "5px 0", display: "flex", alignItems: "center", gap: "7px" }}>📍 {ev.location}</p>}
                      {ev.description && <p style={{ fontSize: "13px", color: colors.textLight, margin: "8px 0 0", lineHeight: "1.5", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{ev.description}</p>}
                    </div>

                    {isClosed ? (
                      <div style={{ padding: "9px", background: "#FEF2F2", borderRadius: "8px", textAlign: "center", fontSize: "13px", color: "#EF4444", fontWeight: "600" }}>Registration Closed</div>
                    ) : isReg ? (
                      <div style={{ display: "flex", gap: "8px" }}>
                        <div style={{ flex: 1, padding: "9px", background: "#10B98115", borderRadius: "8px", textAlign: "center", fontSize: "13px", color: "#10B981", fontWeight: "600" }}>✓ Registered</div>
                        <button onClick={() => handleUnregister(ev.id)} disabled={registering === ev.id}
                          style={{ padding: "9px 14px", background: "#FEF2F2", color: "#EF4444", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontWeight: "600" }}>
                          {registering === ev.id ? "..." : "Cancel"}
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => handleRegister(ev.id)} disabled={registering === ev.id}
                        style={{ width: "100%", padding: "10px", background: registering === ev.id ? "#E5E7EB" : colors.secondary, color: registering === ev.id ? "#9CA3AF" : "#fff", border: "none", borderRadius: "8px", cursor: registering === ev.id ? "not-allowed" : "pointer", fontWeight: "600", fontSize: "14px", transition: "background 0.2s" }}
                        onMouseEnter={(e) => { if (registering !== ev.id) e.currentTarget.style.background = colors.primary; }}
                        onMouseLeave={(e) => { if (registering !== ev.id) e.currentTarget.style.background = colors.secondary; }}>
                        {registering === ev.id ? "Registering..." : "Register Now"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {myEvents.length > 0 && (
          <>
            <h2 ref={registeredRef} style={{ color: colors.primary, margin: "40px 0 16px", fontSize: "20px" }}>My Registered Events</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "20px" }}>
              {myEvents.map((ev) => {
                const badge = statusBadge(ev.status);
                return (
                  <div key={ev.id} style={{ background: colors.card, borderRadius: "14px", border: `1px solid ${colors.border}`, boxShadow: "0 6px 20px rgba(6,30,41,0.06)", overflow: "hidden" }}>
                    {ev.posterBase64 ? (
                      <img src={ev.posterBase64} alt={ev.title} style={{ width: "100%", height: "140px", objectFit: "cover" }} />
                    ) : (
                      <div style={{ width: "100%", height: "140px", background: "linear-gradient(135deg, #1D546D, #5F9598)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                      </div>
                    )}
                    <div style={{ padding: "16px 18px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px", marginBottom: "8px" }}>
                        <h3 style={{ margin: 0, color: colors.primary, fontSize: "15px", flex: 1 }}>{ev.title}</h3>
                        <span style={{ padding: "3px 9px", borderRadius: "6px", fontSize: "11px", fontWeight: "600", background: badge.bg, color: badge.color, flexShrink: 0 }}>{badge.label}</span>
                      </div>
                      {ev.date && <p style={{ fontSize: "13px", color: colors.textLight, margin: "4px 0", display: "flex", alignItems: "center", gap: "6px" }}>📅 {ev.date}{ev.time ? ` · ${ev.time}` : ""}</p>}
                      {ev.location && <p style={{ fontSize: "13px", color: colors.textLight, margin: "4px 0", display: "flex", alignItems: "center", gap: "6px" }}>📍 {ev.location}</p>}
                      <div style={{ marginTop: "12px", padding: "8px", background: "#10B98115", borderRadius: "8px", textAlign: "center", fontSize: "13px", color: "#10B981", fontWeight: "600" }}>✓ Registered</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default StudentWorkshops;
