import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import logo from "../assets/gradlink-dark.png";
import { FiPlus, FiX, FiUpload, FiUsers, FiTrash2, FiChevronDown, FiChevronUp } from "react-icons/fi";
import FacultyHeader from "./FacultyHeader";

const BASE = "http://localhost:8080/api/workshops";

const EMPTY_FORM = {
  title: "", topic: "", date: "", time: "", location: "", mode: "Online",
  capacity: "", description: "", posterPreview: null,
  alumniId: "", alumniName: "", meetLink: "",
};

const STATUS_COLOR = {
  Draft: { bg: "#F1F5F9", color: "#64748B" },
  Published: { bg: "#DCFCE7", color: "#16A34A" },
  Ongoing: { bg: "#FEF9C3", color: "#CA8A04" },
  Completed: { bg: "#EDE9FE", color: "#7C3AED" },
};

const ALUMNI_COLOR = {
  Pending: { bg: "#FEF3C7", color: "#92400E" },
  Accepted: { bg: "#DCFCE7", color: "#16A34A" },
  Declined: { bg: "#FEE2E2", color: "#DC2626" },
};

const FacultyWorkshop = () => {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [registrations, setRegistrations] = useState({});
  const [alumniList, setAlumniList] = useState([]);
  const [alumniSearch, setAlumniSearch] = useState("");
  const [alumniSearchResults, setAlumniSearchResults] = useState([]);
  const [alumniSearching, setAlumniSearching] = useState(false);
  const [meetLinkInput, setMeetLinkInput] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedbackPopup, setFeedbackPopup] = useState(null);
  const [tab, setTab] = useState("my");
  const [proposals, setProposals] = useState([]);
  const [proposalsLoading, setProposalsLoading] = useState(false);

  useEffect(() => {
    loadWorkshops();
    loadProposals();
  }, []);

  const loadProposals = () => {
    setProposalsLoading(true);
    fetch(`${BASE}/proposals`)
      .then((r) => r.ok ? r.json() : [])
      .then((d) => setProposals(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setProposalsLoading(false));
  };

  const handleApproveProposal = async (w) => {
    const res = await fetch(`${BASE}/${w.id}/approve-proposal`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ facultyId: user.id, facultyName: user.name }),
    });
    if (res.ok) {
      const updated = await res.json();
      setProposals((p) => p.map((x) => x.id === updated.id ? updated : x));
    }
  };

  const handleRejectProposal = async (w) => {
    const res = await fetch(`${BASE}/${w.id}/reject-proposal`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (res.ok) {
      const updated = await res.json();
      setProposals((p) => p.map((x) => x.id === updated.id ? updated : x));
    }
  };

  const searchAlumni = async (query) => {
    setAlumniSearch(query);
    if (!query.trim()) { setAlumniSearchResults([]); return; }
    setAlumniSearching(true);
    try {
      const res = await fetch(`http://localhost:8080/api/alumni/search?query=${encodeURIComponent(query)}`);
      const data = await res.json();
      setAlumniSearchResults(Array.isArray(data) ? data : []);
    } catch (_) {}
    setAlumniSearching(false);
  };

  const loadWorkshops = () => {
    setLoading(true);
    fetch(`${BASE}/faculty/${user.id}`)
      .then((r) => r.ok ? r.json() : [])
      .then((d) => setWorkshops(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const loadRegistrations = async (workshopId) => {
    if (registrations[workshopId]) return;
    const res = await fetch(`${BASE}/${workshopId}/registrations`);
    const data = await res.json();
    setRegistrations((prev) => ({ ...prev, [workshopId]: Array.isArray(data) ? data : [] }));
  };

  const toggleExpand = (id) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    loadRegistrations(id);
  };

  const handlePoster = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm((f) => ({ ...f, posterPreview: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleCreate = async () => {
    if (!form.title.trim() || !form.date || !form.location.trim()) {
      setFormError("Title, Date and Location are required."); return;
    }
    setSubmitting(true);
    const payload = {
      facultyId: user.id,
      facultyName: user.name,
      title: form.title,
      topic: form.topic,
      date: form.date,
      time: form.time || null,
      location: form.location,
      mode: form.mode,
      capacity: form.capacity ? Number(form.capacity) : null,
      description: form.description,
      posterBase64: form.posterPreview || null,
      meetLink: form.meetLink || null,
      alumniId: form.alumniId ? Number(form.alumniId) : null,
      alumniName: form.alumniName || null,
      workshopStatus: "Draft",
      alumniStatus: form.alumniId ? "Pending" : null,
    };
    try {
      const res = await fetch(BASE, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await res.text());
      const saved = await res.json();
      setWorkshops((p) => [saved, ...p]);
      setShowCreate(false); setForm(EMPTY_FORM); setFormError("");
    } catch (e) { setFormError(e.message || "Failed to create."); }
    setSubmitting(false);
  };

  const handlePublish = async (w) => {
    const res = await fetch(`${BASE}/${w.id}/publish`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ meetLink: w.meetLink || null }),
    });
    if (res.ok) { const updated = await res.json(); updateWorkshop(updated); }
  };

  const handleStatusChange = async (id, status) => {
    const res = await fetch(`${BASE}/${id}/status`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) { const updated = await res.json(); updateWorkshop(updated); }
  };

  const handleShortlist = async (regId, workshopId, val) => {
    const res = await fetch(`${BASE}/registrations/${regId}/shortlist`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shortlisted: val }),
    });
    if (res.ok) {
      const updated = await res.json();
      setRegistrations((prev) => ({
        ...prev,
        [workshopId]: prev[workshopId].map((r) => r.id === regId ? updated : r),
      }));
    }
  };

  const handleEnableFeedback = async (id) => {
    const res = await fetch(`${BASE}/${id}/enable-feedback`, { method: "PATCH" });
    if (res.ok) { const updated = await res.json(); updateWorkshop(updated); }
  };

  const handleIssueCerts = async (id) => {
    const res = await fetch(`${BASE}/${id}/issue-certificates`, { method: "PATCH" });
    if (res.ok) {
      const updated = await res.json();
      updateWorkshop(updated);
      setRegistrations((prev) => ({
        ...prev,
        [id]: (prev[id] || []).map((r) => ({ ...r, certificateIssued: true })),
      }));
    }
  };

  const handleDelete = async () => {
    await fetch(`${BASE}/${deleteTarget.id}`, { method: "DELETE" });
    setWorkshops((p) => p.filter((w) => w.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const updateWorkshop = (updated) =>
    setWorkshops((p) => p.map((w) => w.id === updated.id ? updated : w));

  const card = { background: colors.card, borderRadius: 14, border: `1px solid ${colors.border}`, marginBottom: 16, overflow: "hidden" };
  const inputStyle = { width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${colors.border}`, fontSize: 14, outline: "none", boxSizing: "border-box", background: "#fff" };
  const labelStyle = { fontSize: 13, fontWeight: 600, color: colors.textPrimary, marginBottom: 5, display: "block" };
  const btn = (bg, color = "#fff") => ({ padding: "7px 14px", borderRadius: 8, border: "none", background: bg, color, fontWeight: 600, fontSize: 12, cursor: "pointer" });

  return (
    <div style={{ background: colors.bg, minHeight: "100vh", fontFamily: "Segoe UI, sans-serif" }}>
      <FacultyHeader />

      <div style={{ background: colors.bg, borderBottom: `1px solid ${colors.border}`, padding: "14px 32px", display: "flex", alignItems: "center", gap: 10 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
        <span style={{ fontSize: 15, fontWeight: 700, color: colors.textPrimary }}>Workshop Management</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: colors.textSecondary }}>Create workshops, invite alumni experts and manage the full pipeline</span>
      </div>

      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "28px 24px" }}>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 0, marginBottom: 24, borderBottom: `2px solid ${colors.border}` }}>
          {[{ key: "my", label: "My Workshops" }, { key: "proposals", label: `Alumni Proposals${proposals.filter(p => p.alumniStatus === "Proposed").length > 0 ? ` (${proposals.filter(p => p.alumniStatus === "Proposed").length})` : ""}` }].map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              style={{ padding: "10px 22px", border: "none", background: "none", fontWeight: 700, fontSize: 14, cursor: "pointer",
                color: tab === t.key ? "#1D546D" : colors.textSecondary,
                borderBottom: tab === t.key ? "2px solid #1D546D" : "2px solid transparent",
                marginBottom: -2 }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Page Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: colors.textPrimary }}>Workshop Management</h1>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: colors.textSecondary }}>Create workshops, invite alumni, manage the full pipeline</p>
          </div>
          <button onClick={() => setShowCreate(true)} style={{ ...btn("#1D546D"), display: "flex", alignItems: "center", gap: 6, padding: "10px 18px", fontSize: 14 }}>
            <FiPlus size={16} /> Create Workshop
          </button>
        </div>

        {/* Proposals Tab */}
        {tab === "proposals" && (
          proposalsLoading ? (
            <p style={{ textAlign: "center", color: colors.textSecondary, padding: 40 }}>Loading...</p>
          ) : proposals.length === 0 ? (
            <div style={{ ...card, padding: 40, textAlign: "center" }}>
              <p style={{ fontSize: 15, fontWeight: 600, color: colors.textPrimary, margin: 0 }}>No alumni proposals yet</p>
              <p style={{ fontSize: 13, color: colors.textSecondary, margin: "6px 0 0" }}>Alumni can propose workshops from their dashboard</p>
            </div>
          ) : proposals.map((w) => (
            <div key={w.id} style={card}>
              <div style={{ padding: "16px 20px" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 4 }}>
                      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: colors.textPrimary }}>{w.title}</h3>
                      <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 20, fontWeight: 600,
                        background: w.alumniStatus === "Proposed" ? "#FEF3C7" : w.alumniStatus === "Accepted" ? "#DCFCE7" : "#FEE2E2",
                        color: w.alumniStatus === "Proposed" ? "#92400E" : w.alumniStatus === "Accepted" ? "#16A34A" : "#DC2626" }}>
                        {w.alumniStatus === "Proposed" ? "⏳ Pending Review" : w.alumniStatus === "Accepted" ? "✅ Approved" : "❌ Rejected"}
                      </span>
                    </div>
                    <p style={{ margin: "0 0 2px", fontSize: 12, color: colors.textSecondary }}>
                      🎓 {w.topic} &nbsp;|&nbsp; 📅 {w.date}{w.time ? ` • ${w.time}` : ""} &nbsp;|&nbsp; 📍 {w.location} &nbsp;|&nbsp; 🖥 {w.mode}
                    </p>
                    <p style={{ margin: "2px 0 0", fontSize: 12, color: "#1D546D", fontWeight: 500 }}>👤 Proposed by: {w.alumniName}</p>
                    {w.description && <p style={{ margin: "6px 0 0", fontSize: 13, color: colors.textSecondary }}>{w.description}</p>}
                  </div>
                  {w.alumniStatus === "Proposed" && (
                    <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                      <button onClick={() => handleApproveProposal(w)} style={btn("#16A34A")}>✅ Approve</button>
                      <button onClick={() => handleRejectProposal(w)} style={btn("#EF4444")}>❌ Reject</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}

        {/* My Workshops Tab */}
        {tab === "my" && <>{loading ? (
          <p style={{ textAlign: "center", color: colors.textSecondary, padding: 40 }}>Loading...</p>
        ) : workshops.length === 0 ? (
          <div style={{ ...card, padding: 50, textAlign: "center" }}>
            <p style={{ fontSize: 15, fontWeight: 600, color: colors.textPrimary, margin: "0 0 6px" }}>No workshops yet</p>
            <p style={{ fontSize: 13, color: colors.textSecondary, margin: "0 0 16px" }}>Create your first workshop and invite an alumni expert</p>
            <button onClick={() => setShowCreate(true)} style={btn("#1D546D")}>Create Workshop</button>
          </div>
        ) : workshops.map((w) => (
          <div key={w.id} style={card}>
            {/* Workshop Row */}
            <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 16 }}>
              {w.posterBase64 && <img src={w.posterBase64} alt="" style={{ width: 56, height: 56, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />}
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: colors.textPrimary }}>{w.title}</h3>
                  <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 20, fontWeight: 600, ...STATUS_COLOR[w.workshopStatus] }}>{w.workshopStatus}</span>
                  {w.alumniName && (
                    <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 20, fontWeight: 600, ...ALUMNI_COLOR[w.alumniStatus || "Pending"] }}>
                      Alumni: {w.alumniStatus}
                    </span>
                  )}
                </div>
                <p style={{ margin: "4px 0 0", fontSize: 12, color: colors.textSecondary }}>
                  📅 {w.date}{w.time ? ` • ${w.time}` : ""} &nbsp;|&nbsp; 📍 {w.location} &nbsp;|&nbsp; 🎓 {w.topic}
                </p>
                {w.alumniName && <p style={{ margin: "2px 0 0", fontSize: 12, color: "#1D546D", fontWeight: 500 }}>👤 Alumni: {w.alumniName}</p>}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button onClick={() => toggleExpand(w.id)} style={{ ...btn(colors.bg, colors.textPrimary), border: `1px solid ${colors.border}`, display: "flex", alignItems: "center", gap: 4 }}>
                  {expanded === w.id ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />} Manage
                </button>
                <button onClick={() => setDeleteTarget(w)} style={{ ...btn("#FEE2E2", "#DC2626") }}><FiTrash2 size={14} /></button>
              </div>
            </div>

            {/* Expanded Panel */}
            {expanded === w.id && (
              <div style={{ borderTop: `1px solid ${colors.border}`, padding: "16px 20px", background: colors.bg }}>

                {/* Pipeline Actions */}
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>

                  {/* Update meet link anytime after alumni accepts */}
                  {w.alumniStatus === "Accepted" && (
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <input placeholder="Add / Update meet link" value={meetLinkInput[w.id] !== undefined ? meetLinkInput[w.id] : (w.meetLink || "")}
                        onChange={(e) => setMeetLinkInput((p) => ({ ...p, [w.id]: e.target.value }))}
                        style={{ ...inputStyle, width: 220, padding: "6px 10px" }} />
                      <button onClick={async () => {
                        const ml = meetLinkInput[w.id] ?? w.meetLink ?? "";
                        if (!ml.trim()) return;
                        const res = await fetch(`${BASE}/${w.id}/meet-link`, {
                          method: "PATCH", headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ meetLink: ml }),
                        });
                        if (res.ok) { const updated = await res.json(); updateWorkshop(updated); }
                      }} style={btn("#1D546D")}>Save Link</button>
                      {w.meetLink && <span style={{ fontSize: 11, color: "#16A34A", fontWeight: 600 }}>✓ Set</span>}
                    </div>
                  )}

                  {/* Step 3: Publish */}
                  {w.workshopStatus === "Draft" && (w.alumniStatus === "Accepted" || !w.alumniId) && (
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <input placeholder="Meet link (optional)" value={meetLinkInput[w.id] || ""}
                        onChange={(e) => setMeetLinkInput((p) => ({ ...p, [w.id]: e.target.value }))}
                        style={{ ...inputStyle, width: 200, padding: "6px 10px" }} />
                      <button onClick={() => handlePublish(w)} style={btn("#16A34A")}>📢 Publish</button>
                    </div>
                  )}

                  {/* Step 6: Mark Ongoing */}
                  {w.workshopStatus === "Published" && (
                    <button onClick={() => handleStatusChange(w.id, "Ongoing")} style={btn("#CA8A04")}>▶ Mark Ongoing</button>
                  )}

                  {/* Step 6→8: Mark Completed + Enable Feedback */}
                  {w.workshopStatus === "Ongoing" && (
                    <>
                      <button onClick={() => handleStatusChange(w.id, "Completed")} style={btn("#1D546D")}>✅ Mark Completed</button>
                      {!w.feedbackEnabled && (
                        <button onClick={() => handleEnableFeedback(w.id)} style={btn("#1D546D")}>💬 Enable Feedback</button>
                      )}
                    </>
                  )}

                  {/* Step 9: Issue Certificates */}
                  {w.workshopStatus === "Completed" && !w.certificatesIssued && (
                    <button onClick={() => handleIssueCerts(w.id)} style={btn("#1D546D")}>🎓 Issue Certificates</button>
                  )}
                  {w.certificatesIssued && (
                    <span style={{ fontSize: 12, color: "#16A34A", fontWeight: 600 }}>Certificates Issued</span>
                  )}
                  {w.feedbackEnabled && (
                    <span style={{ fontSize: 12, color: "#0EA5E9", fontWeight: 600 }}>Feedback Enabled</span>
                  )}
                  {w.resources && (
                    <span style={{ fontSize: 12, color: "#7C3AED", fontWeight: 600 }}>📚 Resources Posted</span>
                  )}
                </div>

                {/* Registrations Table */}
                <p style={{ fontWeight: 700, fontSize: 13, color: colors.textPrimary, margin: "0 0 10px" }}>
                  <FiUsers size={13} style={{ marginRight: 6 }} />
                  Registered Students ({(registrations[w.id] || []).length})
                </p>
                {(registrations[w.id] || []).length === 0 ? (
                  <p style={{ fontSize: 13, color: colors.textSecondary }}>No registrations yet.</p>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                      <thead>
                        <tr style={{ background: "#F1F5F9" }}>
                          {["Name", "Dept", "Task", "Feedback", "Certificate"].map((h) => (
                            <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontWeight: 600, color: "#1D546D", whiteSpace: "nowrap" }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {registrations[w.id].map((r) => (
                          <tr key={r.id} style={{ borderTop: `1px solid ${colors.border}` }}>
                            <td style={{ padding: "8px 12px", fontWeight: 600, color: colors.textPrimary }}>{r.studentName}</td>
                            <td style={{ padding: "8px 12px", color: colors.textSecondary }}>{r.studentDepartment || "—"}</td>
                            <td style={{ padding: "8px 12px" }}>
                              <span style={{ fontSize: 11, color: r.taskSubmitted ? "#16A34A" : "#94A3B8" }}>{r.taskSubmitted ? "✅ Submitted" : "Pending"}</span>
                            </td>
                            <td style={{ padding: "8px 12px" }}>
                              {r.feedbackSubmitted ? (
                                <button onClick={() => setFeedbackPopup(r)}
                                  style={{ ...btn("#EEF4F7", "#1D546D"), padding: "4px 10px", border: "1px solid #C7DDE6" }}>
                                  ⭐ {r.feedbackRating}/5
                                </button>
                              ) : <span style={{ fontSize: 11, color: "#94A3B8" }}>—</span>}
                            </td>
                            <td style={{ padding: "8px 12px" }}>
                              <span style={{ fontSize: 11, color: r.certificateIssued ? "#16A34A" : "#94A3B8" }}>{r.certificateIssued ? "Issued" : "—"}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Alumni Preparation Note */}
                {w.alumniPreparationNote && (
                  <div style={{ marginTop: 14 }}>
                    <button onClick={() => {
                      const a = Object.assign(document.createElement("a"), {
                        href: URL.createObjectURL(new Blob([`WORKSHOP NOTES\n\nWorkshop: ${w.title}\nTopic: ${w.topic}\nDate: ${w.date}\nConducted by: ${w.alumniName || w.facultyName}\n\n---\n\n${w.alumniPreparationNote}`], { type: "text/plain" })),
                        download: `Notes_${(w.title || "workshop").replace(/\s+/g, "_")}.txt`,
                      }); a.click();
                    }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "#EEF4F7", border: "1px solid #C7DDE6", borderRadius: 10, cursor: "pointer", width: "100%", textAlign: "left" }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: "#1D546D", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#1D546D" }}>Workshop Notes</p>
                        <p style={{ margin: 0, fontSize: 11, color: "#5F9598" }}>Preparation notes from alumni</p>
                      </div>
                    </button>
                  </div>
                )}

                {/* Resources */}
                {w.resources && (
                  <div style={{ marginTop: 10 }}>
                    <button onClick={() => {
                      const a = Object.assign(document.createElement("a"), {
                        href: URL.createObjectURL(new Blob([`POST-WORKSHOP RESOURCES\n\nWorkshop: ${w.title}\nTopic: ${w.topic}\nDate: ${w.date}\nConducted by: ${w.alumniName || w.facultyName}\n\n---\n\n${w.resources}`], { type: "text/plain" })),
                        download: `Resources_${(w.title || "workshop").replace(/\s+/g, "_")}.txt`,
                      }); a.click();
                    }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "#EEF4F7", border: "1px solid #C7DDE6", borderRadius: 10, cursor: "pointer", width: "100%", textAlign: "left" }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: "#1D546D", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#1D546D" }}>Post-Workshop Resources</p>
                        <p style={{ margin: 0, fontSize: 11, color: "#5F9598" }}>Materials & references</p>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}</> }
      </div>

      {/* FEEDBACK POPUP */}
      {feedbackPopup && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(4,24,34,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1001, padding: 20 }}
          onClick={() => setFeedbackPopup(null)}>
          <div style={{ background: "#fff", borderRadius: 20, width: "100%", maxWidth: 420, boxShadow: "0 24px 64px rgba(0,0,0,0.22)", overflow: "hidden" }}
            onClick={e => e.stopPropagation()}>
            <div style={{ background: "linear-gradient(135deg, #1D546D, #5F9598)", padding: "24px 28px", textAlign: "center" }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: "#fff" }}>Student Feedback</h3>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "rgba(255,255,255,0.8)" }}>{feedbackPopup.studentName}</p>
            </div>
            <div style={{ padding: "24px 28px" }}>
              <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 700, color: "#374151" }}>Rating</p>
              <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
                {[1,2,3,4,5].map(n => (
                  <span key={n} style={{ fontSize: 28, color: n <= feedbackPopup.feedbackRating ? "#F59E0B" : "#E2E8F0" }}>★</span>
                ))}
                <span style={{ fontSize: 14, fontWeight: 700, color: "#1D546D", alignSelf: "center", marginLeft: 6 }}>{feedbackPopup.feedbackRating}/5</span>
              </div>
              {feedbackPopup.feedbackText ? (
                <div style={{ background: "#EEF4F7", borderRadius: 12, padding: "14px 16px", border: "1px solid #C7DDE6" }}>
                  <p style={{ margin: 0, fontSize: 13, color: "#1D546D", lineHeight: 1.7 }}>{feedbackPopup.feedbackText}</p>
                </div>
              ) : (
                <p style={{ fontSize: 13, color: "#94A3B8", fontStyle: "italic" }}>No written comment provided.</p>
              )}
              <button onClick={() => setFeedbackPopup(null)}
                style={{ marginTop: 20, width: "100%", padding: "11px 0", borderRadius: 10, border: "none", background: "#1D546D", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE MODAL */}
      {showCreate && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 560, maxHeight: "92vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 24px", borderBottom: "1px solid #E2E8F0" }}>
              <h2 style={{ margin: 0, fontSize: 18, color: "#041822" }}>Create Workshop</h2>
              <button onClick={() => { setShowCreate(false); setForm(EMPTY_FORM); setFormError(""); setAlumniSearch(""); setAlumniSearchResults([]); }} style={{ background: "none", border: "none", cursor: "pointer" }}><FiX size={20} /></button>
            </div>
            <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>

              <div><label style={labelStyle}>Title *</label>
                <input style={inputStyle} placeholder="Workshop title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} /></div>

              <div><label style={labelStyle}>Topic *</label>
                <input style={inputStyle} placeholder="e.g. React, Machine Learning" value={form.topic} onChange={(e) => setForm((f) => ({ ...f, topic: e.target.value }))} /></div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div><label style={labelStyle}>Date *</label>
                  <input type="date" style={inputStyle} value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} /></div>
                <div><label style={labelStyle}>Time</label>
                  <input type="time" style={inputStyle} value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} /></div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div><label style={labelStyle}>Location *</label>
                  <input style={inputStyle} placeholder="Room / Online" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} /></div>
                <div><label style={labelStyle}>Mode</label>
                  <select style={inputStyle} value={form.mode} onChange={(e) => setForm((f) => ({ ...f, mode: e.target.value }))}>
                    {["Online", "Offline", "Hybrid"].map((m) => <option key={m}>{m}</option>)}
                  </select></div>
              </div>


              <div><label style={labelStyle}>Capacity</label>
                <input type="number" style={inputStyle} placeholder="Max students" value={form.capacity} onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))} /></div>

              <div><label style={labelStyle}>Description</label>
                <textarea style={{ ...inputStyle, minHeight: 70, resize: "vertical" }} placeholder="What will students learn?" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} /></div>

              <div><label style={labelStyle}>Search Alumni by Skill / Name</label>
                <input style={inputStyle} placeholder="e.g. React, Python, Machine Learning..."
                  value={alumniSearch}
                  onChange={(e) => searchAlumni(e.target.value)} />
                {alumniSearching && <p style={{ fontSize: 12, color: "#64748B", margin: "6px 0 0" }}>Searching...</p>}
                {alumniSearchResults.length > 0 && (
                  <div style={{ marginTop: 8, border: `1px solid ${colors.border}`, borderRadius: 10, overflow: "hidden", maxHeight: 220, overflowY: "auto" }}>
                    {alumniSearchResults.map((a) => (
                      <div key={a.id}
                        style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px",
                          borderBottom: `1px solid ${colors.border}`,
                          background: form.alumniId === String(a.id) ? "#F0FDF4" : "#fff" }}>
                        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#1D546D", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 15, flexShrink: 0 }}>
                          {a.name?.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ margin: 0, fontWeight: 600, fontSize: 13, color: "#041822" }}>{a.name}</p>
                          <p style={{ margin: 0, fontSize: 11, color: "#64748B" }}>
                            {a.department || ""}{a.batch ? ` • Batch ${a.batch}` : ""}
                          </p>
                          {a.skills && (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 4 }}>
                              {a.skills.split(",").map((s) => s.trim()).filter(Boolean).map((s) => (
                                <span key={s} style={{ fontSize: 10, padding: "2px 7px", borderRadius: 20, background: "#E0F2FE", color: "#0369A1", fontWeight: 600 }}>{s}</span>
                              ))}
                            </div>
                          )}
                        </div>
                        {form.alumniId === String(a.id) ? (
                          <button onClick={() => setForm((f) => ({ ...f, alumniId: "", alumniName: "" }))}
                            style={{ ...btn("#FEE2E2", "#DC2626"), padding: "5px 12px", fontSize: 11 }}>Remove</button>
                        ) : (
                          <button onClick={() => setForm((f) => ({ ...f, alumniId: String(a.id), alumniName: a.name }))}
                            style={{ ...btn("#1D546D"), padding: "5px 12px", fontSize: 11 }}>Invite</button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {form.alumniName && (
                  <p style={{ margin: "6px 0 0", fontSize: 12, color: "#16A34A", fontWeight: 600 }}>✅ Selected: {form.alumniName}</p>
                )}
              </div>

              <div><label style={labelStyle}>Poster (optional)</label>
                <label style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderRadius: 8, border: "2px dashed #CBD5E1", cursor: "pointer", fontSize: 13, color: "#64748B" }}>
                  <FiUpload size={16} />{form.posterPreview ? "Poster selected ✓" : "Upload image"}
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={handlePoster} />
                </label>
                {form.posterPreview && <img src={form.posterPreview} alt="" style={{ marginTop: 8, width: "100%", maxHeight: 140, objectFit: "cover", borderRadius: 8 }} />}
              </div>

              {formError && <p style={{ color: "red", fontSize: 13, margin: 0 }}>{formError}</p>}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, padding: "14px 24px", borderTop: "1px solid #E2E8F0" }}>
              <button onClick={() => { setShowCreate(false); setForm(EMPTY_FORM); setFormError(""); setAlumniSearch(""); setAlumniSearchResults([]); }}
                style={{ padding: "9px 18px", borderRadius: 8, border: "1px solid #E2E8F0", background: "#fff", fontWeight: 600, cursor: "pointer", color: "#475569" }}>Cancel</button>
              <button onClick={handleCreate} disabled={submitting}
                style={{ ...btn("#1D546D"), padding: "9px 22px", fontSize: 14, opacity: submitting ? 0.7 : 1 }}>
                {submitting ? "Creating..." : "Create & Invite"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteTarget && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", borderRadius: 12, width: 300, padding: "24px 20px", textAlign: "center" }}>
            <FiTrash2 size={28} color="#EF4444" style={{ marginBottom: 10 }} />
            <h3 style={{ margin: "0 0 6px", fontSize: 15 }}>Delete Workshop?</h3>
            <p style={{ fontSize: 12, color: "#64748B", margin: "0 0 18px" }}>"{deleteTarget.title}" will be permanently deleted.</p>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setDeleteTarget(null)} style={{ flex: 1, padding: 9, borderRadius: 8, border: "1px solid #E2E8F0", background: "#fff", fontWeight: 600, cursor: "pointer" }}>Cancel</button>
              <button onClick={handleDelete} style={{ flex: 1, padding: 9, borderRadius: 8, border: "none", background: "#EF4444", color: "#fff", fontWeight: 600, cursor: "pointer" }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyWorkshop;
