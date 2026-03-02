import React, { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import logoDark from "../assets/darktheme.png";
import logoLight from "../assets/gradlink-dark.png";
import { FiBell } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
const Inbox = () => {
  const navigate = useNavigate();
  const bottomRef = useRef(null);
  const { colors } = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  /* ===== HEADER COUNTS ===== */
  const [unreadMessages] = useState(7);
  const [notifications] = useState(5);
const container = {
  maxWidth: "1250px",
  margin: "0 auto",
  padding: "0 24px",
};
  /* ===== 💬 CHAT LIST ===== */
  const initialConversations = [
    {
      id: 1,
      name: "Priya Sharma",
      lastMessage: "Hello ma'am, I accepted your mentorship request.",
      time: "2m",
      unreadCount: 6,
    },
    {
      id: 2,
      name: "Karthik R",
      lastMessage: "Can we schedule a meeting this week?",
      time: "1h",
      unreadCount: 2,
    },
    {
      id: 3,
      name: "Ananya S",
      lastMessage: "Thank you for reaching out!",
      time: "Yesterday",
      unreadCount: 0,
    },
  ];

  const [selectedChat, setSelectedChat] = useState(null); // ⭐ IMPORTANT (no default open)
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [chatList, setChatList] = useState(initialConversations);
const [showLogout, setShowLogout] = useState(false); // ⭐ NEW (for popup)
  /* ===== CHAT HISTORY (PER USER LIKE WHATSAPP) ===== */
  const [messages, setMessages] = useState({
    1: [
      { sender: "alumni", text: "Hello ma'am!" },
      { sender: "alumni", text: "I accepted your mentorship request." },
      { sender: "faculty", text: "Great to hear, Priya!" },
    ],
    2: [{ sender: "alumni", text: "Can we schedule a meeting this week?" }],
    3: [{ sender: "alumni", text: "Thank you for reaching out!" }],
  });

  /* ===== SEARCH ===== */
  const filteredChats = useMemo(() => {
    if (!search.trim()) return chatList;
    const q = search.toLowerCase();

    return chatList.filter((chat) => {
      const nameMatch = chat.name.toLowerCase().includes(q);
      const lastMatch = chat.lastMessage.toLowerCase().includes(q);
      const msgMatch = (messages[chat.id] || []).some((m) =>
        m.text.toLowerCase().includes(q)
      );
      return nameMatch || lastMatch || msgMatch;
    });
  }, [search, messages, chatList]);

  /* ===== AUTO SCROLL ===== */
  useEffect(() => {
    if (selectedChat) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, selectedChat]);

  /* ===== OPEN CHAT ===== */
  const handleOpenChat = (chat) => {
    setSelectedChat(chat);
    setChatList((prev) =>
      prev.map((c) =>
        c.id === chat.id ? { ...c, unreadCount: 0 } : c
      )
    );
  };

  /* ===== SEND MESSAGE ===== */
  const sendMessage = () => {
    if (!message.trim() || !selectedChat) return;

    setMessages((prev) => ({
      ...prev,
      [selectedChat.id]: [
        ...(prev[selectedChat.id] || []),
        { sender: "faculty", text: message },
      ],
    }));

    setMessage("");
  };

  const formatUnread = (count) => {
    if (count > 4) return "4+";
    return count;
  };
const handleLogout = () => {
  navigate("/login");
};
  return (
    <div
      style={{
        height: "100vh",
        background: colors.bg,
        display: "flex",
        flexDirection: "column",
fontFamily: "Segoe UI, sans-serif",      }}
    >
    {/* ================= LOGOUT MODAL (SAME AS DASHBOARD) ================= */}
<AnimatePresence>
  {showLogout && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(6,30,41,0.45)",
        backdropFilter: "blur(6px)",
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.2 }}
        style={{
          background: "#FFFFFF",
          padding: "28px 30px",
          borderRadius: "12px",
          width: "340px",
          textAlign: "center",
          boxShadow: "0 14px 35px rgba(6,30,41,0.15)",
          border: `1px solid ${colors.border}`,
        }}
      >
        <div
          style={{
            width: "50px",
            height: "50px",
            borderRadius: "12px",
            background: "#F3F4F4",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px",
            fontSize: "20px",
            color: colors.primary,
            fontWeight: "600",
          }}
        >
          ⎋
        </div>

        <h3
          style={{
            color: colors.primary,
            marginBottom: "6px",
            fontSize: "18px",
            fontWeight: "600",
          }}
        >
          Confirm Logout
        </h3>

        <p
          style={{
            fontSize: "13.5px",
            color: colors.subText,
            marginBottom: "24px",
            lineHeight: "1.6",
          }}
        >
          You are about to logout from the Faculty Portal.
          Please confirm to continue.
        </p>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={() => setShowLogout(false)}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "8px",
              border: `1px solid ${colors.border}`,
              background: "#ffffff",
              color: colors.primary,
              fontWeight: "500",
              cursor: "pointer",
            }}
          >
            Cancel
          </button>

          <button
            onClick={handleLogout}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: colors.secondary,
              color: "white",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            Logout
          </button>
        </div>
      </motion.div>
    </motion.div>
  )}
