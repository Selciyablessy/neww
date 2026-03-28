import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { FiPlus, FiEye, FiTrash2, FiX, FiUpload, FiCalendar } from "react-icons/fi";
import AlumniHeader from "./AlumniHeader";

const EVENT_TYPES = ["Workshop", "Webinar", "Seminar", "Meet", "Other"];

const EMPTY_FORM = {
  title: "", type: "Workshop", date: "", time: "", location: "",
  description: "", posterPreview: null,
};

const AlumniEvents = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme, colors } = useTheme();
  const dropdownRef = useRef(null);

  const loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [viewEvent, setViewEvent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const BASE = "http://localhost:8080/api/events";

  useEffect(() => {
    setLoading(true);
    fetch(BASE)
      .then((r) => r.ok ? r.json() : [])
      .then((data) => {
        const mine = Array.isArray(data)
          ? data.filter((e) => e.createdByAlumniId === loggedInUser.id)
          : [];
        setEvents(mine);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handlePosterChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm((f) => ({ ...f, posterPreview: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.date || !form.location.trim()) {
      setFormError("Title, Date, and Location are required.");
      return;
    }
    setSubmitting(true);
    const payload = {
      title: form.title,
      type: form.type,
      date: form.date,
      time: form.time || null,
      location: form.location,
      description: form.description,
      posterBase64: form.posterPreview || null,
      createdByAlumniId: loggedInUser.id,
      status: "Upcoming",
    };
    try {
      const res = await fetch(BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await res.text());
      const saved = await res.json();
      setEvents((prev) => [saved, ...prev]);
      setForm(EMPTY_FORM);
      setFormError("");
      setShowModal(false);
    } catch (e) {
      setFormError(e.message || "Failed to create event.");
    }
    setSubmitting(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await fetch(`${BASE}/${deleteTarget.id}`, { method: "DELETE" });
      setEvents((prev) => prev.filter((e) => e.id !== deleteTarget.id));
    } catch (_) {}
    setDeleteTarget(null);
  };

  const formatTime = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":");
    const hr = parseInt(h);
    return `${hr % 12 || 12}:${m} ${hr >= 12 ? "PM" : "AM"}`;
  };

  const card = {
    background: colors.card,
    borderRadius: 14,
    border: `1px solid ${colors.border}`,
    boxShadow: "0 4px 14px rgba(0,0,0,0.05)",
  };

  const inputStyle = {
    width: "100%", padding: "10px 12px", borderRadius: 8,
    border: `1px solid ${colors.border}`, fontSize: 14,
    outline: "none", boxSizing: "border-box", background: "#fff",
  };

  const labelStyle = {
    fontSize: 13, fontWeight: 600, color: colors.textPrimary,
    marginBottom: 6, display: "block",
  };

  return (
    <div style={{ background: colors.bg, minHeight: "100vh", fontFamily: "Segoe UI, sans-serif" }}>
      <AlumniHeader />

      {/* MAIN */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>

        {/* Page Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>My Events</h1>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: colors.textSecondary }}>Create and manage events for students and alumni</p>
          </div>
          <button onClick={() => setShowModal(true)}
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", borderRadius: 10, border: "none", background: "#1D546D", color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
            <FiPlus size={16} /> Create Event
          </button>
        </div>

        {/* Events Grid */}
        {loading ? (
          <p style={{ textAlign: "center", color: colors.textSecondary, padding: 40 }}>Loading...</p>
        ) : events.length === 0 ? (
          <div style={{ ...card, padding: 60, textAlign: "center" }}>
            <FiCalendar size={40} color="#5F9598" style={{ marginBottom: 12 }} />
            <p style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, margin: "0 0 6px" }}>No events yet</p>
            <p style={{ fontSize: 13, color: colors.textSecondary, margin: "0 0 20px" }}>Create your first event to engage with students and alumni</p>
            <button onClick={() => setShowModal(true)}
              style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: "#1D546D", color: "#fff", fontWeight: 600, cursor: "pointer" }}>
              Create Event
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
            {events.map((e) => (
              <div key={e.id} style={{ ...card, overflow: "hidden" }}>
                {e.posterBase64 ? (
                  <img src={e.posterBase64} alt="poster" style={{ width: "100%", height: 160, objectFit: "cover" }} />
                ) : (
                  <div style={{ width: "100%", height: 100, background: "linear-gradient(135deg, #041822, #1D546D)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <FiCalendar size={32} color="#5F9598" />
                  </div>
                )}
                <div style={{ padding: 18 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: colors.textPrimary, flex: 1 }}>{e.title}</h3>
                    <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, fontWeight: 600, background: "#DCFCE7", color: "#10B981", marginLeft: 8, whiteSpace: "nowrap" }}>
                      {e.status || "Upcoming"}
                    </span>
                  </div>
                  <p style={{ margin: "0 0 4px", fontSize: 12, color: colors.textSecondary }}>
                    📅 {e.date}{e.time ? ` • ${formatTime(e.time)}` : ""}
                  </p>
                  <p style={{ margin: "0 0 4px", fontSize: 12, color: colors.textSecondary }}>📍 {e.location}</p>
                  <p style={{ margin: "0 0 14px", fontSize: 12, color: "#1D546D", fontWeight: 600 }}>🏷 {e.type}</p>
                  {e.description && (
                    <p style={{ margin: "0 0 14px", fontSize: 12, color: colors.textSecondary, lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {e.description}
                    </p>
                  )}
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => setViewEvent(e)}
                      style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "8px 0", borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.card, color: colors.textPrimary, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                      <FiEye size={14} /> View
                    </button>
                    <button onClick={() => setDeleteTarget(e)}
                      style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "8px 0", borderRadius: 8, border: "none", background: "#FEF2F2", color: "#EF4444", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                      <FiTrash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CREATE EVENT MODAL */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: "1px solid #E2E8F0" }}>
              <h2 style={{ margin: 0, fontSize: 18, color: "#041822" }}>Create New Event</h2>
              <button onClick={() => { setShowModal(false); setForm(EMPTY_FORM); setFormError(""); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748B" }}><FiX size={20} /></button>
            </div>
            <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>

              <div>
                <label style={labelStyle}>Event Title <span style={{ color: "red" }}>*</span></label>
                <input style={inputStyle} placeholder="e.g. Tech Talk 2025" value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
              </div>

              <div>
                <label style={labelStyle}>Event Type</label>
                <select style={inputStyle} value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                  {EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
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

              <div>
                <label style={labelStyle}>Location <span style={{ color: "red" }}>*</span></label>
                <input style={inputStyle} placeholder="e.g. Auditorium / Online" value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
              </div>

              <div>
                <label style={labelStyle}>Description <span style={{ color: "#94A3B8", fontWeight: 400 }}>(optional)</span></label>
                <textarea style={{ ...inputStyle, resize: "vertical", minHeight: 80 }} placeholder="Brief description..."
                  value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
              </div>

              <div>
                <label style={labelStyle}>Event Poster <span style={{ color: "#94A3B8", fontWeight: 400 }}>(optional)</span></label>
                <label style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 8, border: "2px dashed #CBD5E1", cursor: "pointer", color: "#64748B", fontSize: 14 }}>
                  <FiUpload size={18} />
                  {form.posterPreview ? "Poster selected ✓" : "Click to upload image"}
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={handlePosterChange} />
                </label>
                {form.posterPreview && (
                  <div style={{ marginTop: 10, position: "relative" }}>
                    <img src={form.posterPreview} alt="preview" style={{ width: "100%", maxHeight: 160, objectFit: "cover", borderRadius: 8, border: "1px solid #E2E8F0" }} />
                    <button onClick={() => setForm((f) => ({ ...f, posterPreview: null }))}
                      style={{ position: "absolute", top: 6, right: 6, background: "rgba(0,0,0,0.55)", border: "none", borderRadius: "50%", width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#fff" }}>
                      <FiX size={13} />
                    </button>
                  </div>
                )}
              </div>

              {formError && <p style={{ color: "red", fontSize: 13, margin: 0 }}>{formError}</p>}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, padding: "16px 24px", borderTop: "1px solid #E2E8F0" }}>
              <button onClick={() => { setShowModal(false); setForm(EMPTY_FORM); setFormError(""); }}
                style={{ padding: "10px 20px", borderRadius: 8, border: "1px solid #E2E8F0", background: "#fff", cursor: "pointer", fontWeight: 600, color: "#475569" }}>
                Cancel
              </button>
              <button onClick={handleSubmit} disabled={submitting}
                style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: "#1D546D", color: "#fff", fontWeight: 600, cursor: "pointer", opacity: submitting ? 0.7 : 1 }}>
                {submitting ? "Creating..." : "Create Event"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW EVENT MODAL */}
      {viewEvent && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: "1px solid #E2E8F0" }}>
              <h2 style={{ margin: 0, fontSize: 18, color: "#041822" }}>Event Details</h2>
              <button onClick={() => setViewEvent(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748B" }}><FiX size={20} /></button>
            </div>
            <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
              {viewEvent.posterBase64 && (
                <img src={viewEvent.posterBase64} alt="poster" style={{ width: "100%", maxHeight: 200, objectFit: "cover", borderRadius: 10, border: "1px solid #E2E8F0" }} />
              )}
              {[
                ["Title", viewEvent.title],
                ["Type", viewEvent.type],
                ["Date", viewEvent.date],
                ["Time", viewEvent.time ? formatTime(viewEvent.time) : "—"],
                ["Location", viewEvent.location],
                ["Status", viewEvent.status || "Upcoming"],
                ["Description", viewEvent.description || "—"],
              ].map(([label, value]) => (
                <div key={label} style={{ display: "flex", gap: 12 }}>
                  <span style={{ minWidth: 90, fontWeight: 600, fontSize: 13, color: "#64748B" }}>{label}</span>
                  <span style={{ fontSize: 14, color: "#1E293B" }}>{value}</span>
                </div>
              ))}
            </div>
            <div style={{ padding: "16px 24px", borderTop: "1px solid #E2E8F0", textAlign: "right" }}>
              <button onClick={() => setViewEvent(null)} style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: "#1D546D", color: "#fff", fontWeight: 600, cursor: "pointer" }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM MODAL */}
      {deleteTarget && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 12, width: "100%", maxWidth: 300, padding: "24px 20px", textAlign: "center", boxShadow: "0 12px 40px rgba(0,0,0,0.18)" }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#FEF2F2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
              <FiTrash2 size={20} color="#EF4444" />
            </div>
            <h3 style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 700, color: "#041822" }}>Delete Event?</h3>
            <p style={{ margin: "0 0 18px", fontSize: 12, color: "#64748B" }}>Delete <strong>"{deleteTarget.title}"</strong>? This cannot be undone.</p>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setDeleteTarget(null)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "1px solid #E2E8F0", background: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer", color: "#475569" }}>Cancel</button>
              <button onClick={handleDelete} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: "#EF4444", color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlumniEvents;
