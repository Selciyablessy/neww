import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiSend, FiUsers, FiX } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";
import FacultyHeader from "./FacultyHeader";
import useUnreadMessages from "../hooks/useUnreadMessages";

const Inbox = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme, colors: themeColors } = useTheme();
  const [showLogout, setShowLogout] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const selectedUserRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("All");
  const messagesEndRef = useRef(null);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupMembers, setGroupMembers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [groupInput, setGroupInput] = useState("");
  const [contextMenu, setContextMenu] = useState(null);

  const faculty = JSON.parse(localStorage.getItem("user") || "{}");
  const { perUserUnread, markConversationRead } = useUnreadMessages(faculty.id, "Faculty");

  const roleColor = (role) => {
    switch (role) {
      case "Alumni":  return { bg: "#3B82F620", color: "#3B82F6" };
      case "Student": return { bg: "#10B98120", color: "#10B981" };
      default:        return { bg: "#E5E7EB",   color: "#6B7280" };
    }
  };

  // Keep ref in sync so fetchMessages never has a stale closure
  useEffect(() => { selectedUserRef.current = selectedUser; }, [selectedUser]);

  // Mark conversation read when user is selected
  useEffect(() => {
    if (selectedUser) markConversationRead(selectedUser.id, selectedUser.role);
  }, [selectedUser]);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch("http://localhost:8080/api/chat/faculty-users")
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
  }, [messages, selectedGroup]);

  const fetchMessages = () => {
    const u = selectedUserRef.current;
    if (!u) return;
    fetch(`http://localhost:8080/api/chat/faculty-conversation?facultyId=${faculty.id}&userId=${u.id}&userRole=${u.role}`)
      .then((r) => r.ok ? r.json() : [])
      .then(d => setMessages(Array.isArray(d) ? d : []))
      .catch(console.error);
  };

  const sendMessage = async () => {
    const u = selectedUserRef.current;
    if (!input.trim() || !u) return;
    const text = input.trim();
    setInput("");
    // Optimistically show the message immediately
    const optimistic = { id: `opt-${Date.now()}`, message: text, senderType: "Faculty", sentAt: new Date().toISOString() };
    setMessages(prev => [...prev, optimistic]);
    try {
      await fetch("http://localhost:8080/api/chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facultyId: faculty.id,
          userId: u.id,
          userRole: u.role,
          message: text,
          senderType: "Faculty",
        }),
      });
      fetchMessages();
    } catch (err) {
      console.error(err);
      // Remove optimistic message on failure
      setMessages(prev => prev.filter(m => m.id !== optimistic.id));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const toggleGroupMember = (u) => {
    setGroupMembers((prev) =>
      prev.find((m) => m.id === u.id && m.role === u.role)
        ? prev.filter((m) => !(m.id === u.id && m.role === u.role))
        : [...prev, u]
    );
  };

  const createGroup = () => {
    if (!groupName.trim() || groupMembers.length === 0) return;
    setGroups((prev) => [...prev, { id: Date.now(), name: groupName.trim(), members: groupMembers, messages: [] }]);
    setGroupName("");
    setGroupMembers([]);
    setShowCreateGroup(false);
  };

  const sendGroupMessage = () => {
    if (!groupInput.trim() || !selectedGroup) return;
    const msg = { id: Date.now(), text: groupInput.trim(), sentAt: new Date().toISOString() };
    setGroups((prev) => prev.map((g) => g.id === selectedGroup.id ? { ...g, messages: [...g.messages, msg] } : g));
    setSelectedGroup((prev) => ({ ...prev, messages: [...prev.messages, msg] }));
    setGroupInput("");
  };

  const handleGroupKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendGroupMessage(); }
  };

  const handleContextMenu = (e, msgId, isGroup = false) => {
    e.preventDefault();
    setContextMenu({ msgId, x: e.clientX, y: e.clientY, isGroup });
  };

  const unsendMessage = async () => {
    if (!contextMenu) return;
    if (contextMenu.isGroup) {
      setGroups((prev) => prev.map((g) =>
        g.id === selectedGroup.id
          ? { ...g, messages: g.messages.filter((m) => m.id !== contextMenu.msgId) }
          : g
      ));
      setSelectedGroup((prev) => ({ ...prev, messages: prev.messages.filter((m) => m.id !== contextMenu.msgId) }));
    } else {
      try {
        await fetch(`http://localhost:8080/api/chat/${contextMenu.msgId}`, { method: "DELETE" });
        setMessages((prev) => prev.filter((m) => m.id !== contextMenu.msgId));
      } catch (_) {}
    }
    setContextMenu(null);
  };

  const filteredUsers = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === "All" || u.role === filterRole;
    return matchSearch && matchRole;
  });

  return (
    <div style={{ height: "100vh", background: themeColors.bg, display: "flex", flexDirection: "column", fontFamily: "Segoe UI, sans-serif" }}
      onClick={() => contextMenu && setContextMenu(null)}>

      <FacultyHeader />

      {/* Context Menu */}}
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

      {/* Create Group Modal */}
      <AnimatePresence>
        {showCreateGroup && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.5)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.2 }}
              style={{ background: themeColors.card, padding: "28px", borderRadius: "14px", width: "420px", maxHeight: "80vh", display: "flex", flexDirection: "column", boxShadow: "0 14px 35px rgba(6,30,41,0.2)", border: `1px solid ${themeColors.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
                <h3 style={{ margin: 0, color: themeColors.textPrimary, fontSize: "17px" }}>Create Group</h3>
                <FiX size={20} style={{ cursor: "pointer", color: themeColors.textSecondary }} onClick={() => { setShowCreateGroup(false); setGroupName(""); setGroupMembers([]); }} />
              </div>
              <input type="text" placeholder="Group name..." value={groupName} onChange={(e) => setGroupName(e.target.value)}
                style={{ padding: "9px 12px", borderRadius: "8px", border: `1px solid ${themeColors.border}`, fontSize: "14px", marginBottom: "14px", background: themeColors.bg, color: themeColors.textPrimary, outline: "none" }}
              />
              <p style={{ margin: "0 0 8px", fontSize: "13px", fontWeight: "600", color: themeColors.textSecondary }}>Select Members ({groupMembers.length} selected)</p>
              <div style={{ overflowY: "auto", flex: 1, border: `1px solid ${themeColors.border}`, borderRadius: "8px" }}>
                {users.map((u) => {
                  const rc = roleColor(u.role);
                  const selected = groupMembers.find((m) => m.id === u.id && m.role === u.role);
                  return (
                    <div key={`${u.role}-${u.id}`} onClick={() => toggleGroupMember(u)}
                      style={{ padding: "10px 14px", cursor: "pointer", display: "flex", alignItems: "center", gap: "10px", borderBottom: `1px solid ${themeColors.border}`, background: selected ? (themeColors.bg === "#F4F7FA" ? "#EFF6FF" : "#1a2a3a") : "transparent" }}>
                      <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: rc.bg, color: rc.color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "13px", flexShrink: 0 }}>
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontWeight: "600", fontSize: "13px", color: themeColors.textPrimary }}>{u.name}</p>
                        <p style={{ margin: 0, fontSize: "11px", color: themeColors.textSecondary }}>{u.role}</p>
                      </div>
                      {selected && <span style={{ color: "#1D546D", fontWeight: "700", fontSize: "16px" }}>✓</span>}
                    </div>
                  );
                })}
              </div>
              <button onClick={createGroup} disabled={!groupName.trim() || groupMembers.length === 0}
                style={{ marginTop: "16px", padding: "10px", borderRadius: "8px", border: "none", background: groupName.trim() && groupMembers.length > 0 ? "#1D546D" : "#E5E7EB", color: groupName.trim() && groupMembers.length > 0 ? "#fff" : "#9CA3AF", fontWeight: "600", fontSize: "14px", cursor: groupName.trim() && groupMembers.length > 0 ? "pointer" : "not-allowed" }}>
                Create Group
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Layout */}
      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", flex: 1, overflow: "hidden" }}>

        {/* LEFT: User List */}
        <div style={{ background: themeColors.card, borderRight: `1px solid ${themeColors.border}`, display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "16px", borderBottom: `1px solid ${themeColors.border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <h3 style={{ margin: 0, color: themeColors.textPrimary, fontSize: "15px" }}>Conversations</h3>
              <button onClick={() => setShowCreateGroup(true)}
                style={{ display: "flex", alignItems: "center", gap: "5px", padding: "5px 10px", borderRadius: "8px", border: "none", background: "#1D546D", color: "#fff", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}>
                <FiUsers size={13} /> Create Group
              </button>
            </div>

            <div style={{ position: "relative", marginBottom: "10px" }}>
              <FiSearch style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: themeColors.textSecondary }} />
              <input type="text" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)}
                style={{ width: "100%", padding: "8px 8px 8px 34px", borderRadius: "8px", border: `1px solid ${themeColors.border}`, fontSize: "13px", boxSizing: "border-box", background: themeColors.bg, color: themeColors.textPrimary }} />
            </div>

            <div style={{ display: "flex", gap: "6px" }}>
              {["All", "Alumni", "Student"].map((r) => (
                <button key={r} onClick={() => setFilterRole(r)}
                  style={{ padding: "4px 12px", borderRadius: "20px", border: `1px solid ${themeColors.border}`, cursor: "pointer", fontSize: "12px", fontWeight: "500",
                    background: filterRole === r ? "#1D546D" : themeColors.bg,
                    color: filterRole === r ? "#fff" : themeColors.textSecondary }}>
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div style={{ overflowY: "auto", flex: 1 }}>
            {groups.length > 0 && (
              <div>
                <p style={{ padding: "8px 16px 4px", margin: 0, fontSize: "11px", fontWeight: "700", color: themeColors.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>Groups</p>
                {groups.map((g) => {
                  const isGroupSelected = selectedGroup?.id === g.id;
                  return (
                  <div key={g.id} onClick={() => { setSelectedGroup(groups.find((gr) => gr.id === g.id)); setSelectedUser(null); }}
                    style={{ padding: "12px 16px", cursor: "pointer", borderBottom: `1px solid ${themeColors.border}`, display: "flex", alignItems: "center", gap: "10px",
                      background: isGroupSelected ? (themeColors.bg === "#F4F7FA" ? "#EFF6FF" : "#1a2a3a") : themeColors.card,
                      borderLeft: isGroupSelected ? "3px solid #1D546D" : "3px solid transparent" }}>
                    <div style={{ width: "38px", height: "38px", borderRadius: "50%", background: "#1D546D20", color: "#1D546D", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <FiUsers size={16} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ margin: 0, fontWeight: "600", fontSize: "14px", color: themeColors.textPrimary }}>{g.name}</p>
                      <p style={{ margin: 0, fontSize: "12px", color: themeColors.textSecondary }}>{g.members.length} members</p>
                    </div>
                  </div>
                  );
                })}
                <p style={{ padding: "8px 16px 4px", margin: 0, fontSize: "11px", fontWeight: "700", color: themeColors.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>Direct Messages</p>
              </div>
            )}
            {filteredUsers.length === 0 ? (
              <p style={{ padding: "20px", textAlign: "center", color: themeColors.textSecondary, fontSize: "13px" }}>No users found.</p>
            ) : filteredUsers.map((u) => {
              const rc = roleColor(u.role);
              const isSelected = selectedUser?.id === u.id && selectedUser?.role === u.role;
              const unread = perUserUnread[`${u.role}-${u.id}`] || 0;
              return (
                <div key={`${u.role}-${u.id}`} onClick={() => { setSelectedUser(u); setSelectedGroup(null); }}
                  style={{ padding: "10px 16px", cursor: "pointer", borderBottom: `1px solid ${themeColors.border}`,
                    background: isSelected ? (themeColors.bg === "#F4F7FA" ? "#EFF6FF" : "#1a2a3a") : unread > 0 ? (themeColors.bg === "#F4F7FA" ? "#F0FDF4" : "#0d1f0d") : themeColors.card,
                    borderLeft: isSelected ? "3px solid #1D546D" : unread > 0 ? "3px solid #25D366" : "3px solid transparent" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ position: "relative", flexShrink: 0 }}>
                      <div style={{ width: "42px", height: "42px", borderRadius: "50%", background: rc.bg, color: rc.color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "16px" }}>
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      {unread > 0 && (
                        <span style={{ position: "absolute", top: "-3px", right: "-3px", minWidth: "18px", height: "18px", borderRadius: "9px", background: "#25D366", color: "#fff", fontSize: "10px", fontWeight: "800", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px", boxShadow: `0 0 0 2px ${themeColors.card}` }}>
                          {unread > 99 ? "99+" : unread}
                        </span>
                      )}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p style={{ margin: 0, fontWeight: unread > 0 ? "700" : "600", fontSize: "14px", color: themeColors.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{u.name}</p>
                      <p style={{ margin: 0, fontSize: "12px", color: unread > 0 ? "#25D366" : themeColors.textSecondary, fontWeight: unread > 0 ? "600" : "400", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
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
        <div style={{ display: "flex", flexDirection: "column", background: themeColors.bg }}>
          {selectedGroup ? (
            <>
              {/* Group Chat Header */}
              <div style={{ padding: "14px 20px", background: themeColors.card, borderBottom: `1px solid ${themeColors.border}`, display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#1D546D20", color: "#1D546D", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <FiUsers size={18} />
                </div>
                <div>
                  <p style={{ margin: 0, fontWeight: "600", fontSize: "15px", color: themeColors.textPrimary }}>{selectedGroup.name}</p>
                  <p style={{ margin: 0, fontSize: "12px", color: themeColors.textSecondary }}>{selectedGroup.members.map((m) => m.name).join(", ")}</p>
                </div>
              </div>
              {/* Group Messages */}
              <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                {selectedGroup.messages.length === 0 ? (
                  <p style={{ textAlign: "center", color: themeColors.textSecondary, fontSize: "13px", marginTop: "40px" }}>No messages yet. Start the conversation! 👋</p>
                ) : selectedGroup.messages.map((msg) => (
                  <div key={msg.id} style={{ display: "flex", justifyContent: "flex-end" }}>
                    <div onContextMenu={(e) => handleContextMenu(e, msg.id, true)}
                      style={{ maxWidth: "65%", padding: "10px 14px", borderRadius: "16px 16px 4px 16px", background: "#1D546D", color: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,0.08)", fontSize: "14px", lineHeight: "1.5", cursor: "context-menu", userSelect: "none" }}>
                      <p style={{ margin: 0 }}>{msg.text}</p>
                      <p style={{ margin: "4px 0 0", fontSize: "11px", opacity: 0.7, textAlign: "right" }}>
                        {new Date(msg.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              {/* Group Input */}
              <div style={{ padding: "14px 20px", background: themeColors.card, borderTop: `1px solid ${themeColors.border}`, display: "flex", gap: "10px", alignItems: "flex-end" }}>
                <textarea rows={1} value={groupInput} onChange={(e) => setGroupInput(e.target.value)} onKeyDown={handleGroupKeyDown}
                  placeholder={`Message ${selectedGroup.name}...`}
                  style={{ flex: 1, padding: "10px 14px", borderRadius: "10px", border: `1px solid ${themeColors.border}`, fontSize: "14px", resize: "none", outline: "none", fontFamily: "Segoe UI, sans-serif", lineHeight: "1.5", background: themeColors.bg, color: themeColors.textPrimary }} />
                <button onClick={sendGroupMessage} disabled={!groupInput.trim()}
                  style={{ width: "44px", height: "44px", borderRadius: "50%", background: groupInput.trim() ? "#1D546D" : "#E5E7EB", border: "none", cursor: groupInput.trim() ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background 0.2s" }}>
                  <FiSend size={18} color={groupInput.trim() ? "#fff" : "#9CA3AF"} />
                </button>
              </div>
            </>
          ) : !selectedUser ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: themeColors.textSecondary }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>💬</div>
              <p style={{ fontSize: "16px", fontWeight: "500" }}>Select a user to start chatting</p>
              <p style={{ fontSize: "13px" }}>Choose from Alumni or Students on the left</p>
            </div>
          ) : (
            <>
              {/* Chat Header with unread count */}
              <div style={{ padding: "14px 20px", background: themeColors.card, borderBottom: `1px solid ${themeColors.border}`, display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: roleColor(selectedUser.role).bg, color: roleColor(selectedUser.role).color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "16px" }}>
                  {selectedUser.name.charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: "600", fontSize: "15px", color: themeColors.textPrimary }}>{selectedUser.name}</p>
                  <p style={{ margin: 0, fontSize: "12px", color: themeColors.textSecondary }}>{selectedUser.email} · {selectedUser.role}</p>
                </div>
                {(() => { const c = perUserUnread[`${selectedUser.role}-${selectedUser.id}`] || 0; return c > 0 ? <span style={{ background: "#EF4444", color: "#fff", fontSize: "11px", fontWeight: "700", borderRadius: "12px", padding: "3px 10px" }}>{c} unread</span> : null; })()}
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                {messages.length === 0 ? (
                  <p style={{ textAlign: "center", color: themeColors.textSecondary, fontSize: "13px", marginTop: "40px" }}>No messages yet. Say hello! 👋</p>
                ) : (() => {
                  const unreadCount = perUserUnread[`${selectedUser.role}-${selectedUser.id}`] || 0;
                  const firstUnreadIdx = unreadCount > 0 ? messages.length - unreadCount : -1;
                  return messages.map((msg, idx) => {
                    const isFaculty = msg.senderType === "Faculty";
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
                        <div style={{ display: "flex", justifyContent: isFaculty ? "flex-end" : "flex-start" }}>
                          <div onContextMenu={isFaculty ? (e) => handleContextMenu(e, msg.id, false) : undefined}
                            style={{ maxWidth: "65%", padding: "10px 14px", borderRadius: isFaculty ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: isFaculty ? "#1D546D" : themeColors.card, color: isFaculty ? "#fff" : themeColors.textPrimary, boxShadow: "0 1px 4px rgba(0,0,0,0.08)", fontSize: "14px", lineHeight: "1.5", cursor: isFaculty ? "context-menu" : "default", userSelect: "none" }}>
                            <p style={{ margin: 0 }}>{msg.message}</p>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 4, marginTop: 4 }}>
                              <span style={{ fontSize: "11px", opacity: 0.7 }}>{new Date(msg.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                              {isFaculty && (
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
              <div style={{ padding: "14px 20px", background: themeColors.card, borderTop: `1px solid ${themeColors.border}`, display: "flex", gap: "10px", alignItems: "flex-end" }}>
                <textarea rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown}
                  placeholder={`Message ${selectedUser.name}...`}
                  style={{ flex: 1, padding: "10px 14px", borderRadius: "10px", border: `1px solid ${themeColors.border}`, fontSize: "14px", resize: "none", outline: "none", fontFamily: "Segoe UI, sans-serif", lineHeight: "1.5", background: themeColors.bg, color: themeColors.textPrimary }} />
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

export default Inbox;
