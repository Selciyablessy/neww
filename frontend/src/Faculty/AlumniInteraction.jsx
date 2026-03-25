import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import logoLight from "../assets/gradlink-dark.png";
import {
  FiSearch, FiSend, FiUsers, FiCalendar, FiUserCheck,
  FiBarChart2, FiUser, FiBookOpen, FiTrendingUp, FiActivity,
} from "react-icons/fi";

/* ── Shared nav items (same across all faculty pages) ── */
const NAV = [
  { label: "Manage Students",   icon: <FiBookOpen size={15} />,  path: "/manage-students" },
  { label: "Alumni Interaction",icon: <FiUsers size={15} />,     path: "/alumni-interaction" },
  { label: "Manage Events",     icon: <FiCalendar size={15} />,  path: "/manage-events" },
  { label: "Mentorship Panel",  icon: <FiUserCheck size={15} />, path: "/mentorship" },
  { label: "Reports & Analytics", icon: <FiBarChart2 size={15} />, path: "/reports" },
  { label: "Faculty Profile",   icon: <FiUser size={15} />,      path: "/faculty-profile" },
];

const CHART_COLORS = ["#1D546D","#5F9598","#3B82F6","#10B981","#F59E0B","#8B5CF6","#EC4899"];

/* ── Horizontal bar chart row ── */
const BarRow = ({ label, count, max, color, textColor, borderColor }) => (
  <div style={{ marginBottom: "11px" }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
      <span style={{ fontSize: "13px", color: textColor, fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: "13px", color: textColor, fontWeight: 600, opacity: 0.7 }}>{count}</span>
    </div>
    <div style={{ height: "7px", background: borderColor, borderRadius: "99px", overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${(count / max) * 100}%`, background: color, borderRadius: "99px", transition: "width 0.6s ease" }} />
    </div>
  </div>
);

const AlumniInteraction = () => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { theme, toggleTheme, colors } = useTheme();

  const faculty = JSON.parse(localStorage.getItem("user") || "{}");

  /* ── data ── */
  const [alumni,        setAlumni]        = useState([]);
  const [allConnects,   setAllConnects]   = useState([]);
  const [connectStatus, setConnectStatus] = useState({});
  const [search,        setSearch]        = useState("");

  /* ── chat ── */
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [messages,       setMessages]       = useState([]);
  const [input,          setInput]          = useState("");
  const messagesEndRef = useRef(null);

  /* ── fetch alumni + all connect requests ── */
  useEffect(() => {
    window.scrollTo(0, 0);
    fetch("http://localhost:8080/api/alumni/status/Approved")
      .then(r => r.ok ? r.json() : []).then(d => setAlumni(Array.isArray(d) ? d : [])).catch(console.error);
    fetch("http://localhost:8080/api/connect/all")
      .then(r => r.ok ? r.json() : []).then(d => setAllConnects(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  /* ── poll connect status per alumni ── */
  useEffect(() => {
    if (!alumni.length || !faculty.id) return;
    const poll = () => {
      alumni.forEach(a => {
        fetch(`http://localhost:8080/api/connect/status?facultyId=${faculty.id}&alumniId=${a.id}`)
          .then(r => r.ok ? r.json() : null)
          .then(d => { if (d?.id) setConnectStatus(p => ({ ...p, [a.id]: d })); })
          .catch(() => {});
      });
    };
    poll();
    const id = setInterval(poll, 4000);
    return () => clearInterval(id);
  }, [alumni, faculty.id]);

  /* ── poll messages ── */
  useEffect(() => {
    if (!selectedAlumni) return;
    fetchMessages();
    const id = setInterval(fetchMessages, 3000);
    return () => clearInterval(id);
  }, [selectedAlumni]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const fetchMessages = () =>
    fetch(`http://localhost:8080/api/chat/faculty-conversation?facultyId=${faculty.id}&userId=${selectedAlumni.id}&userRole=Alumni`)
      .then(r => r.ok ? r.json() : []).then(d => setMessages(Array.isArray(d) ? d : [])).catch(console.error);

  const handleConnect = (a) => {
    const s = connectStatus[a.id]?.status;
    if (s === "ACCEPTED") { setSelectedAlumni(a); return; }
    if (s === "PENDING" || s === "REJECTED") return;
    fetch("http://localhost:8080/api/connect/send", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ facultyId: faculty.id, alumniId: a.id }),
    }).then(r => r.json()).then(d => setConnectStatus(p => ({ ...p, [a.id]: d }))).catch(console.error);
  };

  const sendMessage = async () => {
    if (!input.trim() || !selectedAlumni) return;
    await fetch("http://localhost:8080/api/chat/send", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ facultyId: faculty.id, userId: selectedAlumni.id, userRole: "Alumni", message: input.trim(), senderType: "Faculty" }),
    });
    setInput(""); fetchMessages();
  };

  const handleKeyDown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  const btnLabel = id => ({ ACCEPTED: "Chat", PENDING: "Pending…", REJECTED: "Rejected" }[connectStatus[id]?.status] ?? "Connect");
  const btnStyle = id => {
    const s = connectStatus[id]?.status;
    const base = { padding: "6px 16px", borderRadius: "8px", border: "none", fontWeight: "600", fontSize: "13px", cursor: "pointer" };
    if (s === "ACCEPTED") return { ...base, background: "#10B981", color: "#fff" };
    if (s === "PENDING")  return { ...base, background: "#F59E0B", color: "#fff", cursor: "not-allowed" };
    if (s === "REJECTED") return { ...base, background: "#EF4444", color: "#fff", cursor: "not-allowed" };
    return { ...base, background: "#1D546D", color: "#fff" };
  };

  /* ── analytics derived ── */
  const filtered = alumni.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    (a.department || "").toLowerCase().includes(search.toLowerCase())
  );

  const deptMap = {};
  alumni.forEach(a => { const d = a.department || "Unknown"; deptMap[d] = (deptMap[d] || 0) + 1; });
  const deptEntries = Object.entries(deptMap).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxDept = deptEntries[0]?.[1] || 1;

  const batchMap = {};
  alumni.forEach(a => { const b = a.batch || "Unknown"; batchMap[b] = (batchMap[b] || 0) + 1; });
  const batchEntries = Object.entries(batchMap).sort((a, b) => a[0].localeCompare(b[0])).slice(-7);
  const maxBatch = Math.max(...batchEntries.map(([, v]) => v), 1);

  const myConnects   = allConnects.filter(c => String(c.facultyId) === String(faculty.id));
  const accepted     = myConnects.filter(c => c.status === "ACCEPTED").length;
  const pending      = myConnects.filter(c => c.status === "PENDING").length;
  const rejected     = myConnects.filter(c => c.status === "REJECTED").length;

  /* ── card style ── */
  const card = { background: colors.card, borderRadius: "12px", border: `1px solid ${colors.border}`, padding: "20px", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" };

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: colors.bg, minHeight: "100vh" }}>

      {/* ══ HEADER ══ */}
      <header style={{ background: "#041822", borderBottom: `1px solid ${colors.border}` }}>
        <div style={{ maxWidth: "1250px", margin: "0 auto", padding: "0 24px", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div onClick={() => navigate("/faculty-dashboard")} style={{ display: "flex", alignItems: "center", cursor: "pointer", gap: "8px" }}>
            <img src={logoLight} alt="GradLink" style={{ height: "48px", width: "auto", objectFit: "contain", display: "block" }} />
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: "26px", fontSize: "14px", fontWeight: "500" }}>
            {NAV.map((item, i) => {
              const active = location.pathname === item.path;
              return (
                <div key={i} onClick={() => navigate(item.path)}
                  style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", color: active ? colors.accent : "#E2E8F0", fontWeight: active ? "600" : "500", borderBottom: active ? `2px solid ${colors.accent}` : "2px solid transparent", paddingBottom: "4px", transition: "all 0.2s ease" }}>
                  {item.icon}<span>{item.label}</span>
                </div>
              );
            })}
          </nav>
        </div>
      </header>

      {/* ══ BODY ══ */}
      <div style={{ maxWidth: "1250px", margin: "0 auto", padding: "28px 24px 48px" }}>

        <h1 style={{ margin: 0, fontSize: "24px", fontWeight: 700, color: colors.textPrimary }}>Alumni Interaction</h1>

        {/* ══ ANALYTICS SECTION ══ */}
        <div style={{ marginTop: "24px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "10px" }}>
          <FiBarChart2 size={20} color="#1D546D" />
          <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: colors.textPrimary }}>Alumni Analytics</h2>
        </div>

        {/* KPI row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px", marginBottom: "20px" }}>
          {[
            { label: "Total Alumni",   value: alumni.length, color: "#1D546D", icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg> },
            { label: "My Connections", value: accepted,      color: "#10B981", icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
            { label: "Pending",        value: pending,       color: "#F59E0B", icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
            { label: "Rejected",       value: rejected,      color: "#EF4444", icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg> },
          ].map((k, i) => (
            <div key={i} style={{ ...card, display: "flex", alignItems: "center", gap: "14px" }}>
              <div style={{ width: "44px", height: "44px", borderRadius: "10px", background: `${k.color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px", flexShrink: 0 }}>
                {k.icon}
              </div>
              <div>
                <p style={{ margin: 0, fontSize: "24px", fontWeight: 700, color: colors.textPrimary, lineHeight: 1 }}>{k.value}</p>
                <p style={{ margin: "4px 0 0", fontSize: "12px", color: colors.textSecondary }}>{k.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px", marginBottom: "32px" }}>
          <div style={card}>
            <p style={{ margin: "0 0 14px", fontWeight: 700, fontSize: "14px", color: colors.textPrimary, display: "flex", alignItems: "center", gap: "7px" }}>
              <FiTrendingUp size={15} color="#1D546D" /> By Department
            </p>
            {deptEntries.length === 0
              ? <p style={{ color: colors.textSecondary, fontSize: "13px" }}>No data yet.</p>
              : deptEntries.map(([dept, count], i) => (
                <BarRow key={dept} label={dept} count={count} max={maxDept}
                  color={CHART_COLORS[i % CHART_COLORS.length]}
                  textColor={colors.textPrimary} borderColor={colors.border} />
              ))
            }
          </div>
          <div style={card}>
            <p style={{ margin: "0 0 14px", fontWeight: 700, fontSize: "14px", color: colors.textPrimary, display: "flex", alignItems: "center", gap: "7px" }}>
              <FiBarChart2 size={15} color="#1D546D" /> By Batch Year
            </p>
            {batchEntries.length === 0
              ? <p style={{ color: colors.textSecondary, fontSize: "13px" }}>No data yet.</p>
              : (
                <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", height: "120px", paddingBottom: "22px", position: "relative" }}>
                  {batchEntries.map(([batch, count], i) => (
                    <div key={batch} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", height: "100%" }}>
                      <span style={{ fontSize: "10px", color: colors.textSecondary, fontWeight: 600, marginBottom: "2px" }}>{count}</span>
                      <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end" }}>
                        <div style={{ width: "100%", height: `${(count / maxBatch) * 100}%`, minHeight: "4px", background: CHART_COLORS[i % CHART_COLORS.length], borderRadius: "4px 4px 0 0", transition: "height 0.6s ease" }} />
                      </div>
                      <span style={{ fontSize: "9px", color: colors.textSecondary, position: "absolute", bottom: 0 }}>{batch}</span>
                    </div>
                  ))}
                </div>
              )
            }
          </div>
          <div style={card}>
            <p style={{ margin: "0 0 14px", fontWeight: 700, fontSize: "14px", color: colors.textPrimary, display: "flex", alignItems: "center", gap: "7px" }}>
              <FiActivity size={15} color="#F59E0B" /> My Connect Requests
            </p>
            {myConnects.length === 0
              ? <p style={{ color: colors.textSecondary, fontSize: "13px" }}>No requests sent yet.</p>
              : (
                <>
                  {[
                    { label: "Accepted", count: accepted, color: "#10B981" },
                    { label: "Pending",  count: pending,  color: "#F59E0B" },
                    { label: "Rejected", count: rejected, color: "#EF4444" },
                  ].map(item => (
                    <div key={item.label} style={{ marginBottom: "12px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                        <span style={{ fontSize: "13px", color: colors.textPrimary, fontWeight: 500 }}>{item.label}</span>
                        <span style={{ fontSize: "13px", fontWeight: 700, color: item.color }}>{item.count}</span>
                      </div>
                      <div style={{ height: "8px", background: colors.border, borderRadius: "99px", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: myConnects.length ? `${(item.count / myConnects.length) * 100}%` : "0%", background: item.color, borderRadius: "99px", transition: "width 0.6s ease" }} />
                      </div>
                    </div>
                  ))}
                  <p style={{ margin: "10px 0 0", fontSize: "12px", color: colors.textSecondary }}>
                    {myConnects.length} total · {myConnects.length ? Math.round((accepted / myConnects.length) * 100) : 0}% acceptance rate
                  </p>
                </>
              )
            }
          </div>
        </div>

        {/* Search */}
        <div style={{ ...card, padding: "14px 16px", marginTop: "8px", marginBottom: "18px" }}>
          <div style={{ position: "relative" }}>
            <FiSearch style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: colors.textSecondary }} />
            <input type="text" placeholder="Search by name or department…" value={search} onChange={e => setSearch(e.target.value)}
              style={{ width: "100%", padding: "10px 10px 10px 36px", borderRadius: "8px", border: `1px solid ${colors.border}`, fontSize: "14px", boxSizing: "border-box", background: colors.bg, color: colors.textPrimary, outline: "none" }} />
          </div>
        </div>

        {/* Alumni Table */}
        <div style={{ ...card, padding: 0, overflow: "hidden", marginBottom: "24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1.5fr 1fr 1.2fr", padding: "13px 20px", background: colors.bg, fontWeight: 600, fontSize: "13px", color: "#1D546D", gap: "16px" }}>
            <span>Name</span><span>Email</span><span>Department</span>
            <span style={{ textAlign: "center" }}>Batch</span>
            <span style={{ textAlign: "center" }}>Action</span>
          </div>
          {filtered.length === 0
            ? <p style={{ padding: "24px", textAlign: "center", color: colors.textSecondary }}>No alumni found.</p>
            : filtered.map((a, i) => (
              <div key={a.id} style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1.5fr 1fr 1.2fr", padding: "13px 20px", borderTop: `1px solid ${colors.border}`, background: i % 2 === 0 ? colors.card : colors.bg, alignItems: "center", gap: "16px" }}>
                <span style={{ fontWeight: 600, color: colors.textPrimary }}>{a.name}</span>
                <span style={{ color: colors.textSecondary, fontSize: "13px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.email}</span>
                <span style={{ color: colors.textSecondary, fontSize: "13px" }}>{a.department || "—"}</span>
                <span style={{ textAlign: "center", color: colors.textSecondary, fontSize: "13px" }}>{a.batch || "—"}</span>
                <div style={{ textAlign: "center" }}>
                  <button onClick={() => handleConnect(a)} style={btnStyle(a.id)}>{btnLabel(a.id)}</button>
                </div>
              </div>
            ))
          }
        </div>

        {/* Chat panel */}
        {selectedAlumni && connectStatus[selectedAlumni.id]?.status === "ACCEPTED" && (
          <div style={{ ...card, padding: 0, overflow: "hidden", height: "440px", display: "flex", flexDirection: "column", marginBottom: "24px" }}>
            <div style={{ padding: "13px 18px", borderBottom: `1px solid ${colors.border}`, display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#3B82F620", color: "#3B82F6", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "15px" }}>
                {selectedAlumni.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: 600, fontSize: "14px", color: colors.textPrimary }}>{selectedAlumni.name}</p>
                <p style={{ margin: 0, fontSize: "12px", color: colors.textSecondary }}>{selectedAlumni.email} · Alumni</p>
              </div>
              <button onClick={() => setSelectedAlumni(null)} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: colors.textSecondary, display: "flex", alignItems: "center", padding: "4px" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
              {messages.length === 0
                ? <p style={{ textAlign: "center", color: colors.textSecondary, fontSize: "13px", marginTop: "40px" }}>Connection accepted! Say hello 👋</p>
                : messages.map(msg => {
                  const mine = msg.senderType === "Faculty";
                  return (
                    <div key={msg.id} style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start" }}>
                      <div style={{ maxWidth: "65%", padding: "10px 14px", borderRadius: mine ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: mine ? "#1D546D" : colors.bg, color: mine ? "#fff" : colors.textPrimary, fontSize: "14px", lineHeight: 1.5, boxShadow: "0 1px 4px rgba(0,0,0,0.07)" }}>
                        <p style={{ margin: 0 }}>{msg.message}</p>
                        <p style={{ margin: "4px 0 0", fontSize: "11px", opacity: 0.65, textAlign: "right" }}>
                          {new Date(msg.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  );
                })
              }
              <div ref={messagesEndRef} />
            </div>
            <div style={{ padding: "12px 16px", borderTop: `1px solid ${colors.border}`, display: "flex", gap: "10px", alignItems: "flex-end", background: colors.card }}>
              <textarea rows={1} value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
                placeholder={`Message ${selectedAlumni.name}…`}
                style={{ flex: 1, padding: "10px 14px", borderRadius: "10px", border: `1px solid ${colors.border}`, fontSize: "14px", resize: "none", outline: "none", fontFamily: "Segoe UI, sans-serif", background: colors.bg, color: colors.textPrimary }} />
              <button onClick={sendMessage} disabled={!input.trim()}
                style={{ padding: "10px 16px", background: input.trim() ? "#1D546D" : "#E5E7EB", color: input.trim() ? "#fff" : "#9CA3AF", border: "none", borderRadius: "10px", cursor: input.trim() ? "pointer" : "not-allowed", display: "flex", alignItems: "center", gap: "6px", fontWeight: 600 }}>
                <FiSend size={15} /> Send
              </button>
            </div>
          </div>
        )}

        {selectedAlumni && connectStatus[selectedAlumni.id]?.status === "PENDING" && (
          <div style={{ ...card, textAlign: "center", padding: "36px", marginBottom: "24px" }}>
            <div style={{ marginBottom: "10px", display: "flex", justifyContent: "center" }}>
            <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
            <p style={{ fontWeight: 600, fontSize: "16px", color: colors.textPrimary, margin: 0 }}>Request sent to {selectedAlumni.name}</p>
            <p style={{ color: colors.textSecondary, fontSize: "14px", marginTop: "6px" }}>Waiting for them to accept…</p>
          </div>
        )}

      </div>
    </div>
  );
};

export default AlumniInteraction;
