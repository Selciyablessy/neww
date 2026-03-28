import React, { useState, useEffect, useRef } from "react";

const BOT = "bot";
const USER = "user";

const botMsg = (text, extra = {}) => ({ from: BOT, text, ...extra });
const userMsg = (text) => ({ from: USER, text });

const INITIAL_MESSAGES = [
  botMsg("👋 Hi! I'm the GradLink Help Assistant.", { delay: 0 }),
  botMsg("What's your query or issue? I'll pass it to our Help Desk. 💬", { delay: 700 }),
];

const ChatWidget = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [visibleCount, setVisibleCount] = useState(0);
  const [input, setInput] = useState("");
  const [step, setStep] = useState("query");
  const [formData, setFormData] = useState({ message: "", name: "", email: "", role: "" });
  const [inputDisabled, setInputDisabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Reveal bot messages one by one
  useEffect(() => {
    if (!open) return;
    if (visibleCount < messages.length) {
      const delay = messages[visibleCount].delay ?? 500;
      const t = setTimeout(() => setVisibleCount((c) => c + 1), delay);
      return () => clearTimeout(t);
    } else {
      setInputDisabled(false);
    }
  }, [open, visibleCount, messages]);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [visibleCount, open]);

  // Auto-focus input when it becomes enabled
  useEffect(() => {
    if (!inputDisabled && !done && step !== "role" && step !== "confirm") {
      inputRef.current?.focus();
    }
  }, [inputDisabled, step, done]);

  // Reset when opened fresh
  const handleOpen = () => {
    setOpen(true);
  };

  const pushMessages = (newMsgs) => {
    setInputDisabled(true);
    setMessages((prev) => [...prev, ...newMsgs]);
  };

  const handleSend = (value) => {
    const text = (value ?? input).trim();
    if (!text || inputDisabled || done) return;
    setInput("");
    setTimeout(() => inputRef.current?.focus(), 50);

    if (step === "query") {
      setFormData((f) => ({ ...f, message: text }));
      pushMessages([
        userMsg(text),
        botMsg("Got it! 📝 Now, what's your full name?", { delay: 500 }),
      ]);
      setStep("name");

    } else if (step === "name") {
      setFormData((f) => ({ ...f, name: text }));
      pushMessages([
        userMsg(text),
        botMsg(`Nice to meet you, ${text}! What's your email address?`, { delay: 500 }),
      ]);
      setStep("email");

    } else if (step === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
        pushMessages([
          userMsg(text),
          botMsg("That doesn't look like a valid email. Please try again. 🤔", { delay: 400 }),
        ]);
        return;
      }
      setFormData((f) => ({ ...f, email: text }));
      pushMessages([
        userMsg(text),
        botMsg("Almost done! Please select your role below 👇", { delay: 500 }),
        botMsg("__ROLE_PICKER__", { delay: 1000 }),
      ]);
      setStep("role");
    }
  };

  const handleRolePick = (role) => {
    if (step !== "role") return;
    setStep("confirm");
    const updated = { ...formData, role };
    setFormData(updated);
    pushMessages([
      userMsg(role),
      botMsg("Here's your summary:", { delay: 400 }),
      botMsg("__SUMMARY__", { delay: 900, summary: updated }),
      botMsg("Ready to submit? 🚀", { delay: 1400 }),
    ]);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setInputDisabled(true);
    try {
      const res = await fetch("http://localhost:8080/api/contact/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        pushMessages([
          botMsg("✅ Submitted! Our team will reach you at " + formData.email + " soon.", { delay: 400 }),
          botMsg("Have a great day! 👋", { delay: 1000 }),
        ]);
        setDone(true);
      } else {
        const errText = await res.text();
        pushMessages([botMsg("❌ " + (errText || "Something went wrong. Please try again."), { delay: 400 })]);
        pushMessages([botMsg("Please click ✏️ Edit to correct your details and try again.", { delay: 900 })]);
        setStep("confirm");
        setInputDisabled(false);
      }
    } catch {
      pushMessages([botMsg("❌ Server error. Please try again later.", { delay: 400 })]);
      setInputDisabled(false);
    } finally {
      setLoading(false);
    }
  };

  const handleRestart = () => {
    setMessages(INITIAL_MESSAGES);
    setVisibleCount(0);
    setStep("query");
    setFormData({ message: "", name: "", email: "", role: "" });
    setInputDisabled(true);
    setDone(false);
    setInput("");
  };

  const handleCloseAttempt = () => {
    // Check if form has any data entered
    const hasData = formData.message || formData.name || formData.email || formData.role;
    // If form is incomplete (has data but not all fields filled), show confirmation
    if (hasData && (!formData.message || !formData.name || !formData.email || !formData.role || step !== "confirm")) {
      setShowCloseConfirm(true);
    } else {
      // Either no data entered or form is complete, just close
      setOpen(false);
      setShowCloseConfirm(false);
    }
  };

  const handleConfirmClose = () => {
    setOpen(false);
    setShowCloseConfirm(false);
    // Reset form when closing
    setMessages(INITIAL_MESSAGES);
    setVisibleCount(0);
    setStep("query");
    setFormData({ message: "", name: "", email: "", role: "" });
    setInput("");
  };

  const visibleMessages = messages.slice(0, visibleCount);
  const isTyping = visibleCount < messages.length;

  const placeholder =
    done ? "Chat ended ✅" :
    step === "role" ? "Select a role above..." :
    step === "confirm" ? "Use the buttons above..." :
    step === "query" ? "Describe your query..." :
    step === "name" ? "Your full name..." :
    step === "email" ? "Your email address..." : "";

  const inputLocked = inputDisabled || step === "role" || step === "confirm" || done;

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => open ? handleCloseAttempt() : setOpen(true)}
        style={{
          position: "fixed", bottom: 28, right: 28, zIndex: 9999,
          width: 56, height: 56, borderRadius: "50%",
          background: "linear-gradient(135deg, #0F1E2E, #1D546D)",
          border: "none", cursor: "pointer",
          boxShadow: "0 6px 24px rgba(29,84,109,0.45)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 24, transition: "transform 0.2s",
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.1)"}
        onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
        title="GradLink Help Assistant"
      >
        {open ? "✕" : "🤖"}
      </button>

      {/* Unread dot when closed */}
      {!open && (
        <span style={{
          position: "fixed", bottom: 72, right: 26, zIndex: 10000,
          width: 12, height: 12, borderRadius: "50%", background: "#EF4444",
          border: "2px solid #fff",
        }} />
      )}

      {/* Chat Popup Card */}
      {open && (
        <div style={{
          position: "fixed", bottom: 96, right: 28, zIndex: 9998,
          width: 360, borderRadius: 20,
          boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
          display: "flex", flexDirection: "column",
          overflow: "hidden", fontFamily: "'Segoe UI', sans-serif",
          animation: "popIn 0.25s ease",
        }}>

          {/* Header */}
          <div style={{
            background: "linear-gradient(135deg, #0F1E2E, #1D546D)",
            padding: "14px 18px", display: "flex", alignItems: "center", gap: 12,
          }}>
            <div style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🤖</div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontWeight: 700, color: "#fff", fontSize: 14 }}>GradLink Assistant</p>
              <p style={{ margin: 0, fontSize: 11, color: "#93C5FD" }}>● Online — AMS Help Desk</p>
            </div>
            {done && (
              <button onClick={handleRestart}
                style={{ background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", borderRadius: 8, padding: "4px 10px", fontSize: 11, cursor: "pointer", fontWeight: 600 }}>
                New Chat
              </button>
            )}
            <button onClick={handleCloseAttempt}
              style={{ background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", borderRadius: 8, padding: "4px 10px", fontSize: 14, cursor: "pointer", fontWeight: 600, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>
              ✕
            </button>
          </div>

          {/* Messages */}
          <div style={{
            background: "#fff", padding: "14px 14px 10px",
            height: 320, overflowY: "auto",
            display: "flex", flexDirection: "column", gap: 10,
          }}>
            {visibleMessages.map((msg, i) => {
              if (msg.text === "__ROLE_PICKER__") {
                return (
                  <div key={i} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <BotBubble text="Select your role:" />
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", paddingLeft: 4 }}>
                      {["Alumni", "Faculty", "Student", "Admin"].map((role) => (
                        <button key={role} onClick={() => handleRolePick(role)}
                          disabled={step !== "role"}
                          style={{
                            padding: "6px 14px", borderRadius: 20,
                            border: "2px solid #1D546D",
                            background: step === "role" ? "#fff" : "#f3f4f6",
                            color: "#1D546D", fontWeight: 600, fontSize: 12,
                            cursor: step === "role" ? "pointer" : "default",
                          }}
                          onMouseEnter={(e) => { if (step === "role") { e.target.style.background = "#1D546D"; e.target.style.color = "#fff"; }}}
                          onMouseLeave={(e) => { if (step === "role") { e.target.style.background = "#fff"; e.target.style.color = "#1D546D"; }}}
                        >{role}</button>
                      ))}
                    </div>
                  </div>
                );
              }

              if (msg.text === "__SUMMARY__") {
                return (
                  <div key={i} style={{ alignSelf: "flex-start", maxWidth: "90%" }}>
                    <div style={{ background: "#F0F9FF", border: "1px solid #BAE6FD", borderRadius: "4px 14px 14px 14px", padding: "10px 14px", fontSize: 12, lineHeight: 1.9 }}>
                      {[["📝", "Query", msg.summary.message], ["👤", "Name", msg.summary.name], ["📧", "Email", msg.summary.email], ["🏷️", "Role", msg.summary.role]].map(([icon, label, val]) => (
                        <div key={label}><strong style={{ color: "#1D546D" }}>{icon} {label}:</strong> <span style={{ color: "#374151" }}>{val}</span></div>
                      ))}
                    </div>
                  </div>
                );
              }

              return msg.from === BOT
                ? <BotBubble key={i} text={msg.text} />
                : <UserBubble key={i} text={msg.text} />;
            })}

            {/* Typing dots */}
            {isTyping && (
              <div style={{ alignSelf: "flex-start", display: "flex", gap: 4, padding: "8px 12px", background: "#F3F4F6", borderRadius: "4px 14px 14px 14px" }}>
                {[0, 1, 2].map((d) => (
                  <span key={d} style={{ width: 6, height: 6, borderRadius: "50%", background: "#9CA3AF", display: "inline-block", animation: "bounce 1.2s infinite", animationDelay: `${d * 0.2}s` }} />
                ))}
              </div>
            )}

            {/* Confirm buttons */}
            {step === "confirm" && !done && !isTyping && (
              <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                <button onClick={handleSubmit} disabled={loading}
                  style={{ flex: 1, padding: "9px", background: "#1D546D", color: "#fff", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1 }}>
                  {loading ? "Submitting..." : "✅ Submit"}
                </button>
                <button onClick={handleRestart} disabled={loading}
                  style={{ flex: 1, padding: "9px", background: "#fff", color: "#1D546D", border: "2px solid #1D546D", borderRadius: 10, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                  ✏️ Edit
                </button>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{ background: "#F9FAFB", borderTop: "1px solid #E5E7EB", padding: "10px 12px", display: "flex", gap: 8 }}>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              disabled={inputLocked}
              placeholder={placeholder}
              autoComplete="off"
              style={{
                flex: 1, padding: "9px 13px", borderRadius: 10,
                border: `1px solid ${inputLocked ? "#E5E7EB" : "#1D546D"}`,
                fontSize: 13, outline: "none",
                background: inputLocked ? "#F3F4F6" : "#fff", color: "#111827",
                transition: "border 0.2s",
              }}
            />
            <button onClick={() => handleSend()}
              disabled={inputLocked || !input.trim()}
              style={{
                padding: "9px 14px", background: "#1D546D", color: "#fff",
                border: "none", borderRadius: 10, fontWeight: 600, fontSize: 13,
                cursor: "pointer", opacity: (inputLocked || !input.trim()) ? 0.45 : 1,
              }}>
              ➤
            </button>
          </div>
        </div>
      )}

      {/* Close Confirmation Modal */}
      {showCloseConfirm && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(0, 0, 0, 0.5)", zIndex: 10001,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <div style={{
            background: "#fff", borderRadius: 16, padding: "28px 24px",
            maxWidth: 360, boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            textAlign: "center", fontFamily: "'Segoe UI', sans-serif",
          }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>⚠️</div>
            <h3 style={{ margin: "0 0 12px", color: "#111827", fontSize: 18, fontWeight: 700 }}>Hold on!</h3>
            <p style={{ margin: "0 0 20px", color: "#6B7280", fontSize: 14, lineHeight: 1.6 }}>
              If you close now, your query won't be sent to admin. Are you sure you want to leave?
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setShowCloseConfirm(false)}
                style={{
                  flex: 1, padding: "10px", background: "#1D546D", color: "#fff",
                  border: "none", borderRadius: 10, fontWeight: 700, fontSize: 14,
                  cursor: "pointer", transition: "opacity 0.2s",
                }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = "0.8"}
                onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
              >
                Keep Editing
              </button>
              <button onClick={handleConfirmClose}
                style={{
                  flex: 1, padding: "10px", background: "#fff", color: "#DC2626",
                  border: "2px solid #DC2626", borderRadius: 10, fontWeight: 700, fontSize: 14,
                  cursor: "pointer", transition: "all 0.2s",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "#FEE2E2"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "#fff"; }}
              >
                Close Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-5px); }
        }
        @keyframes popIn {
          from { opacity: 0; transform: translateY(16px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </>
  );
};

const BotBubble = ({ text }) => (
  <div style={{ alignSelf: "flex-start", maxWidth: "82%", background: "#F3F4F6", borderRadius: "4px 14px 14px 14px", padding: "9px 13px", fontSize: 13, color: "#111827", lineHeight: 1.6 }}>
    {text}
  </div>
);

const UserBubble = ({ text }) => (
  <div style={{ alignSelf: "flex-end", maxWidth: "82%", background: "#1D546D", borderRadius: "14px 4px 14px 14px", padding: "9px 13px", fontSize: 13, color: "#fff", lineHeight: 1.6 }}>
    {text}
  </div>
);

export default ChatWidget;
