import React, { useState, useRef } from "react";
import useWebSocketNotifications, { getIcon } from "../hooks/useWebSocketNotifications";

const timeAgo = (dt) => {
  if (!dt) return "";
  const diff = Date.now() - new Date(dt).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

const NotificationPage = ({ userId, role = "Alumni", onBack }) => {
  const { notifications, unreadCount, markAllRead, markRead, remove } = useWebSocketNotifications(userId, role);
  const [selected, setSelected] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [undoItem, setUndoItem] = useState(null); // { id, timer, countdown }
  const [countdown, setCountdown] = useState(3);
  const timerRef = useRef(null);
  const countRef = useRef(null);

  const filtered = searchTerm === "" 
    ? notifications 
    : notifications.filter(n => 
        n.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.type?.toLowerCase().replace(/_/g, " ").includes(searchTerm.toLowerCase())
      );

  const handleSelect = (n) => {
    setSelected(n);
  };

  const handleDelete = (id) => {
    // Start undo countdown
    if (timerRef.current) { clearTimeout(timerRef.current); clearInterval(countRef.current); }
    setUndoItem(id);
    setCountdown(3);

    countRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) { clearInterval(countRef.current); return 0; }
        return prev - 1;
      });
    }, 1000);

    timerRef.current = setTimeout(() => {
      remove(id);
      setUndoItem(null);
      setSelected(prev => prev?.id === id ? null : prev);
    }, 3000);
  };

  const handleUndo = () => {
    clearTimeout(timerRef.current);
    clearInterval(countRef.current);
    setUndoItem(null);
    setCountdown(3);
  };

  return (
    <div style={{ display: "flex", height: "calc(100vh - 64px)", fontFamily: "'Segoe UI', sans-serif", background: "#F8FAFC", position: "relative" }}>

      {/* Undo Toast */}
      {undoItem && (
        <div style={{
          position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)",
          background: "#1E293B", color: "#fff", borderRadius: 12, padding: "12px 20px",
          display: "flex", alignItems: "center", gap: 16, zIndex: 9999,
          boxShadow: "0 8px 30px rgba(0,0,0,0.25)", fontSize: 14,
        }}>
          <span>Notification deleted in <strong>{countdown}s</strong></span>
          <button onClick={handleUndo}
            style={{ background: "#1D546D", border: "none", color: "#fff", borderRadius: 8, padding: "5px 14px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
            Undo
          </button>
        </div>
      )}

      {/* LEFT PANEL - IMPROVED */}
      <div style={{ width: 380, background: "#fff", borderRight: "1px solid #E2E8F0", display: "flex", flexDirection: "column", boxShadow: "2px 0 8px rgba(0,0,0,0.04)" }}>
        <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid #E2E8F0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            {onBack && (
              <button onClick={onBack}
                style={{ padding: "8px", border: "none", background: "#F1F5F9", cursor: "pointer", borderRadius: "8px", color: "#64748B", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background = "#E2E8F0"; e.currentTarget.style.color = "#334155"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "#F1F5F9"; e.currentTarget.style.color = "#64748B"; }}>
                ←
              </button>
            )}
            <div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#1E293B" }}>Notifications</h2>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748B", fontWeight: 500 }}>
                {unreadCount > 0 ? `${unreadCount} unread` : "All caught up!"}
              </p>
            </div>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead}
              style={{
                fontSize: 12,
                color: "#1D546D",
                background: "#E0F2FE",
                border: "none",
                borderRadius: 20,
                padding: "6px 12px",
                cursor: "pointer",
                fontWeight: 600,
                transition: "all 0.2s"
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#BAE6FD"}
              onMouseLeave={e => e.currentTarget.style.background = "#E0F2FE"}>
              Mark all read
            </button>
          )}
        </div>

        {/* SEARCH BAR - IMPROVED */}
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #E2E8F0", background: "#F8FAFC" }}>
          <div style={{ position: "relative" }}>
            <input
              type="text"
              placeholder="Search notifications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 16px 12px 44px",
                border: "1px solid #CBD5E1",
                borderRadius: 12,
                fontSize: 14,
                outline: "none",
                background: "#fff",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                transition: "all 0.2s"
              }}
              onFocus={(e) => e.target.style.borderColor = "#1D546D"}
              onBlur={(e) => e.target.style.borderColor = "#CBD5E1"}
            />
            <div style={{
              position: "absolute",
              left: 14,
              top: "50%",
              transform: "translateY(-50%)",
              color: "#94A3B8",
              fontSize: 16
            }}>
              🔍
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: "#94A3B8",
                  cursor: "pointer",
                  fontSize: 14,
                  padding: "2px"
                }}>
                ✕
              </button>
            )}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", background: "#F8FAFC" }}>
          {filtered.length === 0 ? (
            <div style={{ padding: 60, textAlign: "center", color: "#64748B" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔔</div>
              <p style={{ fontSize: 16, fontWeight: 600, color: "#475569", marginBottom: 8 }}>
                {searchTerm ? "No matching notifications" : "No notifications yet"}
              </p>
              <p style={{ fontSize: 14, color: "#64748B" }}>
                {searchTerm ? "Try adjusting your search terms" : "You'll see your notifications here"}
              </p>
            </div>
          ) : filtered.map(n => (
            <div key={n.id} onClick={() => handleSelect(n)}
              style={{
                padding: "16px 20px",
                borderBottom: "1px solid #E2E8F0",
                cursor: "pointer",
                display: "flex",
                gap: 12,
                alignItems: "flex-start",
                background: selected?.id === n.id ? "#EFF6FF" : !n.read ? "#F0F9FF" : "#fff",
                borderLeft: !n.read ? "4px solid #1D546D" : "4px solid transparent",
                opacity: undoItem === n.id ? 0.4 : 1,
                transition: "all 0.2s ease",
                margin: "2px 0",
                borderRadius: "8px",
                boxShadow: selected?.id === n.id ? "0 2px 8px rgba(29, 85, 109, 0.15)" : "none"
              }}
              onMouseEnter={e => {
                if (selected?.id !== n.id) {
                  e.currentTarget.style.background = !n.read ? "#E0F2FE" : "#F8FAFC";
                  e.currentTarget.style.transform = "translateY(-1px)";
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)";
                }
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = selected?.id === n.id ? "#EFF6FF" : !n.read ? "#F0F9FF" : "#fff";
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = selected?.id === n.id ? "0 2px 8px rgba(29, 85, 109, 0.15)" : "none";
              }}>
              <div style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: !n.read ? "#E0F2FE" : "#F1F5F9",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
              }}>
                {getIcon(n.type)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{
                  margin: 0,
                  fontSize: 14,
                  fontWeight: n.read ? 500 : 700,
                  color: "#1E293B",
                  lineHeight: 1.4,
                  overflow: "hidden",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  textOverflow: "ellipsis"
                }}>
                  {n.message}
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                  <p style={{ margin: 0, fontSize: 12, color: "#64748B", fontWeight: 500 }}>
                    {timeAgo(n.createdAt)}
                  </p>
                  <span style={{
                    fontSize: 10,
                    color: "#64748B",
                    background: "#F1F5F9",
                    padding: "2px 6px",
                    borderRadius: 10,
                    fontWeight: 500
                  }}>
                    {n.type?.replace(/_/g, " ")}
                  </span>
                </div>
              </div>
              {!n.read && (
                <div style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 4
                }}>
                  <span style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: "#EF4444",
                    flexShrink: 0,
                    boxShadow: "0 0 0 2px rgba(239, 68, 68, 0.2)"
                  }} />
                  <span style={{
                    fontSize: 10,
                    color: "#EF4444",
                    fontWeight: 700
                  }}>
                    NEW
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT PANEL - IMPROVED */}
      <div style={{ flex: 1, padding: "40px 48px", overflowY: "auto", background: "#F8FAFC" }}>
        {!selected ? (
          <div style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "#64748B",
            textAlign: "center"
          }}>
            <div style={{ fontSize: 64, marginBottom: 24, opacity: 0.6 }}>📬</div>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: "#334155", marginBottom: 8 }}>
              Select a notification
            </h3>
            <p style={{ fontSize: 15, color: "#64748B", marginBottom: 16, maxWidth: 300 }}>
              Choose a notification from the list to view its details and take action
            </p>
            <div style={{
              background: "#fff",
              borderRadius: 12,
              padding: "16px 24px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              border: "1px solid #E2E8F0"
            }}>
              <p style={{ margin: 0, fontSize: 14, color: "#475569" }}>
                <strong>{filtered.length}</strong> notification{filtered.length !== 1 ? "s" : ""} • <strong>{unreadCount}</strong> unread
              </p>
            </div>
          </div>
        ) : (
          <div style={{ maxWidth: 700, margin: "0 auto" }}>
            {/* Header */}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              marginBottom: 32,
              padding: "24px",
              background: "#fff",
              borderRadius: 16,
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              border: "1px solid #E2E8F0"
            }}>
              <div style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: "#E0F2FE",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 8px rgba(29, 85, 109, 0.15)"
              }}>
                {getIcon(selected.type)}
              </div>
              <div style={{ flex: 1 }}>
                <h1 style={{
                  margin: 0,
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#1E293B",
                  lineHeight: 1.3
                }}>
                  {selected.type?.replace(/_/g, " ")}
                </h1>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8 }}>
                  <p style={{ margin: 0, fontSize: 14, color: "#64748B", fontWeight: 500 }}>
                    {timeAgo(selected.createdAt)}
                  </p>
                  <span style={{ fontSize: 12, color: "#64748B" }}>•</span>
                  <p style={{ margin: 0, fontSize: 14, color: "#64748B" }}>
                    {new Date(selected.createdAt).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                {!selected.read && (
                  <div style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    marginTop: 8,
                    background: "#FEF2F2",
                    color: "#DC2626",
                    padding: "4px 8px",
                    borderRadius: 12,
                    fontSize: 12,
                    fontWeight: 600
                  }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#DC2626" }} />
                    Unread
                  </div>
                )}
              </div>
            </div>

            {/* Message Content */}
            <div style={{
              background: "#fff",
              borderRadius: 16,
              padding: "32px",
              border: "1px solid #E2E8F0",
              fontSize: 16,
              color: "#374151",
              lineHeight: 1.7,
              marginBottom: 24,
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
            }}
              ref={el => { if (el && selected && !selected.read) { markRead(selected.id); setSelected(prev => ({ ...prev, read: true })); } }}>
              {selected.message}
            </div>

            {/* Action Buttons */}
            <div style={{
              display: "flex",
              gap: 12,
              justifyContent: "flex-end",
              padding: "24px",
              background: "#fff",
              borderRadius: 16,
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              border: "1px solid #E2E8F0"
            }}>
              <button onClick={() => setSelected(null)}
                style={{
                  padding: "10px 20px",
                  borderRadius: 10,
                  border: "1px solid #E2E8F0",
                  background: "#F8FAFC",
                  color: "#64748B",
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  display: "flex",
                  alignItems: "center",
                  gap: 8
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "#F1F5F9"; e.currentTarget.style.borderColor = "#CBD5E1"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "#F8FAFC"; e.currentTarget.style.borderColor = "#E2E8F0"; }}>
                ← Back to list
              </button>
              <button onClick={() => handleDelete(selected.id)}
                style={{
                  padding: "10px 20px",
                  borderRadius: 10,
                  border: "1px solid #FCA5A5",
                  background: "#FEF2F2",
                  color: "#DC2626",
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  display: "flex",
                  alignItems: "center",
                  gap: 8
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "#FEE2E2"; e.currentTarget.style.borderColor = "#F87171"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "#FEF2F2"; e.currentTarget.style.borderColor = "#FCA5A5"; }}>
                🗑️ Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationPage;
