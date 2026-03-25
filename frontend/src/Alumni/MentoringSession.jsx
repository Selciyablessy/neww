import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import { FiSend } from "react-icons/fi";
import logo from "../assets/gradlink-dark.png";

const MentoringSession = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const alumni = JSON.parse(localStorage.getItem("user") || "{}");
  const alumniId = alumni.id;

  const colors = {
    primary: "#041822", secondary: "#1D546D", accent: "#5F9598",
    bg: "#F3F4F4", card: "#FFFFFF", border: "#E5E7EB",
    textPrimary: "#1E293B", textSecondary: "#6B7280",
  };

  const [showLogout, setShowLogout] = useState(false);
  const [notifCount, setNotifCount] = useState(0);

  // Sessions + requests
  const [sessions, setSessions] = useState([]);
  const [requests, setRequests] = useState([]);
  const [studentMap, setStudentMap] = useState({});
  const [selectedSession, setSelectedSession] = useState(null);

  // Chat
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const messagesEndRef = useRef(null);

  // Notes (per session, stored in localStorage)
  const [notes, setNotes] = useState("");

  // Completing
  const [completing, setCompleting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const load = () => {
    if (!alumniId) return;
    Promise.all([
      fetch(`http://localhost:8080/api/mentorship-sessions/alumni/${alumniId}`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/mentorship/alumni/${alumniId}`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/notifications/${alumniId}/count`).then(r => r.ok ? r.json() : { count: 0 }),
    ]).then(([sess, reqs, notif]) => {
      const sessList = Array.isArray(sess) ? sess : [];
      const reqList = Array.isArray(reqs) ? reqs.filter(r => r.status === "Accepted") : [];
      setSessions(sessList);
      setRequests(reqList);
      setNotifCount(notif.count || 0);

      // Fetch student info for all accepted requests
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

  // Load notes from session object when session changes
  useEffect(() => {
    if (!selectedSession) return;
    setNotes(selectedSession.notes || "");
    setCompleted(selectedSession.status === "Completed");
    fetchMessages(selectedSession);
  }, [selectedSession]);

  useEffect(() => {
    if (!selectedSession) return;
    const interval = setInterval(() => fetchMessages(selectedSession), 3000);
    return () => clearInterval(interval);
  }, [selectedSession]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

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
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        alumniId,
        userId: selectedSession.studentId,
        userRole: "Student",
        message: chatInput.trim(),
        senderType: "Alumni",
      }),
    });
    setChatInput("");
    fetchMessages(selectedSession);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const saveNotes = async () => {
    if (!selectedSession) return;
    await fetch(`http://localhost:8080/api/mentorship-sessions/${selectedSession.id}/notes`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes }),
    });
    setSessions(prev => prev.map(s => s.id === selectedSession.id ? { ...s, notes } : s));
    setSelectedSession(prev => ({ ...prev, notes }));
    alert("Notes saved!");
  };

  const handleComplete = async () => {
    if (!selectedSession || completing) return;
    setCompleting(true);
    try {
      // Mark session completed
      await fetch(`http://localhost:8080/api/mentorship-sessions/${selectedSession.id}/status?status=Completed`, {
        method: "PATCH",
      });
      // Mark mentorship request completed
      await fetch(`http://localhost:8080/api/mentorship/${selectedSession.mentorshipRequestId}/complete`, {
        method: "PATCH",
      });
      setCompleted(true);
      setSessions(prev => prev.map(s => s.id === selectedSession.id ? { ...s, status: "Completed" } : s));
      setSelectedSession(prev => ({ ...prev, status: "Completed" }));
    } catch (e) {
      alert("Failed to complete session.");
    }
    setCompleting(false);
  };

  const downloadSummary = () => {
    if (!selectedSession) return;
    const req = requests.find(r => r.id === selectedSession.mentorshipRequestId);
    const student = studentMap[selectedSession.studentId];
    const content = `MENTORSHIP SESSION SUMMARY
==========================
Alumni Mentor : ${alumni.name || "Alumni"}
Student       : ${student?.name || "Student"}
Topic         : ${selectedSession.topic || req?.topic || "—"}
Agenda        : ${selectedSession.agenda || "—"}
Scheduled At  : ${new Date(selectedSession.scheduledAt).toLocaleString()}
Status        : ${selectedSession.status}

SESSION NOTES
-------------
${notes || "(No notes)"}

Generated on  : ${new Date().toLocaleString()}
`;
    const blob = new Blob([content], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Session_Summary_${student?.name || "Student"}.txt`;
    link.click();
  };

  // Group sessions by mentorship request
  const getReqForSession = (sess) => requests.find(r => r.id === sess.mentorshipRequestId);
  const getStudentForSession = (sess) => studentMap[sess.studentId];

  // Also show accepted requests with no sessions yet
  const requestsWithNoSession = requests.filter(r =>
    !sessions.some(s => s.mentorshipRequestId === r.id)
  );

  const navItems = [
    { label: "Dashboard", path: "/alumni-dashboard" },
    { label: "Profile", path: "/alumni-profile" },
    { label: "Career", path: "/alumni-career" },
    { label: "Mentorship", path: "/alumni-mentorship" },
    { label: "Sessions", path: "/alumni/mentoring-session" },
    { label: "Posts", path: "/alumni-post" },
    { label: "Directory", path: "/directory" },
  ];

  const statusColor = (s) => s === "Completed" ? "#10B981" : s === "Cancelled" ? "#EF4444" : "#8B5CF6";

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: colors.bg, minHeight: "100vh", display: "flex", flexDirection: "column" }}>

      {/* LOGOUT MODAL */}
      <AnimatePresence>
        {showLogout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.45)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.2 }}
              style={{ background: "#fff", padding: "28px 30px", borderRadius: "12px", width: "340px", textAlign: "center", boxShadow: "0 14px 35px rgba(6,30,41,0.15)", border: "1px solid #E5E7EB" }}>
              <div style={{ width: "50px", height: "50px", borderRadius: "12px", background: "#F3F4F4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "20px" }}>⎋</div>
              <h3 style={{ color: colors.primary, marginBottom: "6px", fontSize: "18px", fontWeight: 600 }}>Confirm Logout</h3>
              <p style={{ fontSize: "13.5px", color: colors.textSecondary, marginBottom: "24px", lineHeight: "1.6" }}>You are about to logout from the Alumni Portal.</p>
              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => setShowLogout(false)} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "1px solid #E5E7EB", background: "#fff", cursor: "pointer" }}>Cancel</button>
                <button onClick={() => { localStorage.clear(); navigate("/login"); }} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "none", background: colors.secondary, color: "#fff", fontWeight: 600, cursor: "pointer" }}>Logout</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER */}
      <header style={{ background: colors.primary, borderBottom: "1px solid #0a2535", position: "sticky", top: 0, zIndex: 1000 }}>
        <div style={{ height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 40px" }}>
          <img src={logo} alt="GradLink" style={{ height: "42px", objectFit: "contain", cursor: "pointer" }} onClick={() => navigate("/alumni-dashboard")} />
          <div style={{ display: "flex", alignItems: "center", gap: "28px", fontSize: "14px", fontWeight: 500 }}>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <span key={item.path} onClick={() => navigate(item.path)}
                  style={{ cursor: "pointer", color: isActive ? colors.accent : "#E2E8F0", fontWeight: isActive ? 600 : 500, borderBottom: isActive ? `2px solid ${colors.accent}` : "2px solid transparent", paddingBottom: "4px", transition: "all 0.2s ease" }}>
                  {item.label}
                </span>
              );
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "20px", color: "#E2E8F0" }}>
            <Badge badgeContent={notifCount || 0} color="error">
              <NotificationsNoneIcon style={{ color: "#E2E8F0", fontSize: "24px", cursor: "pointer" }} />
            </Badge>
            <ChatBubbleOutlineIcon onClick={() => navigate("/alumni-inbox")} style={{ color: "#E2E8F0", cursor: "pointer", fontSize: "24px" }} />
            <LogoutIcon onClick={() => setShowLogout(true)} style={{ color: "#E2E8F0", cursor: "pointer", fontSize: "24px" }} />
          </div>
        </div>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", flex: 1, overflow: "hidden", height: "calc(100vh - 64px)" }}>

        {/* LEFT: Session List */}
        <div style={{ background: colors.card, borderRight: `1px solid ${colors.border}`, display: "flex", flexDirection: "column", overflowY: "auto" }}>
          <div style={{ padding: "16px 20px", borderBottom: `1px solid ${colors.border}` }}>
            <h3 style={{ margin: 0, color: colors.primary, fontSize: "16px" }}>My Sessions</h3>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: colors.textSecondary }}>{sessions.length} scheduled · {sessions.filter(s => s.status === "Completed").length} completed</p>
          </div>

          {/* Scheduled sessions */}
          {sessions.length === 0 && requestsWithNoSession.length === 0 && (
            <p style={{ padding: "20px", color: colors.textSecondary, fontSize: "13px", textAlign: "center" }}>No sessions yet. Students will schedule sessions once you accept their request.</p>
          )}

          {sessions.map((sess) => {
            const student = getStudentForSession(sess);
            const req = getReqForSession(sess);
            const isSelected = selectedSession?.id === sess.id;
            return (
              <div key={sess.id} onClick={() => setSelectedSession(sess)}
                style={{ padding: "14px 20px", cursor: "pointer", borderBottom: `1px solid ${colors.border}`, background: isSelected ? "#EFF6FF" : colors.card, borderLeft: isSelected ? `3px solid ${colors.secondary}` : "3px solid transparent" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: "14px", color: colors.primary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {student?.name || `Student #${sess.studentId}`}
                    </p>
                    <p style={{ margin: "2px 0 0", fontSize: "12px", color: colors.textSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {sess.topic || req?.topic || "Mentorship Session"}
                    </p>
                    <p style={{ margin: "4px 0 0", fontSize: "11px", color: "#8B5CF6" }}>
                      📅 {new Date(sess.scheduledAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  </div>
                  <span style={{ fontSize: "10px", fontWeight: 700, padding: "3px 8px", borderRadius: "20px", background: statusColor(sess.status) + "20", color: statusColor(sess.status), flexShrink: 0, marginLeft: "8px" }}>
                    {sess.status}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Accepted requests with no session scheduled yet */}
          {requestsWithNoSession.length > 0 && (
            <>
              <div style={{ padding: "10px 20px 6px", background: "#F9FAFB", borderTop: `1px solid ${colors.border}` }}>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 700, color: colors.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px" }}>Awaiting Schedule</p>
              </div>
              {requestsWithNoSession.map((req) => {
                const student = studentMap[req.studentId];
                return (
                  <div key={`req-${req.id}`} style={{ padding: "14px 20px", borderBottom: `1px solid ${colors.border}`, background: "#FAFAFA" }}>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: "14px", color: colors.primary }}>{student?.name || `Student #${req.studentId}`}</p>
                    <p style={{ margin: "2px 0 0", fontSize: "12px", color: colors.textSecondary }}>{req.topic}</p>
                    <p style={{ margin: "4px 0 0", fontSize: "11px", color: "#F59E0B", fontStyle: "italic" }}>⏳ Student hasn't scheduled yet</p>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* RIGHT: Session Detail */}
        {!selectedSession ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: colors.textSecondary, gap: "12px" }}>
            <div style={{ fontSize: "52px" }}>🎓</div>
            <p style={{ fontSize: "16px", fontWeight: 600, color: colors.primary }}>Select a session to manage</p>
            <p style={{ fontSize: "13px" }}>Choose from your scheduled sessions on the left</p>
          </div>
        ) : (() => {
          const student = getStudentForSession(selectedSession);
          const req = getReqForSession(selectedSession);
          return (
            <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>

              {/* Session Header */}
              <div style={{ padding: "16px 28px", background: colors.card, borderBottom: `1px solid ${colors.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h2 style={{ margin: 0, color: colors.primary, fontSize: "18px" }}>{selectedSession.topic || req?.topic || "Mentorship Session"}</h2>
                  <p style={{ margin: "4px 0 0", fontSize: "13px", color: colors.textSecondary }}>
                    with <strong>{student?.name || "Student"}</strong>
                    {student?.department && ` · ${student.department}`}
                    {student?.year && ` · Year ${student.year}`}
                  </p>
                </div>
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <span style={{ fontSize: "12px", fontWeight: 700, padding: "5px 14px", borderRadius: "20px", background: statusColor(selectedSession.status) + "20", color: statusColor(selectedSession.status) }}>
                    {selectedSession.status}
                  </span>
                  {selectedSession.meetLink && (
                    <a href={selectedSession.meetLink} target="_blank" rel="noreferrer"
                      style={{ padding: "8px 16px", background: "#10B981", color: "#fff", borderRadius: "8px", textDecoration: "none", fontWeight: 600, fontSize: "13px" }}>
                      🔗 Join Meeting
                    </a>
                  )}
                </div>
              </div>

              {/* Session Info Bar */}
              <div style={{ padding: "12px 28px", background: "#F8FAFC", borderBottom: `1px solid ${colors.border}`, display: "flex", gap: "32px", flexWrap: "wrap" }}>
                <div>
                  <p style={{ margin: 0, fontSize: "11px", color: colors.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px" }}>Scheduled</p>
                  <p style={{ margin: "2px 0 0", fontSize: "13px", fontWeight: 600, color: colors.primary }}>
                    📅 {new Date(selectedSession.scheduledAt).toLocaleString([], { dateStyle: "full", timeStyle: "short" })}
                  </p>
                </div>
                {selectedSession.agenda && (
                  <div>
                    <p style={{ margin: 0, fontSize: "11px", color: colors.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px" }}>Agenda</p>
                    <p style={{ margin: "2px 0 0", fontSize: "13px", fontWeight: 600, color: colors.primary }}>{selectedSession.agenda}</p>
                  </div>
                )}
                {student?.skills && (
                  <div>
                    <p style={{ margin: 0, fontSize: "11px", color: colors.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px" }}>Student Skills</p>
                    <p style={{ margin: "2px 0 0", fontSize: "13px", fontWeight: 600, color: colors.accent }}>{student.skills}</p>
                  </div>
                )}
              </div>

              {/* Main Content: Chat + Notes side by side */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", flex: 1, overflow: "hidden" }}>

                {/* CHAT */}
                <div style={{ display: "flex", flexDirection: "column", borderRight: `1px solid ${colors.border}`, overflow: "hidden" }}>
                  <div style={{ padding: "12px 20px", borderBottom: `1px solid ${colors.border}`, background: colors.card }}>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: "14px", color: colors.primary }}>💬 Session Chat</p>
                    <p style={{ margin: 0, fontSize: "12px", color: colors.textSecondary }}>Chat with {student?.name || "student"} about this session</p>
                  </div>
                  <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px", display: "flex", flexDirection: "column", gap: "10px", background: colors.bg }}>
                    {messages.length === 0 ? (
                      <p style={{ textAlign: "center", color: colors.textSecondary, fontSize: "13px", marginTop: "40px" }}>No messages yet. Start the conversation! 👋</p>
                    ) : messages.map((msg) => {
                      const isAlumni = msg.senderType === "Alumni";
                      return (
                        <div key={msg.id} style={{ display: "flex", justifyContent: isAlumni ? "flex-end" : "flex-start" }}>
                          <div style={{ maxWidth: "70%", padding: "10px 14px", borderRadius: isAlumni ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: isAlumni ? colors.secondary : colors.card, color: isAlumni ? "#fff" : colors.textPrimary, boxShadow: "0 1px 4px rgba(0,0,0,0.08)", fontSize: "14px", lineHeight: "1.5" }}>
                            <p style={{ margin: 0 }}>{msg.message}</p>
                            <p style={{ margin: "4px 0 0", fontSize: "11px", opacity: 0.7, textAlign: "right" }}>
                              {new Date(msg.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                  <div style={{ padding: "12px 20px", background: colors.card, borderTop: `1px solid ${colors.border}`, display: "flex", gap: "10px", alignItems: "flex-end" }}>
                    <textarea rows={1} value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={handleKeyDown}
                      placeholder={`Message ${student?.name || "student"}...`}
                      style={{ flex: 1, padding: "10px 14px", borderRadius: "10px", border: `1px solid ${colors.border}`, fontSize: "14px", resize: "none", outline: "none", fontFamily: "Segoe UI, sans-serif", lineHeight: "1.5", background: colors.bg, color: colors.textPrimary }} />
                    <button onClick={sendMessage} disabled={!chatInput.trim()}
                      style={{ padding: "10px 16px", background: chatInput.trim() ? colors.secondary : "#E5E7EB", color: chatInput.trim() ? "#fff" : "#9CA3AF", border: "none", borderRadius: "10px", cursor: chatInput.trim() ? "pointer" : "not-allowed", display: "flex", alignItems: "center", gap: "6px", fontWeight: 600, fontSize: "14px" }}>
                      <FiSend size={16} /> Send
                    </button>
                  </div>
                </div>

                {/* NOTES + ACTIONS */}
                <div style={{ display: "flex", flexDirection: "column", overflowY: "auto", background: colors.card }}>
                  <div style={{ padding: "16px 20px", borderBottom: `1px solid ${colors.border}` }}>
                    <p style={{ margin: 0, fontWeight: 600, fontSize: "14px", color: colors.primary }}>📝 Session Notes</p>
                    <p style={{ margin: "2px 0 0", fontSize: "12px", color: colors.textSecondary }}>Write guidance, resources, or action items</p>
                  </div>
                  <div style={{ padding: "16px 20px", flex: 1 }}>
                    <textarea
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      placeholder="Write important guidance, resources, links, or action items for the student..."
                      style={{ width: "100%", minHeight: "180px", padding: "12px", borderRadius: "8px", border: `1px solid ${colors.border}`, fontSize: "13px", resize: "vertical", outline: "none", fontFamily: "Segoe UI, sans-serif", lineHeight: "1.6", boxSizing: "border-box", background: colors.bg, color: colors.textPrimary }}
                    />
                    <button onClick={saveNotes}
                      style={{ marginTop: "10px", width: "100%", padding: "9px", background: "#F1F5F9", border: `1px solid ${colors.border}`, borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "13px", color: colors.primary }}>
                      💾 Save Notes
                    </button>
                  </div>

                  {/* ACTIONS */}
                  <div style={{ padding: "16px 20px", borderTop: `1px solid ${colors.border}`, display: "flex", flexDirection: "column", gap: "10px" }}>
                    {!completed ? (
                      <button onClick={handleComplete} disabled={completing}
                        style={{ padding: "11px", background: completing ? "#9CA3AF" : "#10B981", color: "#fff", border: "none", borderRadius: "8px", cursor: completing ? "not-allowed" : "pointer", fontWeight: 700, fontSize: "14px" }}>
                        {completing ? "Completing..." : "✓ Mark Session Complete"}
                      </button>
                    ) : (
                      <div style={{ padding: "12px", background: "#DCFCE7", borderRadius: "8px", textAlign: "center" }}>
                        <p style={{ margin: 0, fontWeight: 700, color: "#16a34a", fontSize: "14px" }}>✅ Session Completed!</p>
                      </div>
                    )}
                    <button onClick={downloadSummary}
                      style={{ padding: "10px", background: colors.secondary, color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "13px" }}>
                      ⬇ Download Session Summary
                    </button>
                    <button onClick={() => navigate(`/alumni-inbox?connectWith=${selectedSession.studentId}&role=Student`)}
                      style={{ padding: "10px", background: "#F1F5F9", border: `1px solid ${colors.border}`, borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "13px", color: colors.primary }}>
                      💬 Open Full Inbox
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
