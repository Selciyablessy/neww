import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch, FiSend } from "react-icons/fi";
import useUnreadMessages from "../hooks/useUnreadMessages";
import useWebSocketNotifications from "../hooks/useWebSocketNotifications";
import AdminHeader from "./AdminHeader";

const AdminInbox = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const selectedUserRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("All");
  const messagesEndRef = useRef(null);
  const [contextMenu, setContextMenu] = useState(null);

  const admin = JSON.parse(localStorage.getItem("user") || "{}");
  const { perUserUnread, markConversationRead } = useUnreadMessages(admin.id, "Admin");
  useWebSocketNotifications(admin.id, "Admin");

  const colors = {
    primary: "#0F0E0E",
    secondary: "#1D546D",
    accent: "#5F9598",
    bg: "#F4F7FA",
    textLight: "#6B7280",
    border: "#E5E7EB",
  };

  const roleColor = (role) => {
    switch (role) {
      case "Alumni":  return { bg: "#3B82F620", color: "#3B82F6" };
      case "Faculty": return { bg: "#8B5CF620", color: "#8B5CF6" };
      case "Student": return { bg: "#10B98120", color: "#10B981" };
      default:        return { bg: "#E5E7EB",   color: "#6B7280" };
    }
  };

  useEffect(() => { selectedUserRef.current = selectedUser; }, [selectedUser]);

  // Mark conversation read when user is selected
  useEffect(() => {
    if (selectedUser) markConversationRead(selectedUser.id, selectedUser.role);
  }, [selectedUser]);

  useEffect(() => {
    fetch("http://localhost:8080/api/chat/users")
      .then((r) => r.ok ? r.json() : [])
      .then(d => setUsers(Array.isArray(d) ? d : []))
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
    fetch(`http://localhost:8080/api/chat/conversation?adminId=${admin.id}&userId=${u.id}&userRole=${u.role}`)
      .then((r) => r.ok ? r.json() : [])
      .then(d => setMessages(Array.isArray(d) ? d : []))
      .catch(console.error);
  };

  const sendMessage = async () => {
    const u = selectedUserRef.current;
    if (!input.trim() || !u) return;
    const text = input.trim();
    setInput("");
    const optimistic = { id: `opt-${Date.now()}`, message: text, senderType: "Admin", sentAt: new Date().toISOString() };
    setMessages(prev => [...prev, optimistic]);
    try {
      await fetch("http://localhost:8080/api/chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: admin.id,
          userId: u.id,
          userRole: u.role,
          message: text,
          senderType: "Admin",
        }),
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

  const handleContextMenu = (e, msgId) => {
    e.preventDefault();
    setContextMenu({ msgId, x: e.clientX, y: e.clientY });
  };

  const unsendMessage = async () => {
    if (!contextMenu) return;
    try {
      await fetch(`http://localhost:8080/api/chat/${contextMenu.msgId}`, { method: "DELETE" });
      setMessages((prev) => prev.filter((m) => m.id !== contextMenu.msgId));
    } catch (_) {}
    setContextMenu(null);
  };

  const filteredUsers = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === "All" || u.role === filterRole;
    return matchSearch && matchRole;
  });

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "Segoe UI, sans-serif" }}
      onClick={() => contextMenu && setContextMenu(null)}>
      <AdminHeader />

      {/* Context Menu */}
      {contextMenu && (
        <div style={{ position: "fixed", top: contextMenu.y, left: contextMenu.x, zIndex: 99999, background: "#fff", borderRadius: "10px", boxShadow: "0 8px 24px rgba(0,0,0,0.15)", border: "1px solid #E2E8F0", minWidth: "170px", overflow: "hidden" }}
          onClick={(e) => e.stopPropagation()}>
          <div style={{ padding: "6px 0" }}>
            <button onClick={unsendMessage}
              style={{ width: "100%", padding: "10px 16px", border: "none", background: "none", textAlign: "left", cursor: "pointer", fontSize: "14px", color: "#EF4444", fontWeight: "600", display: "flex", alignItems: "center", gap: "10px" }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#FEF2F2"}
              onMouseLeave={(e) => e.currentTarget.style.background = "none"}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/>
              </svg>
              Unsend
            </button>
            <div style={{ height: "1px", background: "#F1F5F9", margin: "2px 0" }} />
            <button onClick={() => setContextMenu(null)}
              style={{ width: "100%", padding: "10px 16px", border: "none", background: "none", textAlign: "left", cursor: "pointer", fontSize: "14px", color: "#64748B", display: "flex", alignItems: "center", gap: "10px" }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#F8FAFC"}
              onMouseLeave={(e) => e.currentTarget.style.background = "none"}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Chat Layout */}
      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", height: "calc(100vh - 64px)" }}>

        {/* LEFT: User List */}
        <div style={{ background: "#fff", borderRight: `1px solid ${colors.border}`, display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "16px", borderBottom: `1px solid ${colors.border}` }}>
            <h3 style={{ margin: "0 0 12px", color: colors.primary, fontSize: "15px" }}>Conversations</h3>

            {/* Search */}
            <div style={{ position: "relative", marginBottom: "10px" }}>
              <FiSearch style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: colors.textLight }} />
              <input type="text" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)}
                style={{ width: "100%", padding: "8px 8px 8px 34px", borderRadius: "8px", border: `1px solid ${colors.border}`, fontSize: "13px", boxSizing: "border-box" }} />
            </div>

            {/* Role Filter */}
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {["All", "Alumni", "Faculty", "Student"].map((r) => (
                <button key={r} onClick={() => setFilterRole(r)}
                  style={{ padding: "4px 12px", borderRadius: "20px", border: `1px solid ${colors.border}`, cursor: "pointer", fontSize: "12px", fontWeight: "500",
                    background: filterRole === r ? colors.secondary : "#fff",
                    color: filterRole === r ? "#fff" : colors.textLight }}>
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* User Items */}
          <div style={{ overflowY: "auto", flex: 1 }}>
            {filteredUsers.length === 0 ? (
              <p style={{ padding: "20px", textAlign: "center", color: colors.textLight, fontSize: "13px" }}>No users found.</p>
            ) : filteredUsers.map((u) => {
              const rc = roleColor(u.role);
              const isSelected = selectedUser?.id === u.id && selectedUser?.role === u.role;
              const unread = perUserUnread[`${u.role}-${u.id}`] || 0;
              return (
                <div key={`${u.role}-${u.id}`} onClick={() => setSelectedUser(u)}
                  style={{ padding: "10px 16px", cursor: "pointer", borderBottom: `1px solid ${colors.border}`,
                    background: isSelected ? "#EFF6FF" : unread > 0 ? "#F0FDF4" : "#fff",
                    borderLeft: isSelected ? `3px solid ${colors.secondary}` : unread > 0 ? "3px solid #25D366" : "3px solid transparent" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ position: "relative", flexShrink: 0 }}>
                      <div style={{ width: "42px", height: "42px", borderRadius: "50%", background: rc.bg, color: rc.color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "16px" }}>
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      {unread > 0 && (
                        <span style={{ position: "absolute", top: "-3px", right: "-3px", minWidth: "18px", height: "18px", borderRadius: "9px", background: "#25D366", color: "#fff", fontSize: "10px", fontWeight: "800", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px", boxShadow: "0 0 0 2px #fff" }}>
                          {unread > 99 ? "99+" : unread}
                        </span>
                      )}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p style={{ margin: 0, fontWeight: unread > 0 ? "700" : "600", fontSize: "14px", color: colors.primary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{u.name}</p>
                      <p style={{ margin: 0, fontSize: "12px", color: unread > 0 ? "#25D366" : colors.textLight, fontWeight: unread > 0 ? "600" : "400", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {unread > 0 ? `${unread} new message${unread > 1 ? "s" : ""}` : u.email}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Chat Window */}
        <div style={{ display: "flex", flexDirection: "column", background: "#F8FAFC" }}>
          {!selectedUser ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: colors.textLight }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>💬</div>
              <p style={{ fontSize: "16px", fontWeight: "500" }}>Select a user to start chatting</p>
              <p style={{ fontSize: "13px" }}>Choose from Alumni, Faculty, or Students on the left</p>
            </div>
          ) : (
            <>
              {/* Chat Header with unread count */}
              <div style={{ padding: "14px 20px", background: "#fff", borderBottom: `1px solid ${colors.border}`, display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: roleColor(selectedUser.role).bg, color: roleColor(selectedUser.role).color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "16px" }}>
                  {selectedUser.name.charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: "600", fontSize: "15px", color: colors.primary }}>{selectedUser.name}</p>
                  <p style={{ margin: 0, fontSize: "12px", color: colors.textLight }}>{selectedUser.email} · {selectedUser.role}</p>
                </div>
                {(() => { const c = perUserUnread[`${selectedUser.role}-${selectedUser.id}`] || 0; return c > 0 ? <span style={{ background: "#EF4444", color: "#fff", fontSize: "11px", fontWeight: "700", borderRadius: "12px", padding: "3px 10px" }}>{c} unread</span> : null; })()}
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                {messages.length === 0 ? (
                  <p style={{ textAlign: "center", color: colors.textLight, fontSize: "13px", marginTop: "40px" }}>No messages yet. Say hello! 👋</p>
                ) : (() => {
                  const unreadCount = perUserUnread[`${selectedUser.role}-${selectedUser.id}`] || 0;
                  const firstUnreadIdx = unreadCount > 0 ? messages.length - unreadCount : -1;
                  return messages.map((msg, idx) => {
                    const isAdmin = msg.senderType === "Admin";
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
                        <div style={{ display: "flex", justifyContent: isAdmin ? "flex-end" : "flex-start" }}>
                          <div onContextMenu={isAdmin ? (e) => handleContextMenu(e, msg.id) : undefined}
                            style={{ maxWidth: "65%", padding: "10px 14px", borderRadius: isAdmin ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: isAdmin ? colors.secondary : "#fff", color: isAdmin ? "#fff" : colors.primary, boxShadow: "0 1px 4px rgba(0,0,0,0.08)", fontSize: "14px", lineHeight: "1.5", cursor: isAdmin ? "context-menu" : "default", userSelect: "none" }}>
                            <p style={{ margin: 0 }}>{msg.message}</p>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 4, marginTop: 4 }}>
                              <span style={{ fontSize: "11px", opacity: 0.7 }}>{new Date(msg.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                              {isAdmin && (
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

              {/* Input */}
              <div style={{ padding: "14px 20px", background: "#fff", borderTop: `1px solid ${colors.border}`, display: "flex", gap: "10px", alignItems: "flex-end" }}>
                <textarea
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`Message ${selectedUser.name}...`}
                  style={{ flex: 1, padding: "10px 14px", borderRadius: "10px", border: `1px solid ${colors.border}`, fontSize: "14px", resize: "none", outline: "none", fontFamily: "Segoe UI, sans-serif", lineHeight: "1.5" }}
                />
                <button onClick={sendMessage} disabled={!input.trim()}
                  style={{ width: "44px", height: "44px", borderRadius: "50%", background: input.trim() ? colors.secondary : "#E5E7EB", border: "none", cursor: input.trim() ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background 0.2s" }}>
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

export default AdminInbox;