</AnimatePresence> 
      {/* ===== HEADER (UNCHANGED - EXACTLY SAME) ===== */}
      {/* ================= PREMIUM HEADER ================= */}
      <header
        style={{
          background: "#041822",
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        <div
          style={{
            maxWidth: "1250px",
            margin: "0 auto",
            padding: "0 24px",
            height: "64px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
    <div
      onClick={() => navigate("/faculty-dashboard")}
      style={{
        display: "flex",
        alignItems: "center",
        cursor: "pointer",
        gap: "8px",
      }}
    >
      <img
        src={logoLight}
        alt="GradLink"
        style={{
          height: "48px",
          width: "auto",
          objectFit: "contain",
          display: "block",
        }}
      />
    </div>

    {/* ===== MENU + ICONS ===== */}
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "26px",           // ⭐ SAME spacing as dashboard nav
        fontSize: "14px",
        fontWeight: "500",
        color: "#E2E8F0",
      }}
    >
      <span
        style={{ cursor: "pointer" }}
        onClick={() => navigate("/manage-students")}
      >
        Students
      </span>

      <span
        style={{ cursor: "pointer" }}
        onClick={() => navigate("/alumni-interaction")}
      >
        Alumni
      </span>

      {/* Inbox Icon */}
      <div
        onClick={() => navigate("/inbox")}
        style={{
          position: "relative",
          cursor: "pointer",
          padding: "6px",
    background: "rgba(29, 84, 109, 0.3)", // ⭐ SAME shade as Inbox chat icon

          borderRadius: "8px",
        }}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="2"
        >
          <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
        </svg>
      </div>

      {/* Notifications */}
      <div
        onClick={() => navigate("/notifications")}
        style={{
          position: "relative",
          cursor: "pointer",
          padding: "6px",
          
          borderRadius: "8px",
        }}
      >
        <FiBell size={22} color="#E2E8F0" />
      </div>
<span
  onClick={() => setShowLogout(true)} // ⭐ opens modal instead
  style={{
    cursor: "pointer",
    color: colors.accent,
    fontWeight: 600,
  }}
>
  Logout
</span>
    </div>
        </div>
      </header>
      {/* ===== MAIN CHAT UI ===== */}
      <div style={{ flex: 1, display: "flex", gap: "20px", padding: "24px 32px", overflow: "hidden" }}>
        
        {/* LEFT SIDEBAR (CHAT LIST) */}
        <div
          style={{
            width: "300px",
            background: colors.card,
            borderRadius: "18px",
            border: `1px solid ${colors.border}`,
            boxShadow: "0 8px 30px rgba(6,30,41,0.06)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* SEARCH */}
          <div style={{ padding: "16px", display: "flex", justifyContent: "center" }}>
            <input
              type="text"
              placeholder="Search conversations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "95%",
                height: "44px",
                padding: "0 16px",
                borderRadius: "12px",
                border: `1px solid ${colors.border}`,
                outline: "none",
                fontSize: "14px",
                background: "#F8FBFD",
              }}
            />
          </div>

          {/* CHAT LIST */}
          <div style={{ overflowY: "auto" }}>
            {filteredChats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => handleOpenChat(chat)}
                style={{
                  padding: "14px 16px",
                  cursor: "pointer",
                  borderTop: `1px solid ${colors.border}`,
                  background:
                    selectedChat?.id === chat.id ? colors.activeChat : "transparent",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ maxWidth: "75%" }}>
                  <div style={{ fontWeight: 600, fontSize: "15px", color: colors.textPrimary }}>
                    {chat.name}
                  </div>
                  <div
                    style={{
                      fontSize: "13px",
                      marginTop: "3px",
                      color: colors.textSecondary,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {chat.lastMessage}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
                  <div style={{ fontSize: "11px", color: "#94A3B8" }}>{chat.time}</div>

                  {chat.unreadCount > 0 && (
                    <div
                      style={{
                        minWidth: "20px",
                        height: "20px",
                        padding: "0 6px",
                        borderRadius: "999px",
                        background: colors.accent,
                        color: "#fff",
                        fontSize: "11px",
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {formatUnread(chat.unreadCount)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT CHAT PANEL (WHATSAPP STYLE) */}
        <div
          style={{
            flex: 1,
            background: colors.chatBg,
            borderRadius: "18px",
            border: `1px solid ${colors.border}`,
            boxShadow: "0 8px 30px rgba(6,30,41,0.06)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {!selectedChat ? (
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: colors.subText,
                fontSize: "16px",
                fontWeight: 500,
              }}
            >
              Select a conversation to start chatting
            </div>
          ) : (
            <>
              {/* CHAT HEADER */}
              <div
                style={{
                  padding: "18px 24px",
                  borderBottom: `1px solid ${colors.border}`,
                  fontWeight: 700,
                  fontSize: "17px",
                  color: colors.textPrimary,
                  background: colors.card,
                }}
              >
                {selectedChat.name}
              </div>

              {/* CHAT MESSAGES */}
              <div style={{ flex: 1, padding: "20px", overflowY: "auto" }}>
                {(messages[selectedChat.id] || []).map((msg, index) => (
                  <div
                    key={index}
                    style={{
                      display: "flex",
                      justifyContent:
                        msg.sender === "faculty" ? "flex-end" : "flex-start",
                      marginBottom: "12px",
                    }}
                  >
                    <div
                      style={{
                        background:
                          msg.sender === "faculty"
                            ? colors.accent
                            : colors.bubbleLeft,
                        color: msg.sender === "faculty" ? "#fff" : colors.textPrimary,
                        padding: "10px 14px",
                        borderRadius: "14px",
                        maxWidth: "60%",
                        fontSize: "14px",
                      }}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              {/* MESSAGE INPUT */}
              <div
                style={{
                  borderTop: `1px solid ${colors.border}`,
                  padding: "14px 18px",
                  display: "flex",
                  gap: "10px",
                  background: colors.card,
                }}
              >
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") sendMessage();
                  }}
                  style={{
                    flex: 1,
                    padding: "12px 16px",
                    borderRadius: "12px",
                    border: `1px solid ${colors.border}`,
                    outline: "none",
                    fontSize: "14px",
                    background: "#F8FBFD",
                  }}
                />

                <button
                  onClick={sendMessage}
                  style={{
                    padding: "12px 20px",
                    borderRadius: "12px",
                    border: "none",
                    background: colors.secondary,
                    color: "#fff",
                    fontWeight: 600,
                    cursor: "pointer",
                    fontSize: "14px",
                  }}
                >
                  Send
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