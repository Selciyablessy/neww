import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FiSearch, FiSend } from "react-icons/fi";
import StudentHeader from "./StudentHeader";
import useUnreadMessages from "../hooks/useUnreadMessages";

const StudentInbox = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const selectedUserRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const messagesEndRef = useRef(null);

  const student = JSON.parse(localStorage.getItem("user") || "{}");
  const { perUserUnread, markConversationRead } = useUnreadMessages(student.id, "Student");

  const colors = {
    primary: "#041822",
    secondary: "#1D546D",
    accent: "#5F9598",
    bg: "#F3F4F4",
    card: "#FFFFFF",
    border: "#E5E7EB",
    textPrimary: "#1E293B",
    textSecondary: "#6B7280",
  };

  useEffect(() => { selectedUserRef.current = selectedUser; }, [selectedUser]);

  useEffect(() => {
    if (selectedUser) markConversationRead(selectedUser.id, selectedUser.role);
  }, [selectedUser]);

  useEffect(() => {
    window.scrollTo(0, 0);
    // Load faculty (staff) + any assigned alumni mentor
    const params = new URLSearchParams(location.search);
    const mentorId = params.get("mentorId");
    const mentorName = params.get("mentorName");

    fetch("http://localhost:8080/api/chat/staff-users")
      .then((r) => r.ok ? r.json() : [])
      .then(d => {
        const list = Array.isArray(d) ? d : [];
        // If coming from MyMentorship with a mentor, add alumni to list if not already there
        if (mentorId) {
          const alreadyIn = list.find(u => u.id === Number(mentorId) && u.role === "Alumni");
          if (!alreadyIn) {
            list.unshift({ id: Number(mentorId), name: mentorName || "Alumni Mentor", email: "", role: "Alumni" });
          }
        }
        setUsers(list);
        // Auto-select mentor if mentorId param present
        if (mentorId) {
          const mentor = list.find(u => u.id === Number(mentorId) && u.role === "Alumni") ||
                         { id: Number(mentorId), name: mentorName || "Alumni Mentor", email: "", role: "Alumni" };
          setSelectedUser(mentor);
        }
      })
      .catch(console.error);
  }, []);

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
    const u = selectedUserRef.current;
    if (!u) return;
    const url = u.role === "Alumni"
      ? `http://localhost:8080/api/chat/alumni-conversation?alumniId=${u.id}&userId=${student.id}&userRole=Student`
      : `http://localhost:8080/api/chat/faculty-conversation?facultyId=${u.id}&userId=${student.id}&userRole=Student`;
    fetch(url)
      .then((r) => r.ok ? r.json() : [])
      .then(d => setMessages(Array.isArray(d) ? d : []))
      .catch(console.error);
  };

  const sendMessage = async () => {
    const u = selectedUserRef.current;
    if (!input.trim() || !u) return;
    const text = input.trim();
    setInput("");
    const optimistic = { id: `opt-${Date.now()}`, message: text, senderType: "Student", sentAt: new Date().toISOString() };
    setMessages(prev => [...prev, optimistic]);
    const body = u.role === "Alumni"
      ? { alumniId: u.id, userId: student.id, userRole: "Student", message: text, senderType: "Student" }
      : { facultyId: u.id, userId: student.id, userRole: "Student", message: text, senderType: "Student" };
    try {
      await fetch("http://localhost:8080/api/chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      fetchMessages();
    } catch (err) {
      console.error(err);
      setMessages(prev => prev.filter(m => m.id !== optimistic.id));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    (u.email && u.email.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ height: "100vh", background: colors.bg, display: "flex", flexDirection: "column", fontFamily: "Segoe UI, sans-serif" }}>

      <StudentHeader notificationCount={0} />

      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", flex: 1, overflow: "hidden" }}>

        <div style={{ background: colors.card, borderRight: `1px solid ${colors.border}`, display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "16px", borderBottom: `1px solid ${colors.border}` }}>
            <h3 style={{ margin: "0 0 12px", color: colors.textPrimary, fontSize: "15px" }}>Conversations</h3>
            <div style={{ position: "relative" }}>
              <FiSearch style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: colors.textSecondary }} />
              <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)}
                style={{ width: "100%", padding: "8px 8px 8px 34px", borderRadius: "8px", border: `1px solid ${colors.border}`, fontSize: "13px", boxSizing: "border-box", background: colors.bg, color: colors.textPrimary }} />
            </div>
          </div>

          <div style={{ overflowY: "auto", flex: 1 }}>
            {filteredUsers.length === 0 ? (
              <p style={{ padding: "20px", textAlign: "center", color: colors.textSecondary, fontSize: "13px" }}>No users found.</p>
            ) : filteredUsers.map((u) => {
              const isSelected = selectedUser?.id === u.id && selectedUser?.role === u.role;
              const roleColor = u.role === "Alumni" ? "#10B981" : colors.secondary;
              const unread = perUserUnread[`${u.role}-${u.id}`] || 0;
              return (
                <div key={`${u.role}-${u.id}`} onClick={() => setSelectedUser(u)}
                  style={{ padding: "10px 16px", cursor: "pointer", borderBottom: `1px solid ${colors.border}`, background: isSelected ? "#EFF6FF" : unread > 0 ? "#F0FDF4" : colors.card, borderLeft: isSelected ? `3px solid ${colors.secondary}` : unread > 0 ? "3px solid #25D366" : "3px solid transparent" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ position: "relative", flexShrink: 0 }}>
                      <div style={{ width: "42px", height: "42px", borderRadius: "50%", background: `${roleColor}20`, color: roleColor, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "16px" }}>
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      {unread > 0 && (
                        <span style={{ position: "absolute", top: "-3px", right: "-3px", minWidth: "18px", height: "18px", borderRadius: "9px", background: "#25D366", color: "#fff", fontSize: "10px", fontWeight: "800", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px", boxShadow: `0 0 0 2px ${colors.card}` }}>
                          {unread > 99 ? "99+" : unread}
                        </span>
                      )}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p style={{ margin: 0, fontWeight: unread > 0 ? "700" : "600", fontSize: "14px", color: colors.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{u.name}</p>
                      <p style={{ margin: 0, fontSize: "12px", color: unread > 0 ? "#25D366" : colors.textSecondary, fontWeight: unread > 0 ? "600" : "400", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {unread > 0 ? `${unread} new message${unread > 1 ? "s" : ""}` : (u.email || u.role)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", background: colors.bg }}>
          {!selectedUser ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: colors.textSecondary }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>💬</div>
              <p style={{ fontSize: "16px", fontWeight: "500" }}>Select a user to start chatting</p>
              <p style={{ fontSize: "13px" }}>Choose Faculty or your Alumni Mentor on the left</p>
            </div>
          ) : (
            <>
              <div style={{ padding: "14px 20px", background: colors.card, borderBottom: `1px solid ${colors.border}`, display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: `${colors.secondary}20`, color: colors.secondary, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "16px" }}>
                  {selectedUser.name.charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: "600", fontSize: "15px", color: colors.textPrimary }}>{selectedUser.name}</p>
                  <p style={{ margin: 0, fontSize: "12px", color: colors.textSecondary }}>{selectedUser.email || selectedUser.role} · {selectedUser.role}</p>
                </div>
                {(() => { const c = perUserUnread[`${selectedUser.role}-${selectedUser.id}`] || 0; return c > 0 ? <span style={{ background: "#EF4444", color: "#fff", fontSize: "11px", fontWeight: "700", borderRadius: "12px", padding: "3px 10px" }}>{c} unread</span> : null; })()}
              </div>

              <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                {messages.length === 0 ? (
                  <p style={{ textAlign: "center", color: colors.textSecondary, fontSize: "13px", marginTop: "40px" }}>No messages yet. Say hello! 👋</p>
                ) : (() => {
                  const unreadCount = perUserUnread[`${selectedUser.role}-${selectedUser.id}`] || 0;
                  const firstUnreadIdx = unreadCount > 0 ? messages.length - unreadCount : -1;
                  return messages.map((msg, idx) => {
                    const isStudent = msg.senderType === "Student";
                    const isRead = msg.read;
                    return (
                      <React.Fragment key={msg.id}>
                        {idx === firstUnreadIdx && (
                          <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "4px 0" }}>
                            <div style={{ flex: 1, height: 1, background: "#EF4444", opacity: 0.4 }} />
                            <span style={{ fontSize: 11, fontWeight: 700, color: "#EF4444", whiteSpace: "nowrap" }}>{unreadCount} unread message{unreadCount > 1 ? "s" : ""}</span>
                            <div style={{ flex: 1, height: 1, background: "#EF4444", opacity: 0.4 }} />
                          </div>
                        )}
                        <div style={{ display: "flex", justifyContent: isStudent ? "flex-end" : "flex-start" }}>
                          <div style={{ maxWidth: "65%", padding: "10px 14px", borderRadius: isStudent ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: isStudent ? colors.secondary : colors.card, color: isStudent ? "#fff" : colors.textPrimary, boxShadow: "0 1px 4px rgba(0,0,0,0.08)", fontSize: "14px", lineHeight: "1.5" }}>
                            <p style={{ margin: 0 }}>{msg.message}</p>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 4, marginTop: 4 }}>
                              <span style={{ fontSize: "11px", opacity: 0.7 }}>{new Date(msg.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                              {isStudent && (
                                <span style={{ fontSize: 12, color: isRead ? "#60CFFF" : "rgba(255,255,255,0.5)" }} title={isRead ? "Seen" : "Sent"}>
                                  {isRead ? "✓✓" : "✓"}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  });
                })()}
                <div ref={messagesEndRef} />
              </div>

              <div style={{ padding: "14px 20px", background: colors.card, borderTop: `1px solid ${colors.border}`, display: "flex", gap: "10px", alignItems: "flex-end" }}>
                <textarea rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown}
                  placeholder={`Message ${selectedUser.name}...`}
                  style={{ flex: 1, padding: "10px 14px", borderRadius: "10px", border: `1px solid ${colors.border}`, fontSize: "14px", resize: "none", outline: "none", fontFamily: "Segoe UI, sans-serif", lineHeight: "1.5", background: colors.bg, color: colors.textPrimary }} />
                <button onClick={sendMessage} disabled={!input.trim()}
                  style={{ width: "44px", height: "44px", borderRadius: "50%", background: input.trim() ? "#1D546D" : "#E5E7EB", border: "none", cursor: input.trim() ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background 0.2s" }}>
                  <FiSend size={18} color={input.trim() ? "#fff" : "#9CA3AF"} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentInbox;
