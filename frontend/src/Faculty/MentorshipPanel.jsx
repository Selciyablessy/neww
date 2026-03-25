import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import logoLight from "../assets/gradlink-dark.png";
import { FiUserCheck, FiUsers, FiCalendar, FiBarChart2, FiUser, FiBookOpen, FiSend, FiClock } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";

const MentorshipPanel = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { colors } = useTheme();
  const faculty = JSON.parse(localStorage.getItem("user") || "{}");

  const [requests, setRequests] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [alumni, setAlumni] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [tab, setTab] = useState("pending"); // pending | forwarded | overdue
  const [forwardModal, setForwardModal] = useState(null); // request object
  const [selectedAlumni, setSelectedAlumni] = useState("");
  const [forwarding, setForwarding] = useState(false);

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

  const pendingFaculty = requests.filter((r) => r.status === "PendingFaculty");
  const forwarded = requests.filter((r) => r.status === "PendingAlumni" || r.status === "Accepted" || r.status === "RejectedByAlumni" || r.status === "Completed");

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

  const navItems = [
    { label: "Manage Students",   icon: <FiBookOpen size={16} />, path: "/manage-students" },
    { label: "Alumni Interaction", icon: <FiUsers size={16} />,   path: "/alumni-interaction" },
    { label: "Manage Events",     icon: <FiCalendar size={16} />, path: "/manage-events" },
    { label: "Mentorship Panel",  icon: <FiUserCheck size={16} />,path: "/mentorship" },
    { label: "Reports & Analytics",icon: <FiBarChart2 size={16} />,path: "/reports" },
    { label: "Faculty Profile",   icon: <FiUser size={16} />,     path: "/faculty-profile" },
  ];

  const card = { background: colors.card, borderRadius: "14px", border: `1px solid ${colors.border}`, boxShadow: "0 6px 18px rgba(0,0,0,0.05)", overflow: "hidden" };
  const tabBtn = (t) => ({
    padding: "9px 20px", borderRadius: "8px", border: "none", cursor: "pointer", fontWeight: 600, fontSize: "14px",
    background: tab === t ? "#1D546D" : "#F1F5F9", color: tab === t ? "#fff" : "#374151",
  });

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: colors.bg, minHeight: "100vh" }}>
      <header style={{ background: "#041822", borderBottom: `1px solid ${colors.border}` }}>
        <div style={{ maxWidth: "1250px", margin: "0 auto", padding: "0 24px", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <img src={logoLight} alt="GradLink" style={{ height: "48px", objectFit: "contain", cursor: "pointer" }} onClick={() => navigate("/faculty-dashboard")} />
          <nav style={{ display: "flex", alignItems: "center", gap: "26px", fontSize: "14px", fontWeight: 500 }}>
            {navItems.map((item, i) => {
              const isActive = location.pathname === item.path;
              return (
                <div key={i} onClick={() => navigate(item.path)}
                  style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", color: isActive ? colors.accent : "#E2E8F0", fontWeight: isActive ? 600 : 500, borderBottom: isActive ? `2px solid ${colors.accent}` : "2px solid transparent", paddingBottom: "4px" }}>
                  {item.icon}<span>{item.label}</span>
                </div>
              );
            })}
          </nav>
        </div>
      </header>

      <div style={{ maxWidth: "1250px", margin: "0 auto", padding: "28px 24px 40px" }}>
        <h1 style={{ margin: "0 0 4px", fontSize: "26px", color: colors.textPrimary }}>Mentorship Panel</h1>
        <p style={{ color: colors.textSecondary, marginBottom: "24px", fontSize: "14px" }}>
          Review student requests, forward to alumni mentors, and track progress.
        </p>

        {/* TABS */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "22px" }}>
          <button style={tabBtn("pending")} onClick={() => setTab("pending")}>
            Student Requests {pendingFaculty.length > 0 && <span style={{ marginLeft: "6px", background: "#EF4444", color: "#fff", borderRadius: "999px", padding: "1px 7px", fontSize: "11px" }}>{pendingFaculty.length}</span>}
          </button>
          <button style={tabBtn("forwarded")} onClick={() => setTab("forwarded")}>Forwarded / Active</button>
          <button style={tabBtn("overdue")} onClick={() => setTab("overdue")}>
            Overdue {overdue.length > 0 && <span style={{ marginLeft: "6px", background: "#F59E0B", color: "#fff", borderRadius: "999px", padding: "1px 7px", fontSize: "11px" }}>{overdue.length}</span>}
          </button>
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
