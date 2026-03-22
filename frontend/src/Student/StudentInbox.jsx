import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch, FiSend } from "react-icons/fi";
import StudentHeader from "./StudentHeader";

const StudentInbox = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const messagesEndRef = useRef(null);

  const student = JSON.parse(localStorage.getItem("user") || "{}");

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

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch("http://localhost:8080/api/chat/staff-users")
      .then((r) => r.json())
      .then(setUsers)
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
    fetch(`http://localhost:8080/api/chat/faculty-conversation?facultyId=${selectedUser.id}&userId=${student.id}&userRole=Student`)
      .then((r) => r.json())
      .then(setMessages)
      .catch(console.error);
  };

  const sendMessage = async () => {
    if (!input.trim() || !selectedUser) return;
    await fetch("http://localhost:8080/api/chat/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        facultyId: selectedUser.id,
        userId: student.id,
        userRole: "Student",
        message: input.trim(),
        senderType: "Student",
      }),
    });
    setInput("");
    fetchMessages();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ height: "100vh", background: colors.bg, display: "flex", flexDirection: "column", fontFamily: "Segoe UI, sans-serif" }}>

      <StudentHeader notificationCount={0} />

      {/* Chat Layout */}
      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", flex: 1, overflow: "hidden" }}>

        {/* LEFT: User List */}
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
              return (
                <div key={`${u.role}-${u.id}`} onClick={() => setSelectedUser(u)}
                  style={{ padding: "14px 16px", cursor: "pointer", borderBottom: `1px solid ${colors.border}`, background: isSelected ? "#EFF6FF" : colors.card, borderLeft: isSelected ? `3px solid ${colors.secondary}` : "3px solid transparent" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ width: "38px", height: "38px", borderRadius: "50%", background: `${colors.secondary}20`, color: colors.secondary, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "15px", flexShrink: 0 }}>
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ margin: 0, fontWeight: "600", fontSize: "14px", color: colors.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{u.name}</p>
                      <p style={{ margin: 0, fontSize: "12px", color: colors.textSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{u.email}</p>
                    </div>
                    <span style={{ marginLeft: "auto", padding: "2px 8px", borderRadius: "10px", fontSize: "11px", fontWeight: "600", background: `${colors.secondary}20`, color: colors.secondary, flexShrink: 0 }}>{u.role}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Chat Window */}
        <div style={{ display: "flex", flexDirection: "column", background: colors.bg }}>
          {!selectedUser ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: colors.textSecondary }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>💬</div>
              <p style={{ fontSize: "16px", fontWeight: "500" }}>Select a user to start chatting</p>
              <p style={{ fontSize: "13px" }}>Choose from Faculty on the left</p>
            </div>
          ) : (
            <>
              <div style={{ padding: "14px 20px", background: colors.card, borderBottom: `1px solid ${colors.border}`, display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: `${colors.secondary}20`, color: colors.secondary, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "16px" }}>
                  {selectedUser.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p style={{ margin: 0, fontWeight: "600", fontSize: "15px", color: colors.textPrimary }}>{selectedUser.name}</p>
                  <p style={{ margin: 0, fontSize: "12px", color: colors.textSecondary }}>{selectedUser.email} · {selectedUser.role}</p>
                </div>
              </div>

              <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                {messages.length === 0 ? (
                  <p style={{ textAlign: "center", color: colors.textSecondary, fontSize: "13px", marginTop: "40px" }}>No messages yet. Say hello! 👋</p>
                ) : messages.map((msg) => {
                  const isStudent = msg.senderType === "Student";
                  return (
                    <div key={msg.id} style={{ display: "flex", justifyContent: isStudent ? "flex-end" : "flex-start" }}>
                      <div style={{ maxWidth: "65%", padding: "10px 14px", borderRadius: isStudent ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: isStudent ? colors.secondary : colors.card, color: isStudent ? "#fff" : colors.textPrimary, boxShadow: "0 1px 4px rgba(0,0,0,0.08)", fontSize: "14px", lineHeight: "1.5" }}>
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

              <div style={{ padding: "14px 20px", background: colors.card, borderTop: `1px solid ${colors.border}`, display: "flex", gap: "10px", alignItems: "flex-end" }}>
                <textarea rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown}
                  placeholder={`Message ${selectedUser.name}...`}
                  style={{ flex: 1, padding: "10px 14px", borderRadius: "10px", border: `1px solid ${colors.border}`, fontSize: "14px", resize: "none", outline: "none", fontFamily: "Segoe UI, sans-serif", lineHeight: "1.5", background: colors.bg, color: colors.textPrimary }} />
                <button onClick={sendMessage} disabled={!input.trim()}
                  style={{ padding: "10px 16px", background: input.trim() ? colors.secondary : "#E5E7EB", color: input.trim() ? "#fff" : "#9CA3AF", border: "none", borderRadius: "10px", cursor: input.trim() ? "pointer" : "not-allowed", display: "flex", alignItems: "center", gap: "6px", fontWeight: "600", fontSize: "14px" }}>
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

export default StudentInbox;
