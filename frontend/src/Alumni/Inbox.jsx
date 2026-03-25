import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiBell, FiSearch, FiSend } from "react-icons/fi";
import { FiSun, FiMoon } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";
import logo from "../assets/gradlink-dark.png";

const AlumniInbox = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme, colors: themeColors, themeError } = useTheme();
  const [showLogout, setShowLogout] = useState(false);

  // read ?connectWith=id from URL
  const connectWithId = new URLSearchParams(location.search).get("connectWith");
  const connectWithRole = new URLSearchParams(location.search).get("role") || "Faculty";

  // Connect requests
  const [pendingRequests, setPendingRequests] = useState([]);
  const [facultyMap, setFacultyMap] = useState({});
  const [studentMap, setStudentMap] = useState({}); // studentId -> student info

  // Accepted conversations
  const [acceptedFaculty, setAcceptedFaculty] = useState([]);
  const [mentorStudents, setMentorStudents] = useState([]); // students with accepted mentorship
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const messagesEndRef = useRef(null);

  const alumni = JSON.parse(localStorage.getItem("user") || "{}");

  // Fetch all faculty for name lookup + accepted mentorship students
  useEffect(() => {
    window.scrollTo(0, 0);
    // Load faculty
    fetch("http://localhost:8080/api/chat/staff-users")
      .then((r) => r.ok ? r.json() : [])
      .then((list) => { if (!Array.isArray(list)) return;
        const map = {};
        list.forEach((f) => { map[f.id] = f; });
        setFacultyMap(map);
        if (connectWithId && connectWithRole === "Faculty") {
          const target = list.find((f) => String(f.id) === String(connectWithId));
          if (target) setSelectedUser({ ...target, chatRole: "Faculty" });
        }
      })
      .catch(console.error);

    // Load accepted mentorship students
    if (!alumni.id) return;
    fetch(`http://localhost:8080/api/mentorship/alumni/${alumni.id}`)
      .then((r) => r.ok ? r.json() : [])
      .then((reqs) => {
        const accepted = Array.isArray(reqs) ? reqs.filter(r => r.status === "Accepted") : [];
        setMentorStudents(accepted);
        // Build student map by fetching student info
        const studentIds = [...new Set(accepted.map(r => r.studentId).filter(Boolean))];
        return Promise.all(studentIds.map(id =>
          fetch(`http://localhost:8080/api/student/${id}`).then(r => r.ok ? r.json() : null)
        ));
      })
      .then((students) => {
        const map = {};
        students.forEach(s => { if (s) map[s.id] = s; });
        setStudentMap(map);
        // Auto-select student if connectWith param is a student
        if (connectWithId && connectWithRole === "Student") {
          const s = students.find(s => s && String(s.id) === String(connectWithId));
          if (s) setSelectedUser({ ...s, chatRole: "Student" });
          else setSelectedUser({ id: Number(connectWithId), name: "Student", email: "", chatRole: "Student" });
        }
      })
      .catch(console.error);
  }, []);

  // Poll pending requests + accepted faculty every 4s
  useEffect(() => {
    if (!alumni.id) return;
    const fetchRequests = () => {
      fetch(`http://localhost:8080/api/connect/pending?alumniId=${alumni.id}`)
        .then((r) => r.ok ? r.json() : [])
        .then(d => setPendingRequests(Array.isArray(d) ? d : []))
        .catch(console.error);

      // Fetch all connect requests to find accepted ones
      fetch(`http://localhost:8080/api/connect/accepted?alumniId=${alumni.id}`)
        .then((r) => r.ok ? r.json() : [])
        .then((list) => { if (!Array.isArray(list)) return;
          setAcceptedFaculty(list.map((r) => r.facultyId));
        })
        .catch(console.error);
    };
    fetchRequests();
    const interval = setInterval(fetchRequests, 4000);
    return () => clearInterval(interval);
  }, [alumni.id]);

  // Poll messages
  useEffect(() => {
    if (!selectedUser) return;
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [selectedUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchMessages = () => {
    if (!selectedUser) return;
    const url = selectedUser.chatRole === "Student"
      ? `http://localhost:8080/api/chat/alumni-conversation?alumniId=${alumni.id}&userId=${selectedUser.id}&userRole=Student`
      : `http://localhost:8080/api/chat/faculty-conversation?facultyId=${selectedUser.id}&userId=${alumni.id}&userRole=Alumni`;
    fetch(url)
      .then((r) => r.ok ? r.json() : [])
      .then(d => setMessages(Array.isArray(d) ? d : []))
      .catch(console.error);
  };

  const handleAccept = (requestId, facultyId) => {
    fetch(`http://localhost:8080/api/connect/${requestId}/accept`, { method: "PATCH" })
      .then((r) => r.ok ? r.json() : null)
      .then(() => {
        setPendingRequests((prev) => prev.filter((r) => r.id !== requestId));
        setAcceptedFaculty((prev) => [...prev, facultyId]);
      })
      .catch(console.error);
  };

  const handleReject = (requestId) => {
    fetch(`http://localhost:8080/api/connect/${requestId}/reject`, { method: "PATCH" })
      .then(() => setPendingRequests((prev) => prev.filter((r) => r.id !== requestId)))
      .catch(console.error);
  };

  const sendMessage = async () => {
    if (!input.trim() || !selectedUser) return;
    const body = selectedUser.chatRole === "Student"
      ? { alumniId: alumni.id, userId: selectedUser.id, userRole: "Student", message: input.trim(), senderType: "Alumni" }
      : { facultyId: selectedUser.id, userId: alumni.id, userRole: "Alumni", message: input.trim(), senderType: "Alumni" };
    await fetch("http://localhost:8080/api/chat/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setInput("");
    fetchMessages();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const acceptedList = acceptedFaculty
    .map((fid) => facultyMap[fid])
    .filter(Boolean)
    .filter((u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    );

  const mentorStudentList = mentorStudents
    .map(req => studentMap[req.studentId])
    .filter(Boolean)
    .filter((u, i, arr) => arr.findIndex(x => x.id === u.id) === i) // dedupe
    .filter((u) => u.name.toLowerCase().includes(search.toLowerCase()));

  const navLinks = [
    { label: "Dashboard", path: "/alumni-dashboard" },
    { label: "Profile", path: "/alumni-profile" },
    { label: "Career", path: "/alumni-career" },
    { label: "Mentorship", path: "/alumni-mentorship" },
    { label: "Posts", path: "/alumni-post" },
    { label: "Directory", path: "/directory" },
    { label: "Inbox", path: "/alumni-inbox" },
  ];

  return (
    <div style={{ height: "100vh", background: themeColors.bg, display: "flex", flexDirection: "column", fontFamily: "Segoe UI, sans-serif" }}>

      {themeError && (
        <div style={{ position: "fixed", bottom: "24px", right: "24px", zIndex: 99999, background: "#EF4444", color: "#fff", padding: "12px 20px", borderRadius: "10px", fontSize: "14px", fontWeight: "500", boxShadow: "0 6px 20px rgba(0,0,0,0.2)" }}>
          ⚠️ {themeError}
        </div>
      )}

      <AnimatePresence>
        {showLogout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.45)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.2 }}
              style={{ background: themeColors.card, padding: "28px 30px", borderRadius: "12px", width: "340px", textAlign: "center", boxShadow: "0 14px 35px rgba(6,30,41,0.15)", border: `1px solid ${themeColors.border}` }}>
              <div style={{ width: "50px", height: "50px", borderRadius: "12px", background: themeColors.bg, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "20px" }}>⎋</div>
              <h3 style={{ color: themeColors.textPrimary, marginBottom: "6px", fontSize: "18px", fontWeight: "600" }}>Confirm Logout</h3>
              <p style={{ fontSize: "13.5px", color: themeColors.textSecondary, marginBottom: "24px", lineHeight: "1.6" }}>You are about to logout from the Alumni Portal.</p>
              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => setShowLogout(false)} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: `1px solid ${themeColors.border}`, background: themeColors.card, color: themeColors.textPrimary, cursor: "pointer" }}>Cancel</button>
                <button onClick={() => navigate("/login")} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "none", backgroundColor: "#1D546D", color: "white", fontWeight: "600", cursor: "pointer" }}>Logout</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header style={{ background: "#041822", borderBottom: "1px solid #0a2535", flexShrink: 0 }}>
        <div style={{ height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 40px" }}>
          <img src={logo} alt="GradLink" style={{ height: "42px", objectFit: "contain", cursor: "pointer" }} onClick={() => navigate("/alumni-dashboard")} />
          <div style={{ display: "flex", alignItems: "center", gap: "28px", fontSize: "14px", fontWeight: 500 }}>
            {navLinks.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <span key={item.path} onClick={() => navigate(item.path)}
                  style={{ cursor: "pointer", color: isActive ? "#5F9598" : "#E2E8F0", fontWeight: isActive ? 600 : 500, borderBottom: isActive ? "2px solid #5F9598" : "2px solid transparent", paddingBottom: "4px", transition: "all 0.2s ease", position: "relative" }}>
                  {item.label}
                  {item.label === "Inbox" && pendingRequests.length > 0 && (
                    <span style={{ position: "absolute", top: "-8px", right: "-10px", background: "#EF4444", color: "#fff", fontSize: "10px", fontWeight: "700", borderRadius: "50%", width: "18px", height: "18px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {pendingRequests.length}
                    </span>
                  )}
                </span>
              );
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <div onClick={toggleTheme} style={{ cursor: "pointer" }}>
              {theme === "light" ? <FiMoon size={22} color="#E2E8F0" /> : <FiSun size={22} color="#E2E8F0" />}
            </div>
            <FiBell size={22} color="#E2E8F0" style={{ cursor: "pointer" }} />
            <span onClick={() => setShowLogout(true)} style={{ cursor: "pointer", color: "#E2E8F0", fontSize: "14px" }}>Logout</span>
          </div>
        </div>
      </header>

      {/* Chat Layout */}
      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", flex: 1, overflow: "hidden" }}>

        {/* LEFT: Requests + Conversation List */}
        <div style={{ background: themeColors.card, borderRight: `1px solid ${themeColors.border}`, display: "flex", flexDirection: "column", overflow: "hidden" }}>

          {/* Pending Requests */}
          {pendingRequests.length > 0 && (
            <div style={{ borderBottom: `1px solid ${themeColors.border}`, flexShrink: 0 }}>
              <p style={{ margin: 0, padding: "10px 16px 6px", fontSize: "12px", fontWeight: "700", color: "#EF4444", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Connect Requests ({pendingRequests.length})
              </p>
              {pendingRequests.map((req) => {
                const f = facultyMap[req.facultyId];
                return (
                  <div key={req.id} style={{ padding: "10px 16px", borderTop: `1px solid ${themeColors.border}`, display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#1D546D20", color: "#1D546D", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "14px", flexShrink: 0 }}>
                      {f ? f.name.charAt(0).toUpperCase() : "?"}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: 0, fontWeight: "600", fontSize: "13px", color: themeColors.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f ? f.name : `Faculty #${req.facultyId}`}</p>
                      <p style={{ margin: 0, fontSize: "11px", color: themeColors.textSecondary }}>wants to connect</p>
                    </div>
                    <button onClick={() => handleAccept(req.id, req.facultyId)}
                      style={{ padding: "4px 10px", borderRadius: "6px", border: "none", background: "#10B981", color: "#fff", fontWeight: "600", fontSize: "12px", cursor: "pointer" }}>✓</button>
                    <button onClick={() => handleReject(req.id)}
                      style={{ padding: "4px 10px", borderRadius: "6px", border: "none", background: "#EF4444", color: "#fff", fontWeight: "600", fontSize: "12px", cursor: "pointer" }}>✕</button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Search + Accepted List */}
          <div style={{ padding: "12px 16px", borderBottom: `1px solid ${themeColors.border}`, flexShrink: 0 }}>
            <h3 style={{ margin: "0 0 10px", color: themeColors.textPrimary, fontSize: "14px" }}>Conversations</h3>
            <div style={{ position: "relative" }}>
              <FiSearch style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: themeColors.textSecondary }} />
              <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)}
                style={{ width: "100%", padding: "8px 8px 8px 34px", borderRadius: "8px", border: `1px solid ${themeColors.border}`, fontSize: "13px", boxSizing: "border-box", background: themeColors.bg, color: themeColors.textPrimary }} />
            </div>
          </div>

          <div style={{ overflowY: "auto", flex: 1 }}>
            {/* Mentorship Students */}
            {mentorStudentList.length > 0 && (
              <>
                <p style={{ margin: 0, padding: "10px 16px 6px", fontSize: "11px", fontWeight: "700", color: "#10B981", textTransform: "uppercase", letterSpacing: "0.5px", background: themeColors.bg }}>My Mentees</p>
                {mentorStudentList.map((u) => {
                  const isSelected = selectedUser?.id === u.id && selectedUser?.chatRole === "Student";
                  return (
                    <div key={`student-${u.id}`} onClick={() => setSelectedUser({ ...u, chatRole: "Student" })}
                      style={{ padding: "12px 16px", cursor: "pointer", borderBottom: `1px solid ${themeColors.border}`, background: isSelected ? (theme === "dark" ? "#1a2a3a" : "#F0FDF4") : themeColors.card, borderLeft: isSelected ? "3px solid #10B981" : "3px solid transparent" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#10B98120", color: "#10B981", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "14px", flexShrink: 0 }}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <p style={{ margin: 0, fontWeight: "600", fontSize: "13px", color: themeColors.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{u.name}</p>
                          <p style={{ margin: 0, fontSize: "11px", color: themeColors.textSecondary }}>Mentee · {u.department || ""}</p>
                        </div>
                        <span style={{ marginLeft: "auto", padding: "2px 7px", borderRadius: "10px", fontSize: "10px", fontWeight: "600", background: "#10B98120", color: "#10B981", flexShrink: 0 }}>Student</span>
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {/* Faculty connections */}
            {acceptedList.length > 0 && (
              <p style={{ margin: 0, padding: "10px 16px 6px", fontSize: "11px", fontWeight: "700", color: "#1D546D", textTransform: "uppercase", letterSpacing: "0.5px", background: themeColors.bg }}>Faculty</p>
            )}
            {acceptedList.length === 0 && mentorStudentList.length === 0 ? (
              <p style={{ padding: "20px", textAlign: "center", color: themeColors.textSecondary, fontSize: "13px" }}>
                {acceptedFaculty.length === 0 ? "No accepted connections yet." : "No results."}
              </p>
            ) : acceptedList.map((u) => {
              const isSelected = selectedUser?.id === u.id && selectedUser?.chatRole !== "Student";
              return (
                <div key={u.id} onClick={() => setSelectedUser({ ...u, chatRole: "Faculty" })}
                  style={{ padding: "14px 16px", cursor: "pointer", borderBottom: `1px solid ${themeColors.border}`, background: isSelected ? (theme === "dark" ? "#1a2a3a" : "#EFF6FF") : themeColors.card, borderLeft: isSelected ? "3px solid #1D546D" : "3px solid transparent" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "38px", height: "38px", borderRadius: "50%", background: "#1D546D20", color: "#1D546D", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "15px", flexShrink: 0 }}>
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ margin: 0, fontWeight: "600", fontSize: "14px", color: themeColors.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{u.name}</p>
                      <p style={{ margin: 0, fontSize: "12px", color: themeColors.textSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{u.email}</p>
                    </div>
                    <span style={{ marginLeft: "auto", padding: "2px 8px", borderRadius: "10px", fontSize: "11px", fontWeight: "600", background: "#1D546D20", color: "#1D546D", flexShrink: 0 }}>Faculty</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Chat Window */}
        <div style={{ display: "flex", flexDirection: "column", background: themeColors.bg }}>
          {!selectedUser ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: themeColors.textSecondary }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>💬</div>
              <p style={{ fontSize: "16px", fontWeight: "500" }}>
                {acceptedFaculty.length === 0 ? "No connections yet" : "Select a conversation"}
              </p>
              <p style={{ fontSize: "13px" }}>
                {acceptedFaculty.length === 0
                  ? "Accept a connect request to start chatting"
                  : "Choose from your accepted connections on the left"}
              </p>
            </div>
          ) : (
            <>
              <div style={{ padding: "14px 20px", background: themeColors.card, borderBottom: `1px solid ${themeColors.border}`, display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: selectedUser.chatRole === "Student" ? "#10B98120" : "#1D546D20", color: selectedUser.chatRole === "Student" ? "#10B981" : "#1D546D", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "16px" }}>
                  {selectedUser.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p style={{ margin: 0, fontWeight: "600", fontSize: "15px", color: themeColors.textPrimary }}>{selectedUser.name}</p>
                  <p style={{ margin: 0, fontSize: "12px", color: themeColors.textSecondary }}>
                    {selectedUser.email || selectedUser.department || ""} · {selectedUser.chatRole === "Student" ? "Mentee" : "Faculty"}
                  </p>
                </div>
              </div>

              <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                {messages.length === 0 ? (
                  <p style={{ textAlign: "center", color: themeColors.textSecondary, fontSize: "13px", marginTop: "40px" }}>No messages yet. Say hello! 👋</p>
                ) : messages.map((msg) => {
                  const isAlumni = msg.senderType === "Alumni";
                  return (
                    <div key={msg.id} style={{ display: "flex", justifyContent: isAlumni ? "flex-end" : "flex-start" }}>
                      <div style={{ maxWidth: "65%", padding: "10px 14px", borderRadius: isAlumni ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: isAlumni ? "#1D546D" : themeColors.card, color: isAlumni ? "#fff" : themeColors.textPrimary, boxShadow: "0 1px 4px rgba(0,0,0,0.08)", fontSize: "14px", lineHeight: "1.5" }}>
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

              <div style={{ padding: "14px 20px", background: themeColors.card, borderTop: `1px solid ${themeColors.border}`, display: "flex", gap: "10px", alignItems: "flex-end" }}>
                <textarea rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown}
                  placeholder={`Message ${selectedUser.name}...`}
                  style={{ flex: 1, padding: "10px 14px", borderRadius: "10px", border: `1px solid ${themeColors.border}`, fontSize: "14px", resize: "none", outline: "none", fontFamily: "Segoe UI, sans-serif", lineHeight: "1.5", background: themeColors.bg, color: themeColors.textPrimary }} />
                <button onClick={sendMessage} disabled={!input.trim()}
                  style={{ padding: "10px 16px", background: input.trim() ? "#1D546D" : "#E5E7EB", color: input.trim() ? "#fff" : "#9CA3AF", border: "none", borderRadius: "10px", cursor: input.trim() ? "pointer" : "not-allowed", display: "flex", alignItems: "center", gap: "6px", fontWeight: "600", fontSize: "14px" }}>
                  <FiSend size={16} /> Send
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AlumniInbox;
