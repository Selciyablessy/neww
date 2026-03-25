import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import logo from "../assets/gradlink-dark.png";
import { FiX } from "react-icons/fi";

const BASE = "http://localhost:8080/api/workshops";

const STATUS_COLOR = {
  Draft: { bg: "#F1F5F9", color: "#64748B" },
  Published: { bg: "#DCFCE7", color: "#16A34A" },
  Ongoing: { bg: "#FEF9C3", color: "#CA8A04" },
  Completed: { bg: "#EDE9FE", color: "#7C3AED" },
};

const StudentWorkshops = () => {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [tab, setTab] = useState("browse");
  const [workshops, setWorkshops] = useState([]);
  const [allWorkshops, setAllWorkshops] = useState([]);
  const [myRegs, setMyRegs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [registeredIds, setRegisteredIds] = useState(new Set());

  const [taskModal, setTaskModal] = useState(null);
  const [taskText, setTaskText] = useState("");
  const [feedbackModal, setFeedbackModal] = useState(null);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navItems = [
    { label: "Dashboard", path: "/student-dashboard" },
    { label: "Profile", path: "/student-profile" },
    { label: "Alumni", path: "/alumni-list" },
    { label: "Mentorship", path: "/request-mentorship" },
    { label: "Workshops", path: "/student-workshops" },
    { label: "Internships", path: "/student-internships" },
    { label: "Notifications", path: "/student-notifications" },
    { label: "Inbox", path: "/student-inbox" },
  ];

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`${BASE}`).then((r) => r.ok ? r.json() : []),
      fetch(`${BASE}/student/${user.id}/registrations`).then((r) => r.ok ? r.json() : []),
    ]).then(([all, regs]) => {
      const allList = Array.isArray(all) ? all : [];
      setAllWorkshops(allList);
      setWorkshops(allList.filter((w) => w.workshopStatus !== "Draft"));
      const regList = Array.isArray(regs) ? regs : [];
      setMyRegs(regList);
      setRegisteredIds(new Set(regList.map((r) => r.workshopId)));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleRegister = async (w) => {
    const res = await fetch(`${BASE}/${w.id}/register`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: user.id, studentName: user.name,
        studentDepartment: user.department || "", studentEmail: user.email || "",
      }),
    });
    if (res.ok) {
      const saved = await res.json();
      setRegisteredIds((p) => new Set([...p, w.id]));
      setMyRegs((p) => [...p, saved]);
    }
  };

  const handleUnregister = async (w) => {
    await fetch(`${BASE}/${w.id}/register/${user.id}`, { method: "DELETE" });
    setRegisteredIds((p) => { const n = new Set(p); n.delete(w.id); return n; });
    setMyRegs((p) => p.filter((r) => r.workshopId !== w.id));
  };

  const handleSubmitTask = async () => {
    if (!taskModal || !taskText.trim()) return;
    setSubmitting(true);
    const res = await fetch(`${BASE}/${taskModal.workshopId}/task/${user.id}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskContent: taskText }),
    });
    if (res.ok) {
      const updated = await res.json();
      setMyRegs((p) => p.map((r) => r.id === updated.id ? updated : r));
    }
    setTaskModal(null); setTaskText(""); setSubmitting(false);
  };

  const handleSubmitFeedback = async () => {
    if (!feedbackModal) return;
    setSubmitting(true);
    const res = await fetch(`${BASE}/${feedbackModal.workshopId}/feedback/${user.id}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating: feedbackRating, text: feedbackText }),
    });
    if (res.ok) {
      const updated = await res.json();
      setMyRegs((p) => p.map((r) => r.id === updated.id ? updated : r));
    }
    setFeedbackModal(null); setFeedbackText(""); setFeedbackRating(5); setSubmitting(false);
  };

  const downloadCertificate = (w, reg) => {
    const content = [
      "CERTIFICATE OF PARTICIPATION",
      "",
      "This is to certify that",
      "",
      user.name,
      "",
      "has successfully participated in the workshop",
      "",
      `"${w.title}"`,
      `Topic: ${w.topic}`,
      `Date: ${w.date}`,
      `Conducted by: ${w.alumniName || w.facultyName}`,
      "",
      "Congratulations!",
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Certificate_${(w.title || "workshop").replace(/\s+/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getWorkshopForReg = (reg) => allWorkshops.find((w) => w.id === reg.workshopId) || {};

  const card = { background: colors.card, borderRadius: 14, border: `1px solid ${colors.border}`, marginBottom: 16, padding: 20 };
  const btn = (bg, color = "#fff") => ({ padding: "7px 16px", borderRadius: 8, border: "none", background: bg, color, fontWeight: 600, fontSize: 13, cursor: "pointer" });
  const inputStyle = { width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${colors.border}`, fontSize: 14, outline: "none", boxSizing: "border-box", background: "#fff" };

  return (
    <div style={{ background: colors.bg, minHeight: "100vh", fontFamily: "Segoe UI, sans-serif" }}>

      {/* HEADER */}
      <header style={{ background: "#041822", position: "sticky", top: 0, zIndex: 1000 }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 32px" }}>
          <img src={logo} alt="GradLink" style={{ height: 42, cursor: "pointer" }} onClick={() => navigate("/student-dashboard")} />
          <div style={{ display: "flex", gap: 22, fontSize: 13, fontWeight: 500 }}>
            {navItems.map((item) => {
              const isActive = window.location.pathname === item.path;
              return (
                <span key={item.path} onClick={() => navigate(item.path)}
                  style={{ cursor: "pointer", color: isActive ? "#5F9598" : "#E2E8F0", borderBottom: isActive ? "2px solid #5F9598" : "2px solid transparent", paddingBottom: 4 }}>
                  {item.label}
                </span>
              );
            })}
          </div>
        </div>
      </header>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "28px 24px" }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 700, color: colors.textPrimary }}>Workshops</h1>
        <p style={{ margin: "0 0 20px", fontSize: 13, color: colors.textSecondary }}>Register for workshops, submit tasks, give feedback, and download certificates</p>

        {/* Tabs */}
        <div style={{ display: "flex", marginBottom: 24, borderBottom: `2px solid ${colors.border}` }}>
          {[{ key: "browse", label: "Browse Workshops" }, { key: "mine", label: `My Registrations (${myRegs.length})` }].map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              style={{ padding: "10px 22px", border: "none", background: "none", fontWeight: 600, fontSize: 14, cursor: "pointer",
                color: tab === t.key ? "#1D546D" : colors.textSecondary,
                borderBottom: tab === t.key ? "2px solid #1D546D" : "2px solid transparent",
                marginBottom: -2 }}>
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <p style={{ textAlign: "center", color: colors.textSecondary, padding: 40 }}>Loading...</p>
        ) : tab === "browse" ? (
          workshops.length === 0 ? (
            <div style={{ ...card, textAlign: "center", padding: 50 }}>
              <p style={{ fontSize: 15, fontWeight: 600, color: colors.textPrimary, margin: "0 0 6px" }}>No workshops available</p>
              <p style={{ fontSize: 13, color: colors.textSecondary }}>Check back later for upcoming workshops.</p>
            </div>
          ) : workshops.map((w) => {
            const isReg = registeredIds.has(w.id);
            return (
              <div key={w.id} style={card}>
                <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                  {w.posterBase64 && <img src={w.posterBase64} alt="" style={{ width: 80, height: 80, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
                      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: colors.textPrimary }}>{w.title}</h3>
                      <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 20, fontWeight: 600, ...STATUS_COLOR[w.workshopStatus] }}>{w.workshopStatus}</span>
                      {isReg && <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 20, fontWeight: 600, background: "#DBEAFE", color: "#1D4ED8" }}>Registered</span>}
                    </div>
                    <p style={{ margin: "0 0 2px", fontSize: 12, color: colors.textSecondary }}>🎓 {w.topic} &nbsp;|&nbsp; 📅 {w.date}{w.time ? ` • ${w.time}` : ""} &nbsp;|&nbsp; 📍 {w.location}</p>
                    <p style={{ margin: "0 0 2px", fontSize: 12, color: colors.textSecondary }}>
                      🖥 {w.mode}{w.alumniName ? ` | 👤 ${w.alumniName}` : ""}{w.capacity ? ` | 👥 Capacity: ${w.capacity}` : ""}
                    </p>
                    {w.meetLink && <p style={{ margin: "2px 0", fontSize: 12 }}>🔗 <a href={w.meetLink} target="_blank" rel="noreferrer" style={{ color: "#1D546D" }}>{w.meetLink}</a></p>}
                    {w.description && <p style={{ margin: "6px 0 0", fontSize: 13, color: colors.textSecondary }}>{w.description}</p>}
                    {w.alumniPreparationNote && (
                      <div style={{ marginTop: 8, padding: "8px 12px", background: "#F0FDF4", borderRadius: 8, border: "1px solid #BBF7D0" }}>
                        <p style={{ margin: 0, fontSize: 12, color: "#16A34A", fontWeight: 600 }}>📝 Preparation Note from Alumni</p>
                        <p style={{ margin: "2px 0 0", fontSize: 13, color: "#166534" }}>{w.alumniPreparationNote}</p>
                      </div>
                    )}
                    {w.resources && (
                      <div style={{ marginTop: 8, padding: "8px 12px", background: "#FFFBEB", borderRadius: 8, border: "1px solid #FDE68A" }}>
                        <p style={{ margin: 0, fontSize: 12, color: "#92400E", fontWeight: 600 }}>📚 Post-Workshop Resources</p>
                        <p style={{ margin: "2px 0 0", fontSize: 13, color: "#78350F", whiteSpace: "pre-wrap" }}>{w.resources}</p>
                      </div>
                    )}
                  </div>
                  <div>
                    {!isReg ? (
                      <button onClick={() => handleRegister(w)} style={btn("#1D546D")}>Register</button>
                    ) : (
                      <button onClick={() => handleUnregister(w)} style={{ ...btn("#FEE2E2", "#DC2626") }}>Unregister</button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          myRegs.length === 0 ? (
            <div style={{ ...card, textAlign: "center", padding: 50 }}>
              <p style={{ fontSize: 15, fontWeight: 600, color: colors.textPrimary, margin: "0 0 6px" }}>No registrations yet</p>
              <p style={{ fontSize: 13, color: colors.textSecondary }}>Browse and register for workshops above.</p>
            </div>
          ) : myRegs.map((reg) => {
            const w = getWorkshopForReg(reg);
            return (
              <div key={reg.id} style={card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
                      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: colors.textPrimary }}>{w.title || `Workshop #${reg.workshopId}`}</h3>
                      {w.workshopStatus && <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 20, fontWeight: 600, ...STATUS_COLOR[w.workshopStatus] }}>{w.workshopStatus}</span>}
                      {reg.shortlisted && <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 20, fontWeight: 600, background: "#DCFCE7", color: "#16A34A" }}>⭐ Shortlisted</span>}
                    </div>
                    {w.date && <p style={{ margin: "0 0 6px", fontSize: 12, color: colors.textSecondary }}>📅 {w.date} &nbsp;|&nbsp; 🎓 {w.topic} &nbsp;|&nbsp; 📍 {w.location}</p>}
                    {w.alumniName && <p style={{ margin: "0 0 6px", fontSize: 12, color: "#1D546D", fontWeight: 500 }}>👤 {w.alumniName}</p>}

                    {/* Preparation Note */}
                    {w.alumniPreparationNote && (
                      <div style={{ marginBottom: 8, padding: "8px 12px", background: "#F0FDF4", borderRadius: 8, border: "1px solid #BBF7D0" }}>
                        <p style={{ margin: 0, fontSize: 12, color: "#16A34A", fontWeight: 600 }}>📝 Preparation Note from Alumni</p>
                        <p style={{ margin: "2px 0 0", fontSize: 13, color: "#166534" }}>{w.alumniPreparationNote}</p>
                      </div>
                    )}

                    {/* Step 7: Task */}
                    {reg.taskSubmitted ? (
                      <div style={{ marginTop: 8, padding: "8px 12px", background: "#F0FDF4", borderRadius: 8, border: "1px solid #BBF7D0" }}>
                        <p style={{ margin: 0, fontSize: 12, color: "#16A34A", fontWeight: 600 }}>✅ Task Submitted</p>
                        <p style={{ margin: "2px 0 0", fontSize: 13, color: "#166534" }}>{reg.taskContent}</p>
                      </div>
                    ) : (w.workshopStatus === "Ongoing" || w.workshopStatus === "Completed") ? (
                      <button onClick={() => { setTaskModal(reg); setTaskText(""); }} style={{ ...btn("#0EA5E9"), marginTop: 8 }}>📝 Submit Task</button>
                    ) : null}

                    {/* Step 8: Feedback */}
                    {reg.feedbackSubmitted ? (
                      <div style={{ marginTop: 8, padding: "8px 12px", background: "#F5F3FF", borderRadius: 8, border: "1px solid #DDD6FE" }}>
                        <p style={{ margin: 0, fontSize: 12, color: "#7C3AED", fontWeight: 600 }}>💬 Feedback: ⭐ {reg.feedbackRating}/5</p>
                        {reg.feedbackText && <p style={{ margin: "2px 0 0", fontSize: 13, color: "#4C1D95" }}>{reg.feedbackText}</p>}
                      </div>
                    ) : w.feedbackEnabled ? (
                      <button onClick={() => { setFeedbackModal(reg); setFeedbackRating(5); setFeedbackText(""); }} style={{ ...btn("#7C3AED"), marginTop: 8 }}>💬 Give Feedback</button>
                    ) : null}

                    {/* Step 10: Resources */}
                    {w.resources && (
                      <div style={{ marginTop: 8, padding: "8px 12px", background: "#FFFBEB", borderRadius: 8, border: "1px solid #FDE68A" }}>
                        <p style={{ margin: 0, fontSize: 12, color: "#92400E", fontWeight: 600 }}>📚 Post-Workshop Resources</p>
                        <p style={{ margin: "2px 0 0", fontSize: 13, color: "#78350F", whiteSpace: "pre-wrap" }}>{w.resources}</p>
                      </div>
                    )}
                  </div>

                  {/* Step 9: Certificate */}
                  {reg.certificateIssued && (
                    <button onClick={() => downloadCertificate(w, reg)} style={btn("#1D546D")}>🎓 Download Certificate</button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* TASK MODAL */}
      {taskModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 480, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 24px", borderBottom: "1px solid #E2E8F0" }}>
              <h2 style={{ margin: 0, fontSize: 17, color: "#041822" }}>Submit Hands-on Task</h2>
              <button onClick={() => setTaskModal(null)} style={{ background: "none", border: "none", cursor: "pointer" }}><FiX size={20} /></button>
            </div>
            <div style={{ padding: 24 }}>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: "#64748B" }}>Describe your task work, paste code, or share a link.</p>
              <textarea value={taskText} onChange={(e) => setTaskText(e.target.value)}
                placeholder="Your task submission..."
                style={{ ...inputStyle, minHeight: 120, resize: "vertical" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, padding: "14px 24px", borderTop: "1px solid #E2E8F0" }}>
              <button onClick={() => setTaskModal(null)} style={{ padding: "9px 18px", borderRadius: 8, border: "1px solid #E2E8F0", background: "#fff", fontWeight: 600, cursor: "pointer", color: "#475569" }}>Cancel</button>
              <button onClick={handleSubmitTask} disabled={submitting || !taskText.trim()}
                style={{ padding: "9px 22px", borderRadius: 8, border: "none", background: "#0EA5E9", color: "#fff", fontWeight: 600, cursor: "pointer", opacity: (submitting || !taskText.trim()) ? 0.6 : 1 }}>
                {submitting ? "Submitting..." : "Submit Task"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FEEDBACK MODAL */}
      {feedbackModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 16, width: "100%", maxWidth: 460, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 24px", borderBottom: "1px solid #E2E8F0" }}>
              <h2 style={{ margin: 0, fontSize: 17, color: "#041822" }}>Workshop Feedback</h2>
              <button onClick={() => setFeedbackModal(null)} style={{ background: "none", border: "none", cursor: "pointer" }}><FiX size={20} /></button>
            </div>
            <div style={{ padding: 24 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#041822", display: "block", marginBottom: 10 }}>Rating</label>
              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} onClick={() => setFeedbackRating(n)}
                    style={{ width: 40, height: 40, borderRadius: 8, border: `2px solid ${feedbackRating >= n ? "#7C3AED" : "#E2E8F0"}`, background: feedbackRating >= n ? "#7C3AED" : "#fff", color: feedbackRating >= n ? "#fff" : "#64748B", fontWeight: 700, fontSize: 16, cursor: "pointer" }}>
                    {n}
                  </button>
                ))}
              </div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#041822", display: "block", marginBottom: 6 }}>Comments <span style={{ color: "#94A3B8", fontWeight: 400 }}>(optional)</span></label>
              <textarea value={feedbackText} onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Share your experience..."
                style={{ ...inputStyle, minHeight: 90, resize: "vertical" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, padding: "14px 24px", borderTop: "1px solid #E2E8F0" }}>
              <button onClick={() => setFeedbackModal(null)} style={{ padding: "9px 18px", borderRadius: 8, border: "1px solid #E2E8F0", background: "#fff", fontWeight: 600, cursor: "pointer", color: "#475569" }}>Cancel</button>
              <button onClick={handleSubmitFeedback} disabled={submitting}
                style={{ padding: "9px 22px", borderRadius: 8, border: "none", background: "#7C3AED", color: "#fff", fontWeight: 600, cursor: "pointer", opacity: submitting ? 0.7 : 1 }}>
                {submitting ? "Submitting..." : "Submit Feedback"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentWorkshops;
