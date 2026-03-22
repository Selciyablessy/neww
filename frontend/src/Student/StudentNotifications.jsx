import React, { useState } from "react";
import StudentHeader from "./StudentHeader";
import useNotifications from "./useNotifications";

const StudentNotifications = () => {
  const colors = {
    primary: "#041822",
    secondary: "#1D546D",
    pageBg: "#F3F4F4",
    white: "#FFFFFF",
    border: "#E6EEF2",
    text: "#0F172A",
    subText: "#64748B",
    activeItem: "#EAF6F8",
    badge: "#EF4444",
  };

  const student = JSON.parse(localStorage.getItem("user") || "{}");
  const { notifications, markSeen, unreadCount } = useNotifications(student.id);

  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState(null);

  const typeIcon = (type) => {
    switch (type) {
      case "event": return "📅";
      case "internship": return "💼";
      case "mentorship": return "🤝";
      case "workshop": return "🛠️";
      default: return "🔔";
    }
  };

  const timeLabel = (iso) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} hour${hrs > 1 ? "s" : ""} ago`;
    return `${Math.floor(hrs / 24)} day${Math.floor(hrs / 24) > 1 ? "s" : ""} ago`;
  };

  const filtered = category === "all" ? notifications : notifications.filter((n) => n.type === category);

  const openNotification = (notif) => {
    setSelected(notif);
    if (notif.unread) markSeen(notif.id);
  };

  return (
    <div style={{ height: "100vh", background: colors.pageBg, display: "flex", flexDirection: "column", fontFamily: "Segoe UI, sans-serif" }}>
      <StudentHeader notificationCount={unreadCount} />

      <div style={{ flex: 1, display: "flex", gap: "20px", padding: "24px 32px", overflow: "hidden" }}>

        {/* LEFT */}
        <div style={{ width: "320px", background: colors.white, borderRadius: "18px", border: `1px solid ${colors.border}`, boxShadow: "0 8px 30px rgba(6,30,41,0.06)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "12px", display: "flex", gap: "8px", flexWrap: "wrap", borderBottom: `1px solid ${colors.border}` }}>
            {["all", "event", "internship", "mentorship", "workshop"].map((cat) => (
              <button key={cat} onClick={() => setCategory(cat)}
                style={{ padding: "6px 10px", borderRadius: "8px", border: "none", background: category === cat ? colors.secondary : "#F3F4F4", color: category === cat ? "#fff" : colors.text, fontSize: "12px", cursor: "pointer", textTransform: "capitalize" }}>
                {cat}
              </button>
            ))}
          </div>

          <div style={{ overflowY: "auto", flex: 1 }}>
            {filtered.length === 0 ? (
              <p style={{ padding: "40px 20px", textAlign: "center", color: colors.subText, fontSize: "13px" }}>No notifications.</p>
            ) : filtered.map((notif) => (
              <div key={notif.id} onClick={() => openNotification(notif)}
                style={{ padding: "14px 16px", cursor: "pointer", borderBottom: `1px solid ${colors.border}`, background: selected?.id === notif.id ? colors.activeItem : "transparent", borderLeft: notif.unread ? "3px solid #1D546D" : "3px solid transparent" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "18px" }}>{typeIcon(notif.type)}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: "13px", color: colors.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{notif.title}</div>
                    <div style={{ fontSize: "11px", color: colors.subText, marginTop: "2px" }}>{timeLabel(notif.time)}</div>
                  </div>
                  {notif.unread && (
                    <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: colors.badge, flexShrink: 0 }} />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        <div style={{ flex: 1, background: colors.white, borderRadius: "18px", border: `1px solid ${colors.border}`, boxShadow: "0 8px 30px rgba(6,30,41,0.06)", padding: "28px", overflowY: "auto" }}>
          {!selected ? (
            <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: colors.subText }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>🔔</div>
              <p style={{ fontSize: "16px", fontWeight: 500 }}>Select a notification to view details</p>
              {notifications.length === 0 && <p style={{ fontSize: "13px", marginTop: "6px" }}>You have no notifications yet.</p>}
            </div>
          ) : (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
                <span style={{ fontSize: "28px" }}>{typeIcon(selected.type)}</span>
                <div>
                  <h2 style={{ margin: 0, color: colors.text, fontSize: "20px" }}>{selected.title}</h2>
                  <p style={{ margin: "4px 0 0", color: colors.subText, fontSize: "13px" }}>
                    {timeLabel(selected.time)} · <span style={{ textTransform: "capitalize" }}>{selected.type}</span>
                    {!selected.unread && selected.seenAt && (
                      <span style={{ marginLeft: "8px", color: "#10B981" }}>
                        · Seen · auto-deletes {Math.max(0, Math.ceil((10 * 60 * 1000 - (Date.now() - new Date(selected.seenAt).getTime())) / 60000))} min
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div style={{ padding: "18px", borderRadius: "12px", background: "#F8FAFC", border: `1px solid ${colors.border}`, fontSize: "15px", lineHeight: "1.7", color: colors.text }}>
                {selected.message}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentNotifications;
