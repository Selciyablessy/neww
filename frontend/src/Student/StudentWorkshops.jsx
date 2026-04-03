import React, { useState, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";
import { FiX, FiCalendar, FiMapPin, FiMonitor, FiUser, FiUsers, FiLink, FiBookOpen, FiAward } from "react-icons/fi";
import StudentHeader from "./StudentHeader";

const BASE = "http://localhost:8080/api/workshops";

const STATUS = {
  Draft:     { bg: "#F1F5F9", color: "#64748B" },
  Published: { bg: "#DCFCE7", color: "#16A34A" },
  Ongoing:   { bg: "#FEF9C3", color: "#CA8A04" },
  Completed: { bg: "#EDE9FE", color: "#7C3AED" },
};

const Chip = ({ icon, text, color = "#475569" }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color, background: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: 20, padding: "3px 10px" }}>
    {icon} {text}
  </span>
);

const InfoBox = ({ bg, border, titleColor, title, bodyColor, body }) => (
  <div style={{ padding: "10px 14px", background: bg, borderRadius: 10, border: `1px solid ${border}`, marginTop: 10 }}>
    <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: titleColor }}>{title}</p>
    <p style={{ margin: "4px 0 0", fontSize: 13, color: bodyColor, whiteSpace: "pre-wrap" }}>{body}</p>
  </div>
);

