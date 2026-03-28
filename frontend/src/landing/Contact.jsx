import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/gradlink-dark.png";

const BOT = "bot";
const USER = "user";

const botMsg = (text, extra = {}) => ({ from: BOT, text, ...extra });
const userMsg = (text) => ({ from: USER, text });

const STEPS = ["query", "name", "email", "role", "confirm"];

const Contact = () => {
  const navigate = useNavigate();
  const bottomRef = useRef(null);

  const [messages, setMessages] = useState([
    botMsg("👋 Hi there! I'm the GradLink Help Assistant.", { delay: 0 }),
    botMsg("I'm here to help you submit a query to our AMS Help Desk. Let's get started!", { delay: 600 }),
    botMsg("First, tell me — what's your query or issue? Describe it in as much detail as you like. 💬", { delay: 1200 }),
  ]);

  const [visibleCount, setVisibleCount] = useState(0);
  const [input, setInput] = useState("");
  const [step, setStep] = useState("query");
  const [formData, setFormData] = useState({ message: "", name: "", email: "", role: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [inputDisabled, setInputDisabled] = useState(true);

  // Reveal bot messages one by one with delay
  useEffect(() => {
    if (visibleCount < messages.length) {
      const msg = messages[visibleCount];
      const delay = msg.delay ?? 400;
      const timer = setTimeout(() => {
        setVisibleCount((c) => c + 1);
        if (visibleCount === messages.length - 1) setInputDisabled(false);
      }, delay);
      return () => clearTimeout(timer);
    } else {
      setInputDisabled(false);
    }
  }, [visibleCount, messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [visibleCount]);

  const pushMessages = (newMsgs) => {
    setInputDisabled(true);
    setMessages((prev) => [...prev, ...newMsgs]);
  };

  const handleSend = (value) => {
    const text = (value ?? input).trim();
    if (!text || inputDisabled || done) return;
    setInput("");

    const userMessage = userMsg(text);
  };

  const handleInputChange = (e) => setInput(e.target.value);
  const handleInputKeyDown = (e) => { if (e.key === "Enter") handleSend(); };
  const handleSendClick = () => handleSend();

    if (step === "query") {
      setFormData((f) => ({ ...f, message: text }));
      pushMessages([
        userMessage,
        botMsg("Got it! Thanks for sharing that. 📝", { delay: 400 }),
        botMsg("Now, could you tell me your full name?", { delay: 900 }),
      ]);
      setStep("name");

    } else if (step === "name") {
      setFormData((f) => ({ ...f, name: text }));
      pushMessages([
        userMessage,
        botMsg(`Nice to meet you, ${text}! 😊`, { delay: 400 }),
        botMsg("What's your email address so we can get back to you?", { delay: 900 }),
      ]);
      setStep("email");

    } else if (step === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
        pushMessages([
          userMessage,
          botMsg("Hmm, that doesn't look like a valid email. Could you double-check it? 🤔", { delay: 400 }),
        ]);
        return;
      }
      setFormData((f) => ({ ...f, email: text }));
      pushMessages([
        userMessage,
        botMsg("Perfect! One last thing — what's your role?", { delay: 400 }),
        botMsg("__ROLE_PICKER__", { delay: 900 }),
      ]);
      setStep("role");

    } else if (step === "confirm") {
      if (text.toLowerCase() === "edit") {
        pushMessages([
          userMessage,
          botMsg("No problem! Let's start over. What's your query?", { delay: 400 }),
        ]);
        setFormData({ message: "", name: "", email: "", role: "" });
        setStep("query");
      }
    }
  };

  const handleRolePick = (role) => {
    if (step !== "role") return;
    setFormData((f) => {
      const updated = { ...f, role };
      pushMessages([
        userMsg(role),
        botMsg("Great! Here's a summary of your inquiry:", { delay: 400 }),
        botMsg(`__SUMMARY__`, { delay: 900, summary: updated }),
        botMsg("Shall I go ahead and submit this? 🚀", { delay: 1400 }),
      ]);
      return updated;
    });
    setStep("confirm");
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
          botMsg("✅ Your inquiry has been submitted successfully!", { delay: 400 }),
          botMsg("Our AMS Help Desk team will get back to you at " + formData.email + " soon. Have a great day! 👋", { delay: 1000 }),
        ]);
        setDone(true);
      } else {
        pushMessages([botMsg("❌ Something went wrong. Please try again.", { delay: 400 })]);
        setInputDisabled(false);
      }
    } catch {
      pushMessages([botMsg("❌ Server error. Please try again later.", { delay: 400 })]);
      setInputDisabled(false);
    } finally {
      setLoading(false);
    }
  };

  const visibleMessages = messages.slice(0, visibleCount);
  const isTyping = visibleCount < messages.length;

  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif", background: "#F0F4F8", minHeight: "100vh" }}>

      {/* Header */}
      <div style={{ background: "#041822", height: 64, display: "flex", alignItems: "center", padding: "0 40px", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 1000 }}>
        <img src={logo} alt="GradLink" style={{ height: 48, cursor: "pointer" }} onClick={() => navigate("/")} />
        <div style={{ display: "flex", gap: 28 }}>
          {[["Home", "/"], ["About", "/about"], ["Alumni", "/alumni"], ["Events", "/events"], ["Mentorship", "/mentorship"], ["Contact", "/contact"]].map(([name, path]) => (
            <span key={name} onClick={() => navigate(path)}
              style={{ cursor: "pointer", fontSize: 14, fontWeight: 500, color: name === "Contact" ? "#5F9598" : "#E2E8F0" }}>
              {name}
            </span>
          ))}
        </div>
      </div>

      {/* Chat Container */}
      <div style={{ maxWidth: 720, margin: "40px auto", padding: "0 20px 40px" }}>

        {/* Chat Header */}
        <div style={{ background: "linear-gradient(135deg, #041822, #1D546D)", borderRadius: "20px 20px 0 0", padding: "20px 24px", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🤖</div>
          <div>
            <p style={{ margin: 0, fontWeight: 700, color: "#fff", fontSize: 16 }}>GradLink Help Assistant</p>
            <p style={{ margin: 0, fontSize: 12, color: "#93C5FD" }}>● Online — AMS Help Desk</p>
          </div>
        </div>

        {/* Messages */}
        <div style={{ background: "#fff", padding: "24px 20px", minHeight: 420, maxHeight: 520, overflowY: "auto", display: "flex", flexDirection: "column", gap: 12, borderLeft: "1px solid #E5E7EB", borderRight: "1px solid #E5E7EB" }}>
          {visibleMessages.map((msg, i) => {
            const isBot = msg.from === BOT;

            if (msg.text === "__ROLE_PICKER__") {
              return (
                <div key={i} style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
                  <BotBubble text="Please select your role:" />
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginLeft: 8 }}>
                    {["Alumni", "Faculty", "Student", "Admin"].map((role) => (
                      <button key={role} onClick={() => handleRolePick(role)}
                        disabled={step !== "role"}
                        style={{ padding: "8px 18px", borderRadius: 20, border: "2px solid #1D546D", background: step === "role" ? "#fff" : "#f3f4f6", color: "#1D546D", fontWeight: 600, fontSize: 13, cursor: step === "role" ? "pointer" : "default", transition: "all 0.2s" }}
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
                <div key={i} style={{ alignSelf: "flex-start", maxWidth: "80%" }}>
                  <div style={{ background: "#F0F9FF", border: "1px solid #BAE6FD", borderRadius: "4px 16px 16px 16px", padding: "14px 18px", fontSize: 13, lineHeight: 1.8 }}>
                    {[["📝 Query", msg.summary.message], ["👤 Name", msg.summary.name], ["📧 Email", msg.summary.email], ["🏷️ Role", msg.summary.role]].map(([label, val]) => (
                      <div key={label}><strong style={{ color: "#1D546D" }}>{label}:</strong> <span style={{ color: "#374151" }}>{val}</span></div>
                    ))}
                  </div>
                </div>
              );
            }

            return isBot
              ? <BotBubble key={i} text={msg.text} />
              : <UserBubble key={i} text={msg.text} />;
          })}

          {/* Typing indicator */}
          {isTyping && (
            <div style={{ alignSelf: "flex-start", display: "flex", alignItems: "center", gap: 6, padding: "10px 14px", background: "#F3F4F6", borderRadius: "4px 16px 16px 16px" }}>
              {[0, 1, 2].map((d) => (
                <span key={d} style={{ width: 7, height: 7, borderRadius: "50%", background: "#9CA3AF", display: "inline-block", animation: "bounce 1.2s infinite", animationDelay: `${d * 0.2}s` }} />
              ))}
            </div>
          )}

          {/* Confirm / Submit buttons */}
          {step === "confirm" && !done && !isTyping && (
            <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
              <button onClick={handleSubmit} disabled={loading}
                style={{ padding: "10px 24px", background: "#1D546D", color: "#fff", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1 }}>
                {loading ? "Submitting..." : "✅ Yes, Submit"}
              </button>
              <button onClick={() => handleSend("edit")} disabled={loading}
                style={{ padding: "10px 20px", background: "#fff", color: "#1D546D", border: "2px solid #1D546D", borderRadius: 10, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
                ✏️ Edit
              </button>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Bar */}
        <div style={{ background: "#F9FAFB", border: "1px solid #E5E7EB", borderTop: "none", borderRadius: "0 0 20px 20px", padding: "14px 16px", display: "flex", gap: 10 }}>
          <input
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleInputKeyDown}
            disabled={inputDisabled || step === "role" || step === "confirm" || done}
            placeholder={
              done ? "Inquiry submitted ✅" :
              step === "role" ? "Select a role above..." :
              step === "confirm" ? "Use the buttons above..." :
              step === "query" ? "Type your query here..." :
              step === "name" ? "Enter your full name..." :
              step === "email" ? "Enter your email address..." : "Type a message..."
            }
            style={{ flex: 1, padding: "10px 16px", borderRadius: 10, border: "1px solid #E5E7EB", fontSize: 14, outline: "none", background: (inputDisabled || step === "role" || step === "confirm" || done) ? "#F3F4F6" : "#fff", color: "#111827" }}
          />
          <button onClick={handleSendClick}
            disabled={inputDisabled || step === "role" || step === "confirm" || done || !input.trim()}
            style={{ padding: "10px 20px", background: "#1D546D", color: "#fff", border: "none", borderRadius: 10, fontWeight: 600, fontSize: 14, cursor: "pointer", opacity: (!input.trim() || inputDisabled || step === "role" || step === "confirm" || done) ? 0.5 : 1 }}>
            Send
          </button>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
};

const BotBubble = ({ text }) => (
  <div style={{ alignSelf: "flex-start", maxWidth: "75%", background: "#F3F4F6", borderRadius: "4px 16px 16px 16px", padding: "10px 14px", fontSize: 14, color: "#111827", lineHeight: 1.6 }}>
    {text}
  </div>
);

const UserBubble = ({ text }) => (
  <div style={{ alignSelf: "flex-end", maxWidth: "75%", background: "#1D546D", borderRadius: "16px 4px 16px 16px", padding: "10px 14px", fontSize: 14, color: "#fff", lineHeight: 1.6 }}>
    {text}
  </div>
);

export default Contact;
