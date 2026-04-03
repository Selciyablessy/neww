import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logoLight from "../assets/gradlink-dark.png";
import { FiUserCheck, FiSend, FiClock } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";
import FacultyHeader from "./FacultyHeader";

const MentorshipPanel = () => {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const faculty = JSON.parse(localStorage.getItem("user") || "{}");

  const [requests, setRequests] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [alumni, setAlumni] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [tab, setTab] = useState("pending");
  const [forwardModal, setForwardModal] = useState(null);
  const [selectedAlumni, setSelectedAlumni] = useState("");
  const [forwarding, setForwarding] = useState(false);
  const [sort, setSort] = useState("newest");

  const load = () => {
    fetch(`http://localhost:8080/api/mentorship/faculty/${faculty.id}`)
      .then((r) => r.ok ? r.json() : [])
      .then((d) => {
        const list = Array.isArray(d) ? d : [];
        setRequests(list);
        // Fetch sessions for all accepted requests
        const acceptedIds = list.filter(r => r.status === "Accepted" || r.status === "Completed").map(r => r.id);
        return Promise.all(acceptedIds.map(id =>
          fetch(`http://localhost:8080/api/mentorship-sessions/request/${id}`).then(r => r.ok ? r.json() : [])
        ));
      })
      .then((allSessions) => setSessions(allSessions.flat()))
      .catch(() => {});
    fetch("http://localhost:8080/api/mentorship/overdue")
      .then((r) => r.ok ? r.json() : [])
      .then((d) => setOverdue(Array.isArray(d) ? d : []))
      .catch(() => {});
    fetch("http://localhost:8080/api/alumni/status/Approved")
      .then((r) => r.ok ? r.json() : [])
      .then((d) => setAlumni(Array.isArray(d) ? d : []))
      .catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const pendingFaculty = [...requests.filter((r) => r.status === "PendingFaculty")]
    .sort((a, b) => sort === "newest" ? new Date(b.createdAt||0) - new Date(a.createdAt||0) : new Date(a.createdAt||0) - new Date(b.createdAt||0));
  const forwarded = [...requests.filter((r) => r.status === "PendingAlumni" || r.status === "Accepted" || r.status === "RejectedByAlumni" || r.status === "Completed")]
    .sort((a, b) => sort === "newest" ? new Date(b.createdAt||0) - new Date(a.createdAt||0) : new Date(a.createdAt||0) - new Date(b.createdAt||0));

  const handleForward = async () => {
    if (!selectedAlumni || !forwardModal) return;
    setForwarding(true);
    try {
      await fetch(`http://localhost:8080/api/mentorship/${forwardModal.id}/forward`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alumniId: Number(selectedAlumni), facultyId: faculty.id }),
      });
      setForwardModal(null);
      setSelectedAlumni("");
      load();
    } catch (e) {}
    setForwarding(false);
  };

  // For overdue / rejected — reassign to a different alumni
  const handleReassign = (req) => {
    setForwardModal(req);
    setSelectedAlumni("");
  };

  const statusBadge = (s) => {
    const map = {
      PendingFaculty:   { label: "Awaiting Faculty",   bg: "#FEF3C7", color: "#92400E" },
      PendingAlumni:    { label: "Awaiting Alumni",     bg: "#DBEAFE", color: "#1E40AF" },
      Accepted:         { label: "Accepted",            bg: "#DCFCE7", color: "#166534" },
      RejectedByAlumni: { label: "Alumni Rejected",     bg: "#FEE2E2", color: "#991B1B" },
      Completed:        { label: "Completed",           bg: "#F3F4F6", color: "#374151" },
    };
    const s2 = map[s] || { label: s, bg: "#F3F4F6", color: "#374151" };
    return (
      <span style={{ padding: "5px 12px", borderRadius: "999px", fontSize: "12px", fontWeight: 600, background: s2.bg, color: s2.color }}>
        {s2.label}
      </span>
    );
  };

  const card = { background: colors.card, borderRadius: "14px", border: `1px solid ${colors.border}`, boxShadow: "0 6px 18px rgba(0,0,0,0.05)", overflow: "hidden" };
  const tabBtn = (t) => ({
    padding: "9px 20px", borderRadius: "8px", border: "none", cursor: "pointer", fontWeight: 600, fontSize: "14px",
    background: tab === t ? "#1D546D" : "#F1F5F9", color: tab === t ? "#fff" : "#374151",
  });

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: colors.bg, minHeight: "100vh" }}>
      <FacultyHeader />

      <div style={{ background: colors.bg, borderBottom: `1px solid ${colors.border}`, padding: "14px 32px", display: "flex", alignItems: "center", gap: 10 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        <span style={{ fontSize: 15, fontWeight: 700, color: colors.textPrimary }}>Mentorship Panel</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: colors.textSecondary }}>Review student requests, forward to alumni mentors and track progress</span>
      </div>

      <div style={{ maxWidth: "1250px", margin: "0 auto", padding: "28px 24px 40px" }}>

        {/* TABS */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "22px", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", gap: "10px" }}>
            <button style={tabBtn("pending")} onClick={() => setTab("pending")}>
              Student Requests {pendingFaculty.length > 0 && <span style={{ marginLeft: "6px", background: "#EF4444", color: "#fff", borderRadius: "999px", padding: "1px 7px", fontSize: "11px" }}>{pendingFaculty.length}</span>}
            </button>
            <button style={tabBtn("forwarded")} onClick={() => setTab("forwarded")}>Forwarded / Active</button>
            <button style={tabBtn("overdue")} onClick={() => setTab("overdue")}>
              Overdue {overdue.length > 0 && <span style={{ marginLeft: "6px", background: "#F59E0B", color: "#fff", borderRadius: "999px", padding: "1px 7px", fontSize: "11px" }}>{overdue.length}</span>}
            </button>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {[{ key: "newest", label: "Newest First" }, { key: "oldest", label: "Oldest First" }].map(s => (
              <button key={s.key} onClick={() => setSort(s.key)}
                style={{ padding: "7px 14px", borderRadius: 8, border: `1px solid ${sort === s.key ? "#1D546D" : "#E5E7EB"}`, background: sort === s.key ? "#1D546D" : "#fff", color: sort === s.key ? "#fff" : "#374151", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* PENDING FACULTY TAB */}
        {tab === "pending" && (
          <div style={card}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 2fr 1.5fr 1.5fr", padding: "16px 24px", background: "#F1F5F9", fontWeight: 600, color: "#1D546D", fontSize: "14px", gap: "12px" }}>
              <div>Student</div><div>Topic</div><div>Skills Needed</div><div>Dept</div><div style={{ textAlign: "center" }}>Action</div>
            </div>
            {pendingFaculty.length === 0 && <p style={{ padding: "24px", color: "#6B7280" }}>No pending requests from students.</p>}
            {pendingFaculty.map((req, i) => (
              <div key={req.id} style={{ display: "grid", gridTemplateColumns: "2fr 2fr 2fr 1.5fr 1.5fr", padding: "16px 24px", borderTop: `1px solid ${colors.border}`, background: i % 2 === 0 ? "#fff" : "#FAFBFC", alignItems: "center", gap: "12px" }}>
                <div style={{ fontWeight: 600, color: "#000" }}>{req.studentName}</div>
                <div style={{ color: "#374151" }}>{req.topic}</div>
                <div style={{ color: "#5F9598", fontSize: "13px" }}>{req.skillsNeeded || "—"}</div>
                <div style={{ color: "#374151" }}>{req.studentDepartment || "—"}</div>
                <div style={{ textAlign: "center" }}>
                  <button onClick={() => { setForwardModal(req); setSelectedAlumni(""); }}
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "7px 14px", borderRadius: "8px", border: "none", background: "#1D546D", color: "#fff", cursor: "pointer", fontWeight: 600, fontSize: "13px" }}>
                    <FiSend size={14} /> Forward to Alumni
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* FORWARDED TAB */}
        {tab === "forwarded" && (
          <div style={card}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1.5fr 1.5fr 1.5fr", padding: "16px 24px", background: "#F1F5F9", fontWeight: 600, color: "#1D546D", fontSize: "14px", gap: "12px" }}>
              <div>Student</div><div>Topic</div><div>Alumni ID</div><div>Status</div><div style={{ textAlign: "center" }}>Action</div>
            </div>
            {forwarded.length === 0 && <p style={{ padding: "24px", color: "#6B7280" }}>No forwarded requests yet.</p>}
            {forwarded.map((req, i) => {
              const reqSessions = sessions.filter(s => s.mentorshipRequestId === req.id);
              return (
                <div key={req.id} style={{ borderTop: `1px solid ${colors.border}`, background: i % 2 === 0 ? "#fff" : "#FAFBFC" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1.5fr 1.5fr 1.5fr", padding: "16px 24px", alignItems: "center", gap: "12px" }}>
                    <div style={{ fontWeight: 600, color: "#000" }}>{req.studentName}</div>
                    <div style={{ color: "#374151" }}>{req.topic}</div>
                    <div style={{ color: "#374151" }}>#{req.alumniId}</div>
                    <div>{statusBadge(req.status)}</div>
                    <div style={{ textAlign: "center" }}>
                      {req.status === "RejectedByAlumni" && (
                        <button onClick={() => handleReassign(req)}
                          style={{ padding: "6px 12px", borderRadius: "8px", border: "none", background: "#F59E0B", color: "#fff", cursor: "pointer", fontWeight: 600, fontSize: "13px" }}>
                          Reassign
                        </button>
                      )}
                    </div>
                  </div>
                  {reqSessions.map(s => s.notes && (
                    <div key={s.id} style={{ margin: "0 24px 14px", background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: "8px", padding: "10px 14px" }}>
                      <p style={{ margin: "0 0 4px", fontSize: "11px", fontWeight: 700, color: "#92400E", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                        📝 Alumni Preparation Notes · {new Date(s.scheduledAt).toLocaleDateString()}
                      </p>
                      <p style={{ margin: 0, fontSize: "13px", color: "#374151", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{s.notes}</p>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}

        {/* OVERDUE TAB */}
        {tab === "overdue" && (
          <div style={card}>
            <div style={{ padding: "14px 24px", background: "#FEF3C7", borderBottom: `1px solid ${colors.border}`, display: "flex", alignItems: "center", gap: "8px", color: "#92400E", fontWeight: 600, fontSize: "14px" }}>
              <FiClock /> Alumni have not responded for more than 2 days — reassign to another alumni.
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1.5fr 1.5fr 1.5fr", padding: "16px 24px", background: "#F1F5F9", fontWeight: 600, color: "#1D546D", fontSize: "14px", gap: "12px" }}>
              <div>Student</div><div>Topic</div><div>Alumni ID</div><div>Forwarded</div><div style={{ textAlign: "center" }}>Action</div>
            </div>
            {overdue.length === 0 && <p style={{ padding: "24px", color: "#6B7280" }}>No overdue requests.</p>}
            {overdue.map((req, i) => (
              <div key={req.id} style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1.5fr 1.5fr 1.5fr", padding: "16px 24px", borderTop: `1px solid ${colors.border}`, background: i % 2 === 0 ? "#fff" : "#FAFBFC", alignItems: "center", gap: "12px" }}>
                <div style={{ fontWeight: 600, color: "#000" }}>{req.studentName}</div>
                <div style={{ color: "#374151" }}>{req.topic}</div>
                <div style={{ color: "#374151" }}>#{req.alumniId}</div>
                <div style={{ color: "#92400E", fontSize: "13px" }}>{req.facultyForwardedAt ? new Date(req.facultyForwardedAt).toLocaleDateString() : "—"}</div>
                <div style={{ textAlign: "center" }}>
                  <button onClick={() => handleReassign(req)}
                    style={{ padding: "6px 12px", borderRadius: "8px", border: "none", background: "#EF4444", color: "#fff", cursor: "pointer", fontWeight: 600, fontSize: "13px" }}>
                    Reassign
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FORWARD / REASSIGN MODAL */}
      {forwardModal && (() => {
        // Skill-based matching
        const needed = (forwardModal.skillsNeeded || "").toLowerCase().split(/,+/).map(s => s.trim()).filter(Boolean);
        const scored = alumni.map((a) => {
          const alumniSkills = (a.skills || "").toLowerCase().split(/,+/).map(s => s.trim()).filter(Boolean);
          const matched = needed.filter(s => alumniSkills.some(as => as.includes(s) || s.includes(as)));
          return { ...a, matchCount: matched.length, matchedSkills: matched };
        });
        const sorted = [...scored].sort((a, b) => b.matchCount - a.matchCount);
        const bestScore = sorted[0]?.matchCount || 0;

        return (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
            <div style={{ background: "#fff", padding: "28px", borderRadius: "14px", width: "480px", maxHeight: "80vh", display: "flex", flexDirection: "column", boxShadow: "0 14px 35px rgba(0,0,0,0.15)" }}>
              <h3 style={{ margin: "0 0 4px", color: "#041822" }}>
                {forwardModal.status === "PendingFaculty" ? "Forward to Alumni" : "Reassign to Another Alumni"}
              </h3>
              <p style={{ fontSize: "13px", color: "#6B7280", marginBottom: "6px" }}>
                Student: <strong>{forwardModal.studentName}</strong> · Topic: <strong>{forwardModal.topic}</strong>
              </p>
              {forwardModal.skillsNeeded && (
                <p style={{ fontSize: "13px", color: "#1D546D", marginBottom: "14px", fontWeight: 500 }}>
                  🎯 Skills needed: <strong>{forwardModal.skillsNeeded}</strong>
                </p>
              )}

              <p style={{ fontSize: "12px", fontWeight: 600, color: "#374151", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.4px" }}>
                Alumni ranked by skill match
              </p>

              {/* Ranked alumni list */}
              <div style={{ overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" }}>
                {sorted.map((a) => {
                  const isSelected = selectedAlumni === String(a.id);
                  const isBest = needed.length > 0 && a.matchCount === bestScore && bestScore > 0;
                  return (
                    <div key={a.id} onClick={() => setSelectedAlumni(String(a.id))}
                      style={{ padding: "12px 14px", borderRadius: "10px", border: `2px solid ${isSelected ? "#1D546D" : "#E5E7EB"}`, background: isSelected ? "#EFF6FF" : "#FAFAFA", cursor: "pointer", position: "relative" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: "14px", color: "#041822" }}>
                            {a.name}
                            {isBest && <span style={{ marginLeft: "8px", fontSize: "11px", background: "#DCFCE7", color: "#16a34a", padding: "2px 8px", borderRadius: "20px", fontWeight: 600 }}>⭐ Best Match</span>}
                          </p>
                          <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#6B7280" }}>{a.department} · {a.jobTitle || "Alumni"}</p>
                          {a.skills && <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#5F9598" }}>Skills: {a.skills}</p>}
                          {a.matchedSkills.length > 0 && (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginTop: "6px" }}>
                              {a.matchedSkills.map(s => (
                                <span key={s} style={{ fontSize: "11px", background: "#DBEAFE", color: "#1E40AF", padding: "2px 8px", borderRadius: "20px", fontWeight: 600 }}>
                                  ✓ {s}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0, marginLeft: "10px" }}>
                          {needed.length > 0 ? (
                            <span style={{ fontSize: "13px", fontWeight: 700, color: a.matchCount > 0 ? "#16a34a" : "#9CA3AF" }}>
                              {a.matchCount}/{needed.length} skills
                            </span>
                          ) : (
                            <span style={{ fontSize: "12px", color: "#9CA3AF" }}>No skills filter</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={handleForward} disabled={!selectedAlumni || forwarding}
                  style={{ flex: 1, padding: "10px", background: selectedAlumni && !forwarding ? "#1D546D" : "#9CA3AF", color: "#fff", border: "none", borderRadius: "8px", cursor: selectedAlumni && !forwarding ? "pointer" : "not-allowed", fontWeight: 600 }}>
                  {forwarding ? "Sending..." : "Confirm & Send"}
                </button>
                <button onClick={() => { setForwardModal(null); setSelectedAlumni(""); }}
                  style={{ flex: 1, padding: "10px", background: "#E5E7EB", border: "none", borderRadius: "8px", cursor: "pointer" }}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default MentorshipPanel;