const Modal = ({ title, onClose, children, footer }) => (
  <div style={{ position: "fixed", inset: 0, background: "rgba(4,24,34,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
    <div style={{ background: "#fff", borderRadius: 18, width: "100%", maxWidth: 500, boxShadow: "0 24px 64px rgba(0,0,0,0.22)", overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 26px", background: "#041822" }}>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#E2E8F0" }}>{title}</h2>
        <button onClick={onClose} style={{ background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 8, padding: 6, cursor: "pointer", color: "#E2E8F0", display: "flex" }}><FiX size={18} /></button>
      </div>
      <div style={{ padding: "24px 26px" }}>{children}</div>
      {footer && <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, padding: "16px 26px", borderTop: "1px solid #F1F5F9" }}>{footer}</div>}
    </div>
  </div>
);

const StudentWorkshops = () => {
  const { colors } = useTheme();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [tab, setTab] = useState("browse");
  const [workshops, setWorkshops] = useState([]);
  const [allWorkshops, setAllWorkshops] = useState([]);
  const [myRegs, setMyRegs] = useState([]);
  const [regCounts, setRegCounts] = useState({});
  const [loading, setLoading] = useState(false);
  const [registeredIds, setRegisteredIds] = useState(new Set());

  const [taskModal, setTaskModal] = useState(null);
  const [taskText, setTaskText] = useState("");
  const [feedbackModal, setFeedbackModal] = useState(null);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedbackViewModal, setFeedbackViewModal] = useState(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(BASE).then((r) => r.ok ? r.json() : []),
      fetch(`${BASE}/student/${user.id}/registrations`).then((r) => r.ok ? r.json() : []),
    ]).then(([all, regs]) => {
      const allList = Array.isArray(all) ? all : [];
      setAllWorkshops(allList); // set immediately so My Registrations can render
      setWorkshops(allList.filter((w) => w.alumniStatus === "Accepted" || w.workshopStatus === "Published" || w.workshopStatus === "Ongoing" || w.workshopStatus === "Completed"));
      const regList = Array.isArray(regs) ? regs : [];
      setMyRegs(regList);
      setRegisteredIds(new Set(regList.map((r) => r.workshopId)));
      // fetch fresh individual workshop data for registered workshops to get latest meetLink
      const regIds = [...new Set(regList.map(r => r.workshopId))];
      Promise.all(regIds.map(id => fetch(`${BASE}/${id}`).then(r => r.ok ? r.json() : null)))
        .then(ws => {
          const fresh = ws.filter(Boolean);
          const merged = allList.map(w => fresh.find(f => f.id === w.id) || w);
          fresh.forEach(f => { if (!merged.find(m => m.id === f.id)) merged.push(f); });
          setAllWorkshops(merged);
        }).catch(() => {});
      // fetch registration counts
      Promise.all(allList.map(w =>
        fetch(`${BASE}/${w.id}/registrations`).then(r => r.ok ? r.json() : []).then(d => ({ id: w.id, count: Array.isArray(d) ? d.length : 0 }))
      )).then(counts => {
        const map = {};
        counts.forEach(c => { map[c.id] = c.count; });
        setRegCounts(map);
      }).catch(() => {});
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const [capacityPopup, setCapacityPopup] = useState(false);

  const handleRegister = async (w) => {
    if (w.capacity && (regCounts[w.id] || 0) >= w.capacity) {
      setCapacityPopup(true);
      return;
    }
    const res = await fetch(`${BASE}/${w.id}/register`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId: user.id, studentName: user.name, studentDepartment: user.department || "", studentEmail: user.email || "" }),
    });
    if (res.ok) {
      const saved = await res.json();
      setRegisteredIds((p) => new Set([...p, w.id]));
      setMyRegs((p) => [...p, saved]);
      setRegCounts((p) => ({ ...p, [w.id]: (p[w.id] || 0) + 1 }));
    }
  };

  const handleUnregister = async (w) => {
    await fetch(`${BASE}/${w.id}/register/${user.id}`, { method: "DELETE" });
    setRegisteredIds((p) => { const n = new Set(p); n.delete(w.id); return n; });
    setMyRegs((p) => p.filter((r) => r.workshopId !== w.id));
    setRegCounts((p) => ({ ...p, [w.id]: Math.max(0, (p[w.id] || 1) - 1) }));
  };

  const handleSubmitTask = async () => {
    if (!taskModal || !taskText.trim()) return;
    setSubmitting(true);
    const res = await fetch(`${BASE}/${taskModal.workshopId}/task/${user.id}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskContent: taskText }),
    });
    if (res.ok) { const u = await res.json(); setMyRegs((p) => p.map((r) => r.id === u.id ? u : r)); }
    setTaskModal(null); setTaskText(""); setSubmitting(false);
  };

  const handleSubmitFeedback = async () => {
    if (!feedbackModal) return;
    setSubmitting(true);
    const res = await fetch(`${BASE}/${feedbackModal.workshopId}/feedback/${user.id}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating: feedbackRating, text: feedbackText }),
    });
    if (res.ok) { const u = await res.json(); setMyRegs((p) => p.map((r) => r.id === u.id ? u : r)); setFeedbackViewModal(u); }
    setFeedbackModal(null); setFeedbackText(""); setFeedbackRating(5); setSubmitting(false);
  };

  const downloadFile = (filename, content) => {
    const a = Object.assign(document.createElement("a"), {
      href: URL.createObjectURL(new Blob([content], { type: "text/plain" })),
      download: filename,
    });
    a.click();
  };

  const downloadNotes = (w) => downloadFile(
    `Notes_${(w.title || "workshop").replace(/\s+/g, "_")}.txt`,
    `WORKSHOP NOTES\n\nWorkshop: ${w.title}\nTopic: ${w.topic}\nDate: ${w.date}\nConducted by: ${w.alumniName || w.facultyName}\n\n---\n\n${w.alumniPreparationNote}`
  );

  const downloadResources = (w) => downloadFile(
    `Resources_${(w.title || "workshop").replace(/\s+/g, "_")}.txt`,
    `POST-WORKSHOP RESOURCES\n\nWorkshop: ${w.title}\nTopic: ${w.topic}\nDate: ${w.date}\nConducted by: ${w.alumniName || w.facultyName}\n\n---\n\n${w.resources}`
  );

  const downloadCertificate = (w) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 850;
    const ctx = canvas.getContext("2d");

    // Background
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, 1200, 850);

    // Outer border
    ctx.strokeStyle = "#1D546D";
    ctx.lineWidth = 12;
    ctx.strokeRect(24, 24, 1152, 802);

    // Inner border
    ctx.strokeStyle = "#5F9598";
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 40, 1120, 770);

    // Top gradient bar
    const topGrad = ctx.createLinearGradient(0, 0, 1200, 0);
    topGrad.addColorStop(0, "#041822");
    topGrad.addColorStop(0.5, "#1D546D");
    topGrad.addColorStop(1, "#5F9598");
    ctx.fillStyle = topGrad;
    ctx.fillRect(40, 40, 1120, 10);

    // Bottom gradient bar
    ctx.fillStyle = topGrad;
    ctx.fillRect(40, 800, 1120, 10);

    // Corner decorations
    [[60, 60], [1140, 60], [60, 790], [1140, 790]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 14, 0, Math.PI * 2);
      ctx.fillStyle = "#1D546D";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = "#5F9598";
      ctx.fill();
    });

    // GradLink title
    ctx.textAlign = "center";
    ctx.fillStyle = "#1D546D";
    ctx.font = "bold 22px Georgia, serif";
    ctx.fillText("G R A D L I N K", 600, 110);

    // Divider line
    ctx.strokeStyle = "#C7DDE6";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(200, 125);
    ctx.lineTo(1000, 125);
    ctx.stroke();

    // Certificate of Participation
    ctx.fillStyle = "#041822";
    ctx.font = "bold 52px Georgia, serif";
    ctx.fillText("Certificate of Participation", 600, 210);

    // Subtitle
    ctx.fillStyle = "#64748B";
    ctx.font = "italic 22px Georgia, serif";
    ctx.fillText("This is to proudly certify that", 600, 270);

    // Student name
    const nameGrad = ctx.createLinearGradient(300, 0, 900, 0);
    nameGrad.addColorStop(0, "#1D546D");
    nameGrad.addColorStop(1, "#5F9598");
    ctx.fillStyle = nameGrad;
    ctx.font = "bold 58px Georgia, serif";
    ctx.fillText(user.name || "Student", 600, 360);

    // Underline for name
    const nameWidth = ctx.measureText(user.name || "Student").width;
    ctx.strokeStyle = "#5F9598";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(600 - nameWidth / 2, 375);
    ctx.lineTo(600 + nameWidth / 2, 375);
    ctx.stroke();

    // Participation text
    ctx.fillStyle = "#374151";
    ctx.font = "22px Georgia, serif";
    ctx.fillText("has successfully participated in the workshop", 600, 430);

    // Workshop title
    ctx.fillStyle = "#041822";
    ctx.font = "bold 34px Georgia, serif";
    ctx.fillText(`"${w.title}"`, 600, 490);

    // Divider
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(200, 520);
    ctx.lineTo(1000, 520);
    ctx.stroke();

    // Details row
    ctx.font = "16px 'Segoe UI', sans-serif";
    ctx.fillStyle = "#64748B";
    ctx.textAlign = "left";
    ctx.fillText("Topic:", 260, 560);
    ctx.fillText("Date:", 560, 560);
    ctx.fillText("Conducted by:", 760, 560);
    ctx.fillStyle = "#1D546D";
    ctx.font = "bold 16px 'Segoe UI', sans-serif";
    ctx.fillText(w.topic || "—", 320, 560);
    ctx.fillText(w.date || "—", 610, 560);
    ctx.fillText(w.alumniName || w.facultyName || "—", 880, 560);

    // Seal circle
    ctx.beginPath();
    ctx.arc(600, 670, 60, 0, Math.PI * 2);
    ctx.fillStyle = "#EEF4F7";
    ctx.fill();
    ctx.strokeStyle = "#1D546D";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(600, 670, 50, 0, Math.PI * 2);
    ctx.strokeStyle = "#5F9598";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#1D546D";
    ctx.font = "bold 28px Georgia, serif";
    ctx.fillText("✦", 600, 680);

    // Footer
    ctx.fillStyle = "#94A3B8";
    ctx.font = "13px 'Segoe UI', sans-serif";
    ctx.fillText("Issued by GradLink Alumni Portal  •  This certificate is digitally generated", 600, 760);

    // Download
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `Certificate_${(w.title || "workshop").replace(/\s+/g, "_")}.png`;
    a.click();
  };

  const isRegistrationClosed = (w) => {
    if (!w.date) return false;
    const dateStr = w.time ? `${w.date}T${w.time}` : `${w.date}T23:59:59`;
    return Date.now() > new Date(dateStr).getTime();
  };

  const getWorkshopForReg = (reg) => allWorkshops.find((w) => w.id === reg.workshopId) || {};

  const inputStyle = { width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 14, outline: "none", boxSizing: "border-box", background: "#F8FAFC", fontFamily: "inherit" };
  const primaryBtn = (bg, color = "#fff") => ({ padding: "9px 20px", borderRadius: 10, border: "none", background: bg, color, fontWeight: 700, fontSize: 13, cursor: "pointer", transition: "opacity .15s" });

  const [filterReg, setFilterReg] = useState("All");

  const filteredWorkshops = [...workshops].filter(w => {
    const closed = isRegistrationClosed(w) || w.workshopStatus === "Completed" || w.workshopStatus === "Ongoing";
    if (filterReg === "Open") return !closed;
    if (filterReg === "Closed") return closed;
    return true;
  }).sort((a, b) => new Date(b.createdAt || b.date || 0) - new Date(a.createdAt || a.date || 0));

  const tabs = [{ key: "browse", label: "Browse Workshops" }, { key: "mine", label: `My Registrations (${myRegs.filter(reg => getWorkshopForReg(reg).title).length})` }];

  return (
    <div style={{ background: "#F4F7FA", minHeight: "100vh", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <StudentHeader />

      {/* ── Compact Header ── */}
      <div style={{ background: "#fff", borderBottom: "1px solid #E5E7EB", padding: "14px 32px", display: "flex", alignItems: "center", gap: 10 }}>
        <FiBookOpen size={16} color="#1D546D" />
        <span style={{ fontSize: 15, fontWeight: 700, color: "#041822" }}>Workshops</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: "#64748B" }}>Register for workshops, submit tasks, share feedback, and download your certificates</span>
      </div>

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px 48px" }}>

        {/* ── Tabs ── */}
        <div style={{ display: "flex", gap: 4, background: "#fff", borderRadius: 14, padding: 6, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", margin: "28px 0 28px", width: "fit-content" }}>
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              padding: "9px 22px", borderRadius: 10, border: "none", fontWeight: 700, fontSize: 14, cursor: "pointer", transition: "all .2s",
              background: tab === t.key ? "#1D546D" : "transparent",
              color: tab === t.key ? "#fff" : "#64748B",
            }}>{t.label}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <div style={{ width: 40, height: 40, border: "4px solid #E2E8F0", borderTopColor: "#1D546D", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }} />
            <p style={{ color: "#94A3B8", fontSize: 14 }}>Loading workshops...</p>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : tab === "browse" ? (
          <>
            {/* ── Filters ── */}
            <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
              {["All", "Open", "Closed"].map(f => (
                <button key={f} onClick={() => setFilterReg(f)}
                  style={{ padding: "8px 20px", borderRadius: 20, border: `1px solid ${filterReg === f ? "#1D546D" : "#E2E8F0"}`, background: filterReg === f ? "#1D546D" : "#fff", color: filterReg === f ? "#fff" : "#64748B", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                  {f === "Open" ? "Registration Open" : f === "Closed" ? "Registration Closed" : "All"}
                </button>
              ))}
            </div>
            {filteredWorkshops.length === 0 ? (
              <EmptyState title="No workshops found" sub="Try adjusting your search or filters." />
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
                {filteredWorkshops.map((w) => {
                const isReg = registeredIds.has(w.id);
                return (
                  <div key={w.id} style={{ background: "#fff", borderRadius: 16, border: "1px solid #E5E7EB", overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", display: "flex", flexDirection: "column" }}>
                    {/* Card top accent */}
                    <div style={{ height: 4, background: "linear-gradient(90deg, #1D546D, #5F9598)" }} />
                    <div style={{ padding: "14px 16px", flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                      {/* Header row */}
                      <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                        {w.posterBase64
                          ? <img src={w.posterBase64} alt="" style={{ width: 52, height: 52, borderRadius: 10, objectFit: "cover", flexShrink: 0, border: "1px solid #E5E7EB" }} />
                          : <div style={{ width: 52, height: 52, borderRadius: 10, background: "linear-gradient(135deg,#1D546D,#5F9598)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><FiBookOpen size={20} color="#fff" /></div>
                        }
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 6 }}>
                            <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 20, fontWeight: 700, ...STATUS[w.workshopStatus] }}>{w.workshopStatus}</span>
                            {isReg && <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 20, fontWeight: 700, background: "#DBEAFE", color: "#1D4ED8" }}>✓ Registered</span>}
                          </div>
                          <h3 style={{ margin: "0 0 3px", fontSize: 13, fontWeight: 700, color: "#041822", lineHeight: 1.3 }}>{w.title}</h3>
                          <p style={{ margin: 0, fontSize: 11, color: "#64748B", fontWeight: 600 }}>{w.topic}</p>
                        </div>
                      </div>

                      {/* Info chips */}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {w.date && <Chip icon={<FiCalendar size={11} />} text={`${w.date}${w.time ? ` • ${w.time}` : ""}`} />}
                        {w.location && <Chip icon={<FiMapPin size={11} />} text={w.location} />}
                        {w.mode && <Chip icon={<FiMonitor size={11} />} text={w.mode} />}
                        {w.alumniName && <Chip icon={<FiUser size={11} />} text={w.alumniName} color="#1D546D" />}
                        {w.capacity && <Chip icon={<FiUsers size={11} />} text={`Capacity: ${w.capacity}`} />}
                      </div>

                      {w.meetLink && registeredIds.has(w.id) && (() => {
                        const now = new Date();
                        const sessionTime = w.date ? new Date(w.time ? `${w.date}T${w.time}` : w.date) : null;
                        const isActive = !sessionTime || now >= sessionTime;
                        return isActive ? (
                          <a href={w.meetLink} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: "#1D546D", fontWeight: 600, textDecoration: "none" }}>
                            <FiLink size={12} /> Join Link
                          </a>
                        ) : (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: "#94A3B8", fontWeight: 600, cursor: "not-allowed" }}>
                            <FiLink size={12} /> Join Link (available on {w.date})
                          </span>
                        );
                      })()}

                      {w.description && <p style={{ margin: 0, fontSize: 13, color: "#475569", lineHeight: 1.6 }}>{w.description}</p>}

                                      {(w.alumniPreparationNote || w.resources) && isReg && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
                          {w.alumniPreparationNote && (
                            <button onClick={() => downloadNotes(w)}
                              style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "#EEF4F7", border: "1px solid #C7DDE6", borderRadius: 10, cursor: "pointer", width: "100%", textAlign: "left" }}>
                              <div style={{ width: 32, height: 32, borderRadius: 8, background: "#1D546D", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                              </div>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#1D546D" }}>Workshop Notes</p>
                                <p style={{ margin: 0, fontSize: 11, color: "#5F9598" }}>Preparation notes from alumni</p>
                              </div>
                            </button>
                          )}
                          {w.resources && (
                            <button onClick={() => downloadResources(w)}
                              style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "#EEF4F7", border: "1px solid #C7DDE6", borderRadius: 10, cursor: "pointer", width: "100%", textAlign: "left" }}>
                              <div style={{ width: 32, height: 32, borderRadius: 8, background: "#1D546D", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                              </div>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#1D546D" }}>Post-Workshop Resources</p>
                                <p style={{ margin: 0, fontSize: 11, color: "#5F9598" }}>Materials & references</p>
                              </div>
                            </button>
                          )}
                        </div>
                      )}

                      {/* Action */}
                      <div style={{ marginTop: "auto", paddingTop: 4 }}>
                        {isRegistrationClosed(w) || w.workshopStatus === "Completed" || w.workshopStatus === "Ongoing"
                          ? <div style={{ width: "100%", padding: "9px 0", borderRadius: 10, background: "#F1F5F9", border: "1px solid #E2E8F0", color: "#94A3B8", fontWeight: 700, fontSize: 13, textAlign: "center" }}>🔒 Registration Closed</div>
                          : w.capacity && (regCounts[w.id] || 0) >= w.capacity && !isReg
                            ? <div style={{ width: "100%", padding: "9px 0", borderRadius: 10, background: "#FEF2F2", border: "1px solid #FECACA", color: "#DC2626", fontWeight: 700, fontSize: 13, textAlign: "center" }}>Workshop Full</div>
                          : !isReg
                            ? <button onClick={() => handleRegister(w)} style={{ ...primaryBtn("#1D546D"), width: "100%" }}>Register Now</button>
                            : w.workshopStatus === "Ongoing" || w.workshopStatus === "Completed"
                              ? <div style={{ width: "100%", padding: "9px 0", borderRadius: 10, background: "#F1F5F9", border: "1px solid #E2E8F0", color: "#94A3B8", fontWeight: 700, fontSize: 13, textAlign: "center" }}>✓ Registered</div>
                              : <button onClick={() => handleUnregister(w)} style={{ ...primaryBtn("#FEE2E2", "#DC2626"), width: "100%", border: "1px solid #FECACA" }}>Unregister</button>
                        }
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
            )}
          </>
        ) : (
          myRegs.length === 0 ? (
            <EmptyState title="No registrations yet" sub="Browse and register for workshops above." />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[...myRegs].filter(reg => getWorkshopForReg(reg).title).sort((a, b) => new Date(b.registeredAt || 0) - new Date(a.registeredAt || 0)).map((reg) => {
                const w = getWorkshopForReg(reg);
                return (
                  <div key={reg.id} style={{ background: "#fff", borderRadius: 16, border: "1px solid #E5E7EB", overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
                    <div style={{ height: 4, background: "linear-gradient(90deg, #1D546D, #5F9598)" }} />
                    <div style={{ padding: "20px 24px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          {/* Title row */}
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: "#041822", width: "100%" }}>{w.title}</h3>
                            {w.workshopStatus && <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 20, fontWeight: 700, ...STATUS[w.workshopStatus] }}>{w.workshopStatus}</span>}
                            {reg.shortlisted && <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 20, fontWeight: 700, background: "#DCFCE7", color: "#16A34A" }}>⭐ Shortlisted</span>}
                          </div>

                          {/* Info chips */}
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
                            {w.date && <Chip icon={<FiCalendar size={11} />} text={w.date} />}
                            {w.topic && <Chip icon={<FiBookOpen size={11} />} text={w.topic} />}
                            {w.location && <Chip icon={<FiMapPin size={11} />} text={w.location} />}
                            {w.alumniName && <Chip icon={<FiUser size={11} />} text={w.alumniName} color="#1D546D" />}
                          </div>

                          {w.alumniPreparationNote && (
                            <button onClick={() => downloadNotes(w)}
                              style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 16px", background: "#EEF4F7", border: "1px solid #C7DDE6", borderRadius: 10, cursor: "pointer", width: "100%", textAlign: "left", marginTop: 8 }}>
                              <div style={{ width: 34, height: 34, borderRadius: 8, background: "#1D546D", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                              </div>
                              <div style={{ flex: 1 }}>
                                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#1D546D" }}>Download Workshop Notes</p>
                                <p style={{ margin: 0, fontSize: 11, color: "#5F9598" }}>Preparation notes from alumni</p>
                              </div>
                            </button>
                          )}

                          {/* Task */}
                          {reg.taskSubmitted
                            ? <InfoBox bg="#F0FDF4" border="#BBF7D0" titleColor="#16A34A" title="✅ Task Submitted" bodyColor="#166534" body={reg.taskContent} />
                            : (w.workshopStatus === "Ongoing" || w.workshopStatus === "Completed")
                              ? <button onClick={() => { setTaskModal(reg); setTaskText(""); }} style={{ ...primaryBtn("#1D546D"), marginTop: 10 }}>Submit Task</button>
                              : null
                          }

                          {/* Feedback */}
                          {reg.feedbackSubmitted
                            ? <button onClick={() => setFeedbackViewModal(reg)} style={{ ...primaryBtn("#EEF4F7", "#1D546D"), marginTop: 10, border: "1px solid #C7DDE6", display: "flex", alignItems: "center", gap: 6 }}>View My Feedback</button>
                            : w.feedbackEnabled
                              ? <button onClick={() => { setFeedbackModal(reg); setFeedbackRating(5); setFeedbackText(""); }} style={{ ...primaryBtn("#7C3AED"), marginTop: 10 }}>💬 Give Feedback</button>
                              : null
                          }

                          {w.resources && (
                            <button onClick={() => downloadResources(w)}
                              style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 16px", background: "#EEF4F7", border: "1px solid #C7DDE6", borderRadius: 10, cursor: "pointer", width: "100%", textAlign: "left", marginTop: 8 }}>
                              <div style={{ width: 34, height: 34, borderRadius: 8, background: "#1D546D", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                              </div>
                              <div style={{ flex: 1 }}>
                                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#1D546D" }}>Download Post-Workshop Resources</p>
                                <p style={{ margin: 0, fontSize: 11, color: "#5F9598" }}>Materials & references</p>
                              </div>
                            </button>
                          )}
                        </div>

                        {/* Certificate */}
                        {reg.certificateIssued && w.title && (
                          <button onClick={() => downloadCertificate(w)} style={{ ...primaryBtn("#041822"), display: "flex", alignItems: "center", gap: 7, flexShrink: 0 }}>
                            <FiAward size={15} /> Download Certificate
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}
      </div>

      {/* ── Capacity Full Popup ── */}
      {capacityPopup && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(4,24,34,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}
          onClick={() => setCapacityPopup(false)}>
          <div style={{ background: "#fff", borderRadius: 18, padding: "36px 32px", width: 360, textAlign: "center", boxShadow: "0 24px 64px rgba(0,0,0,0.22)" }}
            onClick={e => e.stopPropagation()}>
            <div style={{ width: 60, height: 60, borderRadius: "50%", background: "#FEE2E2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 26 }}>⚠️</div>
            <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 800, color: "#041822" }}>Workshop Full</h3>
            <p style={{ margin: "0 0 24px", fontSize: 13, color: "#64748B", lineHeight: 1.6 }}>This workshop has reached its maximum capacity. Registration is no longer available.</p>
            <button onClick={() => setCapacityPopup(false)}
              style={{ padding: "10px 32px", borderRadius: 10, border: "none", background: "#1D546D", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Got it</button>
          </div>
        </div>
      )}

      {/* ── Feedback View Popup ── */}
      {feedbackViewModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(4,24,34,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1001, padding: 20 }}
          onClick={() => setFeedbackViewModal(null)}>
          <div style={{ background: "#fff", borderRadius: 20, width: "100%", maxWidth: 420, boxShadow: "0 24px 64px rgba(0,0,0,0.22)", overflow: "hidden" }}
            onClick={e => e.stopPropagation()}>
            <div style={{ background: "linear-gradient(135deg, #1D546D, #5F9598)", padding: "28px 28px 24px", textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🎉</div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#fff" }}>Feedback Submitted!</h3>
              <p style={{ margin: "6px 0 0", fontSize: 13, color: "rgba(255,255,255,0.8)" }}>Thank you for sharing your experience</p>
            </div>
            <div style={{ padding: "24px 28px" }}>
              <p style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 700, color: "#374151" }}>Your Rating</p>
              <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
                {[1,2,3,4,5].map((n) => (
                  <span key={n} style={{ fontSize: 28, color: n <= (feedbackViewModal.feedbackRating ?? feedbackViewModal.rating ?? 0) ? "#F59E0B" : "#E2E8F0" }}>★</span>
                ))}
              </div>
              {(feedbackViewModal.feedbackText || feedbackViewModal.text) && (
                <div style={{ background: "#F5F3FF", borderRadius: 12, padding: "14px 16px", border: "1px solid #DDD6FE" }}>
                  <p style={{ margin: 0, fontSize: 13, color: "#4C1D95", lineHeight: 1.7 }}>{feedbackViewModal.feedbackText || feedbackViewModal.text}</p>
                </div>
              )}
              <button onClick={() => setFeedbackViewModal(null)}
                style={{ marginTop: 20, width: "100%", padding: "11px 0", borderRadius: 10, border: "none", background: "#1D546D", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Task Modal ── */}
      {taskModal && (
        <Modal title="📝 Submit Hands-on Task" onClose={() => setTaskModal(null)}
          footer={<>
            <button onClick={() => setTaskModal(null)} style={{ padding: "9px 20px", borderRadius: 10, border: "1px solid #E2E8F0", background: "#fff", fontWeight: 700, cursor: "pointer", color: "#475569" }}>Cancel</button>
            <button onClick={handleSubmitTask} disabled={submitting || !taskText.trim()} style={{ ...primaryBtn("#1D546D"), opacity: (submitting || !taskText.trim()) ? 0.55 : 1 }}>{submitting ? "Submitting…" : "Submit Task"}</button>
          </>}>
          <p style={{ margin: "0 0 14px", fontSize: 13, color: "#64748B" }}>Describe your work, paste code, or share a link.</p>
          <textarea value={taskText} onChange={(e) => setTaskText(e.target.value)} placeholder="Your task submission…" style={{ ...inputStyle, minHeight: 130, resize: "vertical" }} />
        </Modal>
      )}

      {/* ── Feedback Modal ── */}
      {feedbackModal && (
        <Modal title="💬 Workshop Feedback" onClose={() => setFeedbackModal(null)}
          footer={<>
            <button onClick={() => setFeedbackModal(null)} style={{ padding: "9px 20px", borderRadius: 10, border: "1px solid #E2E8F0", background: "#fff", fontWeight: 700, cursor: "pointer", color: "#475569" }}>Cancel</button>
            <button onClick={handleSubmitFeedback} disabled={submitting} style={{ ...primaryBtn("#1D546D"), opacity: submitting ? 0.6 : 1 }}>{submitting ? "Submitting…" : "Submit Feedback"}</button>
          </>}>
          <label style={{ fontSize: 13, fontWeight: 700, color: "#041822", display: "block", marginBottom: 10 }}>Your Rating</label>
          <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
            {[1,2,3,4,5].map((n) => (
              <button key={n} onClick={() => setFeedbackRating(n)} style={{ width: 44, height: 44, borderRadius: 10, border: "none", background: "transparent", fontSize: 32, cursor: "pointer", color: feedbackRating >= n ? "#F59E0B" : "#D1D5DB", transition: "color .15s" }}>
                ★
              </button>
            ))}
          </div>
          <label style={{ fontSize: 13, fontWeight: 700, color: "#041822", display: "block", marginBottom: 8 }}>Comments <span style={{ color: "#94A3B8", fontWeight: 400 }}>(optional)</span></label>
          <textarea value={feedbackText} onChange={(e) => setFeedbackText(e.target.value)} placeholder="Share your experience…" style={{ ...inputStyle, minHeight: 100, resize: "vertical" }} />
        </Modal>
      )}
    </div>
  );
};

const EmptyState = ({ title, sub }) => (
  <div style={{ textAlign: "center", padding: "80px 24px", background: "#fff", borderRadius: 16, border: "1px solid #E5E7EB" }}>
    <div style={{ width: 64, height: 64, borderRadius: 20, background: "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
      <FiBookOpen size={28} color="#94A3B8" />
    </div>
    <p style={{ fontSize: 16, fontWeight: 700, color: "#041822", margin: "0 0 6px" }}>{title}</p>
    <p style={{ fontSize: 13, color: "#94A3B8", margin: 0 }}>{sub}</p>
  </div>
);

export default StudentWorkshops;
