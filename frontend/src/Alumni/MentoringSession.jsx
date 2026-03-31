import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FiSend, FiDownload, FiMessageSquare, FiCheckCircle, FiClock, FiUser, FiCalendar, FiBookOpen, FiExternalLink } from "react-icons/fi";
import AlumniHeader from "./AlumniHeader";

const C = {
  primary: "#041822", secondary: "#1D546D", accent: "#5F9598",
  bg: "#F4F7FA", card: "#FFFFFF", border: "#E5E7EB",
  textPrimary: "#1E293B", textSecondary: "#6B7280",
};

const statusStyle = (s) => ({
  Completed: { bg: "#DCFCE7", color: "#16A34A" },
  Cancelled:  { bg: "#FEE2E2", color: "#DC2626" },
  Scheduled:  { bg: "#EDE9FE", color: "#7C3AED" },
}[s] || { bg: "#F1F5F9", color: "#64748B" });

const MentoringSession = () => {
  const navigate = useNavigate();
  const alumni = JSON.parse(localStorage.getItem("user") || "{}");
  const alumniId = alumni.id;

  const [sessions, setSessions] = useState([]);
  const [requests, setRequests] = useState([]);
  const [studentMap, setStudentMap] = useState({});
  const [selectedSession, setSelectedSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [notes, setNotes] = useState("");
  const [completing, setCompleting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);
  const messagesEndRef = useRef(null);

  const load = () => {
    if (!alumniId) return;
    Promise.all([
      fetch(`http://localhost:8080/api/mentorship-sessions/alumni/${alumniId}`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/mentorship/alumni/${alumniId}`).then(r => r.ok ? r.json() : []),
    ]).then(([sess, reqs]) => {
      const sessList = Array.isArray(sess) ? sess : [];
      const reqList = Array.isArray(reqs) ? reqs.filter(r => r.status === "Accepted") : [];
      setSessions(sessList);
      setRequests(reqList);
      const ids = [...new Set(reqList.map(r => r.studentId).filter(Boolean))];
      return Promise.all(ids.map(id =>
        fetch(`http://localhost:8080/api/student/${id}`).then(r => r.ok ? r.json() : null)
      ));
    }).then(students => {
      const map = {};
      students.forEach(s => { if (s) map[s.id] = s; });
      setStudentMap(map);
    }).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!selectedSession) return;
    setNotes(selectedSession.notes || "");
    setCompleted(selectedSession.status === "Completed");
    setNotesSaved(false);
    fetchMessages(selectedSession);
  }, [selectedSession]);

  useEffect(() => {
    if (!selectedSession) return;
    const interval = setInterval(() => fetchMessages(selectedSession), 3000);
    return () => clearInterval(interval);
  }, [selectedSession]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const fetchMessages = (sess) => {
    if (!sess?.studentId) return;
    fetch(`http://localhost:8080/api/chat/alumni-conversation?alumniId=${alumniId}&userId=${sess.studentId}&userRole=Student`)
      .then(r => r.ok ? r.json() : [])
      .then(d => setMessages(Array.isArray(d) ? d : []))
      .catch(() => {});
  };

  const sendMessage = async () => {
    if (!chatInput.trim() || !selectedSession?.studentId) return;
    await fetch("http://localhost:8080/api/chat/send", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alumniId, userId: selectedSession.studentId, userRole: "Student", message: chatInput.trim(), senderType: "Alumni" }),
    });
    setChatInput("");
    fetchMessages(selectedSession);
  };

  const handleKeyDown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  const saveNotes = async () => {
    if (!selectedSession) return;
    await fetch(`http://localhost:8080/api/mentorship-sessions/${selectedSession.id}/notes`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes }),
    });
    setSessions(prev => prev.map(s => s.id === selectedSession.id ? { ...s, notes } : s));
    setSelectedSession(prev => ({ ...prev, notes }));
    setNotesSaved(true);
    setTimeout(() => setNotesSaved(false), 2000);
  };

  const handleComplete = async () => {
    if (!selectedSession || completing) return;
    setCompleting(true);
    try {
      await fetch(`http://localhost:8080/api/mentorship-sessions/${selectedSession.id}/status?status=Completed`, { method: "PATCH" });
      await fetch(`http://localhost:8080/api/mentorship/${selectedSession.mentorshipRequestId}/complete`, { method: "PATCH" });
      setCompleted(true);
      setSessions(prev => prev.map(s => s.id === selectedSession.id ? { ...s, status: "Completed" } : s));
      setSelectedSession(prev => ({ ...prev, status: "Completed" }));
    } catch { alert("Failed to complete session."); }
    setCompleting(false);
  };

  const downloadSummary = () => {
    if (!selectedSession) return;
    const req = requests.find(r => r.id === selectedSession.mentorshipRequestId);
    const student = studentMap[selectedSession.studentId];
    const content = `MENTORSHIP SESSION SUMMARY\n==========================\nAlumni Mentor : ${alumni.name || "Alumni"}\nStudent       : ${student?.name || "Student"}\nTopic         : ${selectedSession.topic || req?.topic || "—"}\nAgenda        : ${selectedSession.agenda || "—"}\nScheduled At  : ${new Date(selectedSession.scheduledAt).toLocaleString()}\nStatus        : ${selectedSession.status}\n\nSESSION NOTES\n-------------\n${notes || "(No notes)"}\n\nGenerated on  : ${new Date().toLocaleString()}\n`;
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([content], { type: "text/plain" })), download: `Session_Summary_${student?.name || "Student"}.txt` });
    a.click();
  };

  const getReqForSession = (sess) => requests.find(r => r.id === sess.mentorshipRequestId);
  const getStudentForSession = (sess) => studentMap[sess.studentId];
  const requestsWithNoSession = requests.filter(r => !sessions.some(s => s.mentorshipRequestId === r.id));

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", background: C.bg, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <AlumniHeader />

      {/* ── Page Header ── */}
      <div style={{ background: C.card, borderBottom: `1px solid ${C.border}`, padding: "14px 28px", display: "flex", alignItems: "center", gap: 10 }}>
        <FiBookOpen size={15} color={C.secondary} />
        <span style={{ fontSize: 15, fontWeight: 700, color: C.primary }}>Mentoring Sessions</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: C.textSecondary }}>Manage your scheduled sessions, chat with students and track progress</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 16 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: C.secondary }}>{sessions.length} Scheduled</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: "#16A34A" }}>{sessions.filter(s => s.status === "Completed").length} Completed</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", flex: 1, overflow: "hidden", height: "calc(100vh - 112px)" }}>

        {/* ── LEFT PANEL ── */}
        <div style={{ background: C.card, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", overflowY: "auto" }}>

          {sessions.length === 0 && requestsWithNoSession.length === 0 && (
            <div style={{ padding: "48px 20px", textAlign: "center" }}>
              <div style={{ width: 52, height: 52, borderRadius: 16, background: "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                <FiCalendar size={22} color="#94A3B8" />
              </div>
              <p style={{ fontSize: 13, fontWeight: 600, color: C.primary, margin: "0 0 4px" }}>No sessions yet</p>
              <p style={{ fontSize: 12, color: C.textSecondary, margin: 0 }}>Students will schedule once you accept their request</p>
            </div>
          )}

          {/* Scheduled sessions */}
          {sessions.length > 0 && (
            <div style={{ padding: "10px 16px 6px", borderBottom: `1px solid ${C.border}` }}>
              <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.6px" }}>Sessions</p>
            </div>
          )}

          {sessions.map((sess) => {
            const student = getStudentForSession(sess);
            const req = getReqForSession(sess);
            const isSelected = selectedSession?.id === sess.id;
            const ss = statusStyle(sess.status);
            return (
              <div key={sess.id} onClick={() => setSelectedSession(sess)}
                style={{ padding: "14px 16px", cursor: "pointer", borderBottom: `1px solid ${C.border}`, background: isSelected ? "#EFF6FF" : C.card, borderLeft: isSelected ? `3px solid ${C.secondary}` : "3px solid transparent", transition: "background .15s" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                      <div style={{ width: 30, height: 30, borderRadius: "50%", background: `${C.secondary}20`, color: C.secondary, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
                        {(student?.name || "S").charAt(0).toUpperCase()}
                      </div>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: C.primary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {student?.name || `Student #${sess.studentId}`}
                      </p>
                    </div>
                    <p style={{ margin: "0 0 4px 38px", fontSize: 12, color: C.textSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {sess.topic || req?.topic || "Mentorship Session"}
                    </p>
                    <p style={{ margin: "0 0 0 38px", fontSize: 11, color: "#7C3AED", fontWeight: 600 }}>
                      📅 {new Date(sess.scheduledAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 20, background: ss.bg, color: ss.color, flexShrink: 0 }}>
                    {sess.status}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Awaiting schedule */}
          {requestsWithNoSession.length > 0 && (
            <>
              <div style={{ padding: "10px 16px 6px", background: "#F9FAFB", borderTop: `1px solid ${C.border}` }}>
                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.6px" }}>Awaiting Schedule</p>
              </div>
              {requestsWithNoSession.map((req) => {
                const student = studentMap[req.studentId];
                return (
                  <div key={`req-${req.id}`} style={{ padding: "14px 16px", borderBottom: `1px solid ${C.border}`, background: "#FAFAFA" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                      <div style={{ width: 30, height: 30, borderRadius: "50%", background: "#FEF3C7", color: "#92400E", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
                        {(student?.name || "S").charAt(0).toUpperCase()}
                      </div>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: 13, color: C.primary }}>{student?.name || `Student #${req.studentId}`}</p>
                    </div>
                    <p style={{ margin: "0 0 4px 38px", fontSize: 12, color: C.textSecondary }}>{req.topic}</p>
                    <p style={{ margin: "0 0 0 38px", fontSize: 11, color: "#F59E0B", fontWeight: 600 }}>⏳ Student hasn't scheduled yet</p>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* ── RIGHT PANEL ── */}
        {!selectedSession ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, color: C.textSecondary }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <FiBookOpen size={28} color="#94A3B8" />
            </div>
            <p style={{ fontSize: 16, fontWeight: 700, color: C.primary, margin: 0 }}>Select a session</p>
            <p style={{ fontSize: 13, margin: 0 }}>Choose from your scheduled sessions on the left</p>
          </div>
        ) : (() => {
          const student = getStudentForSession(selectedSession);
          const req = getReqForSession(selectedSession);
          const ss = statusStyle(selectedSession.status);
          return (
            <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>

              {/* Session Header */}
              <div style={{ padding: "16px 24px", background: C.card, borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 44, height: 44, borderRadius: "50%", background: `${C.secondary}20`, color: C.secondary, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 18, flexShrink: 0 }}>
                    {(student?.name || "S").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: C.primary }}>{selectedSession.topic || req?.topic || "Mentorship Session"}</h2>
                    <p style={{ margin: "3px 0 0", fontSize: 12, color: C.textSecondary }}>
                      <FiUser size={11} style={{ marginRight: 4, verticalAlign: "middle" }} />
                      {student?.name || "Student"}
                      {student?.department && ` · ${student.department}`}
                      {student?.year && ` · Year ${student.year}`}
                    </p>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ fontSize: 12, fontWeight: 700, padding: "5px 14px", borderRadius: 20, background: ss.bg, color: ss.color }}>{selectedSession.status}</span>
                  {selectedSession.meetLink && (
                    <a href={selectedSession.meetLink} target="_blank" rel="noreferrer"
                      style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 16px", background: "#10B981", color: "#fff", borderRadius: 10, textDecoration: "none", fontWeight: 700, fontSize: 13 }}>
                      <FiExternalLink size={13} /> Join Meeting
                    </a>
                  )}
                </div>
              </div>

              {/* Info Bar */}
              <div style={{ padding: "10px 24px", background: "#F8FAFC", borderBottom: `1px solid ${C.border}`, display: "flex", gap: 28, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <FiCalendar size={13} color={C.textSecondary} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: C.primary }}>{new Date(selectedSession.scheduledAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</span>
                </div>
                {selectedSession.agenda && (
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <FiBookOpen size={13} color={C.textSecondary} />
                    <span style={{ fontSize: 12, fontWeight: 600, color: C.primary }}>{selectedSession.agenda}</span>
                  </div>
                )}
                {student?.skills && (
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 12, color: C.accent, fontWeight: 600 }}>Skills: {student.skills}</span>
                  </div>
                )}
              </div>

              {/* Chat + Notes */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", flex: 1, overflow: "hidden" }}>

                {/* CHAT */}
                <div style={{ display: "flex", flexDirection: "column", borderRight: `1px solid ${C.border}`, overflow: "hidden" }}>
                  <div style={{ padding: "12px 20px", borderBottom: `1px solid ${C.border}`, background: C.card, display: "flex", alignItems: "center", gap: 8 }}>
                    <FiMessageSquare size={14} color={C.secondary} />
                    <div>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: C.primary }}>Session Chat</p>
                      <p style={{ margin: 0, fontSize: 11, color: C.textSecondary }}>with {student?.name || "student"}</p>
                    </div>
                  </div>
                  <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px", display: "flex", flexDirection: "column", gap: 10, background: C.bg }}>
                    {messages.length === 0 ? (
                      <p style={{ textAlign: "center", color: C.textSecondary, fontSize: 13, marginTop: 40 }}>No messages yet. Start the conversation! 👋</p>
                    ) : messages.map((msg) => {
                      const isAlumni = msg.senderType === "Alumni";
                      return (
                        <div key={msg.id} style={{ display: "flex", justifyContent: isAlumni ? "flex-end" : "flex-start" }}>
                          <div style={{ maxWidth: "70%", padding: "10px 14px", borderRadius: isAlumni ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: isAlumni ? C.secondary : C.card, color: isAlumni ? "#fff" : C.textPrimary, boxShadow: "0 1px 4px rgba(0,0,0,0.08)", fontSize: 13, lineHeight: 1.5 }}>
                            <p style={{ margin: 0 }}>{msg.message}</p>
                            <p style={{ margin: "4px 0 0", fontSize: 10, opacity: 0.7, textAlign: "right" }}>
                              {new Date(msg.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                  <div style={{ padding: "12px 20px", background: C.card, borderTop: `1px solid ${C.border}`, display: "flex", gap: 10, alignItems: "flex-end" }}>
                    <textarea rows={1} value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={handleKeyDown}
                      placeholder={`Message ${student?.name || "student"}...`}
                      style={{ flex: 1, padding: "10px 14px", borderRadius: 10, border: `1px solid ${C.border}`, fontSize: 13, resize: "none", outline: "none", fontFamily: "inherit", lineHeight: 1.5, background: C.bg, color: C.textPrimary }} />
                    <button onClick={sendMessage} disabled={!chatInput.trim()}
                      style={{ padding: "10px 16px", background: chatInput.trim() ? C.secondary : "#E5E7EB", color: chatInput.trim() ? "#fff" : "#9CA3AF", border: "none", borderRadius: 10, cursor: chatInput.trim() ? "pointer" : "not-allowed", display: "flex", alignItems: "center", gap: 6, fontWeight: 700, fontSize: 13 }}>
                      <FiSend size={14} /> Send
                    </button>
                  </div>
                </div>

                {/* NOTES + ACTIONS */}
                <div style={{ display: "flex", flexDirection: "column", overflowY: "auto", background: C.card }}>
                  {/* Notes */}
                  <div style={{ padding: "12px 18px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: C.primary }}>📝 Session Notes</span>
                  </div>
                  <div style={{ padding: "14px 18px", flex: 1 }}>
                    <textarea value={notes} onChange={e => setNotes(e.target.value)}
                      placeholder="Write guidance, resources, links or action items for the student..."
                      style={{ width: "100%", minHeight: 160, padding: 12, borderRadius: 10, border: `1px solid ${C.border}`, fontSize: 12, resize: "vertical", outline: "none", fontFamily: "inherit", lineHeight: 1.6, boxSizing: "border-box", background: C.bg, color: C.textPrimary }} />
                    <button onClick={saveNotes}
                      style={{ marginTop: 8, width: "100%", padding: "9px", background: notesSaved ? "#DCFCE7" : "#F1F5F9", border: `1px solid ${notesSaved ? "#BBF7D0" : C.border}`, borderRadius: 8, cursor: "pointer", fontWeight: 700, fontSize: 12, color: notesSaved ? "#16A34A" : C.primary, transition: "all .2s" }}>
                      {notesSaved ? "✓ Notes Saved!" : "💾 Save Notes"}
                    </button>
                  </div>

                  {/* Actions */}
                  <div style={{ padding: "14px 18px", borderTop: `1px solid ${C.border}`, display: "flex", flexDirection: "column", gap: 8 }}>
                    {!completed ? (
                      <button onClick={handleComplete} disabled={completing}
                        style={{ padding: "11px", background: completing ? "#9CA3AF" : "#10B981", color: "#fff", border: "none", borderRadius: 10, cursor: completing ? "not-allowed" : "pointer", fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
                        <FiCheckCircle size={15} /> {completing ? "Completing..." : "Mark Session Complete"}
                      </button>
                    ) : (
                      <div style={{ padding: "11px", background: "#DCFCE7", borderRadius: 10, textAlign: "center", border: "1px solid #BBF7D0" }}>
                        <p style={{ margin: 0, fontWeight: 700, color: "#16A34A", fontSize: 13 }}>✅ Session Completed!</p>
                      </div>
                    )}
                    <button onClick={downloadSummary}
                      style={{ padding: "10px", background: C.secondary, color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 700, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
                      <FiDownload size={13} /> Download Summary
                    </button>
                    <button onClick={() => navigate(`/alumni-inbox?connectWith=${selectedSession.studentId}&role=Student`)}
                      style={{ padding: "10px", background: "#F8FAFC", border: `1px solid ${C.border}`, borderRadius: 10, cursor: "pointer", fontWeight: 700, fontSize: 12, color: C.primary, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
                      <FiMessageSquare size={13} /> Open Full Inbox
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};

export default MentoringSession;
