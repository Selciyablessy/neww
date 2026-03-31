import React, { useState, useRef, useEffect } from "react";
import { FiSend, FiDownload, FiCheckCircle, FiAward, FiStar, FiFileText, FiClock, FiUser, FiBookOpen } from "react-icons/fi";

const Session = () => {
  const [messages, setMessages] = useState([
    { sender: "student", text: "Hello sir, I need help with React.", time: "09:00 AM" },
  ]);
  const [input, setInput] = useState("");
  const [notes, setNotes] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [completedCount, setCompletedCount] = useState(
    Number(localStorage.getItem("completedSessions")) || 0
  );
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const now = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages((p) => [...p, { sender: "mentor", text: input.trim(), time: now() }]);
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const completeSession = () => {
    if (completed) return;
    const n = completedCount + 1;
    setCompletedCount(n);
    localStorage.setItem("completedSessions", n);
    setCompleted(true);
  };

  const downloadCertificate = () => {
    const content = `MENTORING SESSION CERTIFICATE\n==============================\nMentor  : Alumni Mentor\nStudent : Demo Student\nRating  : ${rating} / 5\n\nNotes:\n${notes || "(No notes provided)"}\n\nStatus  : Completed Successfully\nDate    : ${new Date().toLocaleDateString()}\n`;
    const a = Object.assign(document.createElement("a"), {
      href: URL.createObjectURL(new Blob([content], { type: "text/plain" })),
      download: "Mentoring_Certificate.txt",
    });
    a.click();
  };

  const badgeUnlocked = completedCount >= 3;
  const ratingLabels = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", minHeight: "100vh", background: "#F0F4F8", display: "flex", flexDirection: "column" }}>

      {/* ── Hero Header ── */}
      <div style={{ background: "linear-gradient(135deg, #041822 0%, #1D546D 60%, #5F9598 100%)", padding: "28px 40px 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          {/* Breadcrumb */}
          <p style={{ margin: "0 0 10px", fontSize: 12, color: "rgba(255,255,255,0.5)", fontWeight: 600, letterSpacing: "0.5px" }}>
            ALUMNI PORTAL &nbsp;/&nbsp; MENTORING &nbsp;/&nbsp; SESSION
          </p>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div>
              <h1 style={{ margin: "0 0 6px", fontSize: 24, fontWeight: 800, color: "#fff", letterSpacing: "-0.3px" }}>
                Mentoring Session
              </h1>
              <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: "rgba(255,255,255,0.65)" }}>
                  <FiUser size={12} /> Demo Student · Year 3 · CSE
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: "rgba(255,255,255,0.65)" }}>
                  <FiBookOpen size={12} /> React Development
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: "rgba(255,255,255,0.65)" }}>
                  <FiClock size={12} /> {new Date().toLocaleDateString()}
                </span>
              </div>
            </div>
            {/* Status pills */}
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              {badgeUnlocked && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: "#FCD34D", background: "rgba(245,158,11,0.18)", border: "1px solid rgba(245,158,11,0.35)", borderRadius: 20, padding: "6px 14px" }}>
                  <FiAward size={13} /> Mentor Badge
                </span>
              )}
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, color: completed ? "#6EE7B7" : "#93C5FD", background: completed ? "rgba(16,185,129,0.15)" : "rgba(59,130,246,0.15)", border: `1px solid ${completed ? "rgba(16,185,129,0.3)" : "rgba(59,130,246,0.3)"}`, borderRadius: 20, padding: "6px 14px" }}>
                {completed ? <FiCheckCircle size={13} /> : <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#60A5FA", display: "inline-block" }} />}
                {completed ? "Completed" : "In Progress"}
              </span>
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display: "flex", gap: 24, marginTop: 20, flexWrap: "wrap" }}>
            {[
              { label: "Sessions Done", value: completedCount, color: "#6EE7B7" },
              { label: "Messages", value: messages.length, color: "#93C5FD" },
              { label: "Rating", value: rating ? `${rating}/5` : "—", color: "#FCD34D" },
              { label: "Notes", value: notes.trim() ? `${notes.trim().split(/\s+/).length} words` : "—", color: "#C4B5FD" },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 18, fontWeight: 800, color }}>{value}</span>
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", fontWeight: 600 }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div style={{ maxWidth: 1200, margin: "28px auto", padding: "0 24px 48px", width: "100%", boxSizing: "border-box", display: "grid", gridTemplateColumns: "1fr 360px", gap: 24, alignItems: "start" }}>

        {/* ── LEFT: Chat ── */}
        <div style={{ background: "#fff", borderRadius: 20, border: "1px solid #E5E7EB", boxShadow: "0 4px 24px rgba(0,0,0,0.07)", overflow: "hidden", display: "flex", flexDirection: "column" }}>

          {/* Chat subheader */}
          <div style={{ padding: "16px 22px", borderBottom: "1px solid #F1F5F9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: "50%", background: "linear-gradient(135deg,#1D546D,#5F9598)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 15, color: "#fff" }}>S</div>
              <div>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#041822" }}>Demo Student</p>
                <p style={{ margin: 0, fontSize: 11, color: "#94A3B8" }}>Online · React Development</p>
              </div>
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, color: "#10B981", background: "#DCFCE7", borderRadius: 20, padding: "4px 12px", border: "1px solid #BBF7D0" }}>● Live</span>
          </div>

          {/* Messages */}
          <div style={{ height: 420, overflowY: "auto", padding: "20px 22px", display: "flex", flexDirection: "column", gap: 14, background: "#FAFBFC" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ flex: 1, height: 1, background: "#E5E7EB" }} />
              <span style={{ fontSize: 11, color: "#94A3B8", fontWeight: 600, whiteSpace: "nowrap" }}>Today · {new Date().toLocaleDateString()}</span>
              <div style={{ flex: 1, height: 1, background: "#E5E7EB" }} />
            </div>

            {messages.map((msg, i) => {
              const isMentor = msg.sender === "mentor";
              return (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: isMentor ? "flex-end" : "flex-start" }}>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 8, flexDirection: isMentor ? "row-reverse" : "row" }}>
                    <div style={{ width: 32, height: 32, borderRadius: "50%", background: isMentor ? "#E8F4F8" : "#F1F5F9", color: "#1D546D", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
                      {isMentor ? "M" : "S"}
                    </div>
                    <div style={{ maxWidth: "65%", padding: "12px 16px", borderRadius: isMentor ? "20px 20px 4px 20px" : "20px 20px 20px 4px", background: isMentor ? "#1D546D" : "#fff", color: isMentor ? "#fff" : "#1E293B", fontSize: 13, lineHeight: 1.6, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
                      {msg.text}
                    </div>
                  </div>
                  <p style={{ margin: "4px 40px 0", fontSize: 10, color: "#94A3B8" }}>{msg.time}</p>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={{ padding: "14px 22px", borderTop: "1px solid #F1F5F9", background: "#fff", display: "flex", gap: 10, alignItems: "center" }}>
            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown}
              placeholder="Type a message... (Enter to send)"
              style={{ flex: 1, padding: "11px 16px", borderRadius: 14, border: "1px solid #E5E7EB", fontSize: 13, outline: "none", fontFamily: "inherit", background: "#F8FAFC", color: "#1E293B" }} />
            <button onClick={sendMessage} disabled={!input.trim()}
              style={{ width: 46, height: 46, borderRadius: 14, background: input.trim() ? "#1D546D" : "#E5E7EB", color: input.trim() ? "#fff" : "#9CA3AF", border: "none", cursor: input.trim() ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background .15s" }}>
              <FiSend size={17} />
            </button>
          </div>
        </div>

        {/* ── RIGHT: Stacked Cards ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

          {/* Notes Card */}
          <div style={{ background: "#fff", borderRadius: 20, border: "1px solid #E5E7EB", boxShadow: "0 4px 24px rgba(0,0,0,0.07)", overflow: "hidden" }}>
            <div style={{ padding: "14px 20px", borderBottom: "1px solid #F1F5F9", display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 30, height: 30, borderRadius: 10, background: "#EDE9FE", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <FiFileText size={14} color="#7C3AED" />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#041822" }}>Session Notes</p>
                <p style={{ margin: 0, fontSize: 11, color: "#94A3B8" }}>Key points & action items</p>
              </div>
            </div>
            <div style={{ padding: "16px 20px" }}>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
                placeholder="Write key points, resources, or action items for the student..."
                style={{ width: "100%", minHeight: 120, padding: "12px 14px", borderRadius: 12, border: "1px solid #E5E7EB", fontSize: 12, resize: "vertical", outline: "none", fontFamily: "inherit", lineHeight: 1.7, boxSizing: "border-box", background: "#F8FAFC", color: "#1E293B" }} />
              {notes.trim() && (
                <p style={{ margin: "8px 0 0", fontSize: 11, color: "#7C3AED", fontWeight: 600 }}>
                  ✓ {notes.trim().split(/\s+/).length} words
                </p>
              )}
            </div>
          </div>

          {/* Rating Card */}
          <div style={{ background: "#fff", borderRadius: 20, border: "1px solid #E5E7EB", boxShadow: "0 4px 24px rgba(0,0,0,0.07)", padding: "16px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <div style={{ width: 30, height: 30, borderRadius: 10, background: "#FEF3C7", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <FiStar size={14} color="#F59E0B" />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#041822" }}>Rate Session</p>
                <p style={{ margin: 0, fontSize: 11, color: "#94A3B8" }}>How was this session?</p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)}
                  style={{ flex: 1, height: 44, borderRadius: 12, border: `2px solid ${(hoverRating || rating) >= star ? "#F59E0B" : "#E5E7EB"}`, background: (hoverRating || rating) >= star ? "#FEF3C7" : "#F8FAFC", fontSize: 20, cursor: "pointer", transition: "all .15s", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {(hoverRating || rating) >= star ? "⭐" : "☆"}
                </button>
              ))}
            </div>
            {rating > 0 && (
              <div style={{ marginTop: 12, padding: "10px", background: "#FFFBEB", borderRadius: 10, border: "1px solid #FDE68A", textAlign: "center" }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#92400E" }}>{ratingLabels[rating]}</span>
                <span style={{ fontSize: 12, color: "#78350F" }}> · {rating}/5</span>
              </div>
            )}
          </div>

          {/* Actions Card */}
          <div style={{ background: "#fff", borderRadius: 20, border: "1px solid #E5E7EB", boxShadow: "0 4px 24px rgba(0,0,0,0.07)", padding: "16px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <div style={{ width: 30, height: 30, borderRadius: 10, background: "#DCFCE7", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <FiCheckCircle size={14} color="#16A34A" />
              </div>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#041822" }}>Actions</p>
            </div>

            {!completed ? (
              <button onClick={completeSession}
                style={{ padding: "13px", background: "#10B981", color: "#fff", border: "none", borderRadius: 14, cursor: "pointer", fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                <FiCheckCircle size={15} /> Complete Session
              </button>
            ) : (
              <div style={{ padding: "14px", background: "#DCFCE7", borderRadius: 14, border: "1px solid #BBF7D0", textAlign: "center" }}>
                <p style={{ margin: "0 0 3px", fontSize: 14, fontWeight: 800, color: "#16A34A" }}>✅ Session Completed!</p>
                <p style={{ margin: 0, fontSize: 11, color: "#166534" }}>Session #{completedCount} · {new Date().toLocaleDateString()}</p>
              </div>
            )}

            <button onClick={downloadCertificate} disabled={!completed}
              style={{ padding: "12px", background: completed ? "#1D546D" : "#F1F5F9", color: completed ? "#fff" : "#94A3B8", border: "none", borderRadius: 14, cursor: completed ? "pointer" : "not-allowed", fontWeight: 700, fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "background .15s" }}>
              <FiDownload size={15} /> Download Certificate
            </button>

            {!completed && (
              <p style={{ margin: 0, fontSize: 11, color: "#94A3B8", textAlign: "center" }}>Complete the session to unlock the certificate</p>
            )}
          </div>

          {/* Badge Card */}
          {badgeUnlocked && (
            <div style={{ background: "linear-gradient(135deg, #FEF3C7, #FDE68A)", borderRadius: 20, border: "1px solid #F59E0B", padding: "20px", textAlign: "center", boxShadow: "0 4px 20px rgba(245,158,11,0.2)" }}>
              <div style={{ fontSize: 38, marginBottom: 8 }}>🏆</div>
              <p style={{ margin: "0 0 4px", fontWeight: 800, fontSize: 15, color: "#92400E" }}>Mentor Badge Unlocked!</p>
              <p style={{ margin: 0, fontSize: 12, color: "#78350F" }}>{completedCount} sessions completed</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Session;
