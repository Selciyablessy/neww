import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StudentHeader from "./StudentHeader";

/* ── Inline SVG Icons ── */
const IcClock    = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const IcCheck    = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
const IcX        = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IcUser     = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const IcCal      = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
const IcLink     = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>;
const IcNote     = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>;
const IcChat     = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
const IcTool     = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>;

/* stat card SVGs — larger */
const IcClipboard = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>;
const IcHourglass = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/></svg>;
const IcGrad      = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>;
const IcCalBig    = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
const IcEmpty     = () => <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>;

const MyMentorship = () => {
  const navigate = useNavigate();
  const student = JSON.parse(localStorage.getItem("user") || "{}");

  const [mentorships, setMentorships] = useState([]);
  const [alumniMap, setAlumniMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [scheduledSessions, setScheduledSessions] = useState([]);
  const [filter, setFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const PER_PAGE = 5;

  useEffect(() => {
    if (!student.id) { setLoading(false); return; }
    Promise.all([
      fetch(`http://localhost:8080/api/mentorship/student/${student.id}`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/mentorship-sessions/student/${student.id}`).then(r => r.ok ? r.json() : []),
    ]).then(([reqs, sessions]) => {
      const list = Array.isArray(reqs) ? reqs : [];
      setMentorships(list);
      setScheduledSessions(Array.isArray(sessions) ? sessions : []);
      const alumniIds = [...new Set(list.filter(r => r.alumniId && r.status === "Accepted").map(r => r.alumniId))];
      return Promise.all(alumniIds.map(id =>
        fetch(`http://localhost:8080/api/alumni/${id}`).then(r => r.ok ? r.json() : null)
      ));
    }).then(alumniList => {
      const map = {};
      alumniList.forEach(a => { if (a) map[a.id] = a; });
      setAlumniMap(map);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const STATUS = {
    PendingFaculty:   { label: "Waiting for Faculty", color: "#F59E0B", bg: "#FEF3C7", icon: <IcClock /> },
    PendingAlumni:    { label: "Forwarded to Alumni",  color: "#3B82F6", bg: "#DBEAFE", icon: <IcUser /> },
    Accepted:         { label: "Mentor Assigned ✓",    color: "#10B981", bg: "#DCFCE7", icon: <IcCheck /> },
    RejectedByAlumni: { label: "Alumni Unavailable",   color: "#EF4444", bg: "#FEE2E2", icon: <IcX /> },
    Completed:        { label: "Completed",             color: "#6B7280", bg: "#F1F5F9", icon: <IcCheck /> },
  };

  const BORDER = { PendingFaculty: "#F59E0B", PendingAlumni: "#3B82F6", Accepted: "#10B981", RejectedByAlumni: "#EF4444", Completed: "#94A3B8" };

  const getStatus = (s) => STATUS[s] || { label: s, color: "#6B7280", bg: "#F1F5F9", icon: null };

  const stats = [
    { label: "Total Requests",    value: mentorships.length, color: "#3B82F6", bg: "linear-gradient(135deg,#EFF6FF,#DBEAFE)", iconColor: "#3B82F6", Icon: IcClipboard },
    { label: "Pending",           value: mentorships.filter(m => m.status === "PendingFaculty" || m.status === "PendingAlumni").length, color: "#F59E0B", bg: "linear-gradient(135deg,#FFFBEB,#FEF3C7)", iconColor: "#F59E0B", Icon: IcHourglass },
    { label: "Active Mentors",    value: mentorships.filter(m => m.status === "Accepted").length, color: "#10B981", bg: "linear-gradient(135deg,#F0FDF4,#DCFCE7)", iconColor: "#10B981", Icon: IcGrad },
    { label: "Sessions Scheduled",value: scheduledSessions.length, color: "#8B5CF6", bg: "linear-gradient(135deg,#F5F3FF,#EDE9FE)", iconColor: "#8B5CF6", Icon: IcCalBig },
  ];

  const filters = ["All", "PendingFaculty", "PendingAlumni", "Accepted", "Completed"];
  const filterLabels = { All: "All", PendingFaculty: "Waiting", PendingAlumni: "Forwarded", Accepted: "Active", Completed: "Completed" };

  const filtered = [...mentorships].filter(m => {
    if (filter !== "All" && m.status !== filter) return false;
    if (dateFilter && m.createdAt && new Date(m.createdAt).toLocaleDateString() !== new Date(dateFilter).toLocaleDateString()) return false;
    return true;
  }).sort((a, b) => {
    if (sort === "newest") return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    if (sort === "oldest") return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    return 0;
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const changePage = (p) => { if (p >= 1 && p <= totalPages) setPage(p); };
  const handleFilterChange = (f) => { setFilter(f); setPage(1); };
  const handleDateFilter = (v) => { setDateFilter(v); setPage(1); };
  const clearDate = () => { setDateFilter(""); setPage(1); };

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", background: "#F4F7FA", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <StudentHeader />

      {/* Page Header */}
      <div style={{ background: "#fff", borderBottom: "1px solid #E5E7EB", padding: "14px 32px", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: "#041822" }}>My Mentorship</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: "#64748B" }}>Track your mentorship requests and connect with your assigned alumni mentor</span>
      </div>

      <main style={{ flex: 1, padding: "32px 40px", maxWidth: 1100, margin: "0 auto", width: "100%", boxSizing: "border-box" }}>

        {/* Stat Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 32 }}>
          {stats.map((s, i) => (
            <div key={i} style={{ background: s.bg, borderRadius: 16, padding: "20px 22px", border: "1px solid #E5E7EB", boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ color: s.iconColor, display: "flex" }}><s.Icon /></span>
                <span style={{ fontSize: 32, fontWeight: 800, color: s.color }}>{s.value}</span>
              </div>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#475569" }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filter + Date Toolbar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: "#041822" }}>
            All Mentorship Requests
            <span style={{ marginLeft: 8, fontSize: 13, fontWeight: 600, color: "#94A3B8" }}>({filtered.length})</span>
          </h2>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {/* Status tabs */}
            <div style={{ display: "flex", gap: 4, background: "#fff", borderRadius: 10, padding: 4, border: "1px solid #E5E7EB" }}>
              {filters.map(f => (
                <button key={f} onClick={() => handleFilterChange(f)}
                  style={{ padding: "6px 12px", borderRadius: 7, border: "none", fontWeight: 700, fontSize: 12, cursor: "pointer", transition: "all .15s", background: filter === f ? "#1D546D" : "transparent", color: filter === f ? "#fff" : "#64748B" }}>
                  {filterLabels[f]}
                </button>
              ))}
            </div>

            {/* Divider */}
            <div style={{ width: 1, height: 28, background: "#E5E7EB" }} />

            {/* Single Date Filter */}
            <div style={{ display: "flex", alignItems: "center", gap: 5, background: "#fff", borderRadius: 10, padding: "6px 10px", border: `1px solid ${dateFilter ? "#1D546D" : "#E5E7EB"}` }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <input type="date" value={dateFilter} onChange={e => handleDateFilter(e.target.value)}
                style={{ border: "none", outline: "none", fontSize: 12, color: "#475569", fontFamily: "inherit", cursor: "pointer", background: "transparent", width: 120 }} />
            </div>

            {/* Clear date */}
            {dateFilter && (
              <button onClick={clearDate}
                style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "6px 10px", background: "#FEE2E2", border: "1px solid #FECACA", borderRadius: 10, cursor: "pointer", fontSize: 11, fontWeight: 700, color: "#DC2626" }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                Clear
              </button>
            )}

            {/* Divider */}
            <div style={{ width: 1, height: 28, background: "#E5E7EB" }} />

            {/* Sort */}
            {[{ key: "newest", label: "Newest" }, { key: "oldest", label: "Oldest" }].map(s => (
              <button key={s.key} onClick={() => { setSort(s.key); setPage(1); }}
                style={{ padding: "6px 12px", borderRadius: 7, border: `1px solid ${sort === s.key ? "#1D546D" : "#E5E7EB"}`, background: sort === s.key ? "#1D546D" : "#fff", color: sort === s.key ? "#fff" : "#64748B", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Timeline List */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <div style={{ width: 36, height: 36, border: "4px solid #E2E8F0", borderTopColor: "#1D546D", borderRadius: "50%", animation: "spin .8s linear infinite", margin: "0 auto 12px" }} />
            <p style={{ color: "#94A3B8", fontSize: 13 }}>Loading your requests...</p>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #E5E7EB", padding: "60px 24px", textAlign: "center" }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}><IcEmpty /></div>
            <p style={{ fontSize: 15, fontWeight: 700, color: "#041822", margin: "0 0 6px" }}>No requests found</p>
            <p style={{ fontSize: 13, color: "#94A3B8", margin: "0 0 20px" }}>You haven't sent any mentorship requests yet.</p>
            <button onClick={() => navigate("/request-mentorship")}
              style={{ padding: "10px 24px", background: "#1D546D", color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 700, fontSize: 13 }}>
              Send a Request
            </button>
          </div>
        ) : (
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: 19, top: 0, bottom: 0, width: 2, background: "linear-gradient(180deg,#1D546D,#E5E7EB)", borderRadius: 2, zIndex: 0 }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {paginated.map((item) => {
                const mentor = item.status === "Accepted" ? alumniMap[item.alumniId] : null;
                const st = getStatus(item.status);
                const borderColor = BORDER[item.status] || "#E5E7EB";
                const sessions = scheduledSessions.filter(s => s.mentorshipRequestId === item.id);

                return (
                  <div key={item.id} style={{ display: "flex", gap: 20, position: "relative", zIndex: 1 }}>
                    {/* Timeline dot */}
                    <div style={{ width: 40, height: 40, borderRadius: "50%", background: st.bg, border: `3px solid ${st.color}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 4, zIndex: 2, boxShadow: "0 0 0 4px #F4F7FA" }}>
                      <span style={{ color: st.color, display: "flex" }}>{st.icon}</span>
                    </div>

                    {/* Card */}
                    <div style={{ flex: 1, background: "#fff", borderRadius: 16, border: "1px solid #E5E7EB", borderLeft: `4px solid ${borderColor}`, boxShadow: "0 2px 12px rgba(0,0,0,0.05)", overflow: "hidden" }}>

                      {/* Card Header */}
                      <div style={{ padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
                        <div>
                          <h3 style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 800, color: "#041822" }}>{item.topic || "Mentorship Request"}</h3>
                          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                            {item.skillsNeeded && (
                              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: "#5F9598", fontWeight: 600, background: "#F0FAFA", border: "1px solid #CCEAEA", borderRadius: 20, padding: "2px 10px" }}>
                                <IcTool /> {item.skillsNeeded}
                              </span>
                            )}
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: "#94A3B8", fontWeight: 600 }}>
                              <IcCal /> {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}
                            </span>
                          </div>
                        </div>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, color: st.color, background: st.bg, border: `1px solid ${st.color}30`, borderRadius: 20, padding: "5px 12px", flexShrink: 0 }}>
                          {st.icon} {st.label}
                        </span>
                      </div>

                      {/* Message */}
                      {item.message && (
                        <div style={{ padding: "0 20px 14px" }}>
                          <p style={{ margin: 0, fontSize: 13, color: "#475569", lineHeight: 1.6, background: "#F8FAFC", borderRadius: 10, padding: "10px 14px", border: "1px solid #F1F5F9" }}>
                            "{item.message}"
                          </p>
                        </div>
                      )}

                      {/* Mentor Card */}
                      {mentor && (
                        <div style={{ margin: "0 20px 14px", padding: "14px 16px", background: "linear-gradient(135deg,#F0FDF4,#DCFCE7)", borderRadius: 12, border: "1px solid #BBF7D0" }}>
                          <p style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 700, color: "#16A34A", textTransform: "uppercase", letterSpacing: "0.6px" }}>✦ Your Assigned Mentor</p>
                          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div style={{ width: 42, height: 42, borderRadius: "50%", background: "#1D546D", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 17, flexShrink: 0 }}>
                              {mentor.name?.charAt(0).toUpperCase()}
                            </div>
                            <div style={{ flex: 1 }}>
                              <p style={{ margin: "0 0 2px", fontWeight: 700, color: "#041822", fontSize: 14 }}>{mentor.name}</p>
                              <p style={{ margin: 0, fontSize: 12, color: "#6B7280" }}>{mentor.jobTitle || "Alumni"} · {mentor.department}</p>
                              {mentor.skills && <p style={{ margin: "3px 0 0", fontSize: 11, color: "#5F9598", fontWeight: 600 }}>{mentor.skills}</p>}
                            </div>
                            <button onClick={() => navigate(`/student-inbox?mentorId=${mentor.id}&mentorName=${encodeURIComponent(mentor.name)}`)}
                              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 16px", background: "#1D546D", color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
                              <IcChat /> Chat
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Sessions */}
                      {sessions.length > 0 && (
                        <div style={{ padding: "0 20px 16px" }}>
                          {sessions.map(s => (
                            <div key={s.id} style={{ background: "#F5F3FF", border: "1px solid #DDD6FE", borderRadius: 10, padding: "12px 14px", marginBottom: 8 }}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                                <div>
                                  <p style={{ margin: "0 0 2px", fontWeight: 700, fontSize: 13, color: "#5B21B6", display: "flex", alignItems: "center", gap: 5 }}>
                                    <IcCal /> {new Date(s.scheduledAt).toLocaleString()}
                                  </p>
                                  {s.agenda && <p style={{ margin: 0, fontSize: 12, color: "#6B7280" }}>{s.agenda}</p>}
                  {s.meetLink && (() => {
                                    const now = new Date();
                                    const sessionTime = new Date(s.scheduledAt);
                                    const isActive = now >= sessionTime;
                                    return isActive ? (
                                      <a href={s.meetLink} target="_blank" rel="noreferrer"
                                        style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color: "#1D546D", fontWeight: 600, textDecoration: "none", marginTop: 4 }}>
                                        <IcLink /> Join Meeting
                                      </a>
                                    ) : (
                                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color: "#94A3B8", fontWeight: 600, marginTop: 4, cursor: "not-allowed" }}>
                                        <IcLink /> Join Meeting (available on {sessionTime.toLocaleDateString()})
                                      </span>
                                    );
                                  })()}
                                </div>
                                <span style={{ fontSize: 11, fontWeight: 700, color: s.status === "Scheduled" ? "#7C3AED" : "#16A34A", background: s.status === "Scheduled" ? "#EDE9FE" : "#DCFCE7", padding: "4px 10px", borderRadius: 20, border: `1px solid ${s.status === "Scheduled" ? "#DDD6FE" : "#BBF7D0"}` }}>
                                  {s.status}
                                </span>
                              </div>
                              {s.notes && (
                                <div style={{ marginTop: 10, background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 8, padding: "10px 12px" }}>
                                  <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 700, color: "#92400E", display: "inline-flex", alignItems: "center", gap: 4 }}>
                                    <IcNote /> Mentor Notes
                                  </p>
                                  <p style={{ margin: 0, fontSize: 12, color: "#374151", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{s.notes}</p>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", marginTop: 28 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {/* Prev */}
                <button onClick={() => changePage(page - 1)} disabled={page === 1}
                  style={{ width: 36, height: 36, borderRadius: 10, border: "1px solid #E5E7EB", background: page === 1 ? "#F8FAFC" : "#fff", cursor: page === 1 ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: page === 1 ? "#CBD5E1" : "#475569" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                </button>

                {/* Page numbers */}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => {
                  const isActive = p === page;
                  const show = p === 1 || p === totalPages || Math.abs(p - page) <= 1;
                  const showDots = !show && (p === 2 || p === totalPages - 1);
                  if (showDots) return <span key={p} style={{ fontSize: 13, color: "#94A3B8", padding: "0 2px" }}>…</span>;
                  if (!show) return null;
                  return (
                    <button key={p} onClick={() => changePage(p)}
                      style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${isActive ? "#1D546D" : "#E5E7EB"}`, background: isActive ? "#1D546D" : "#fff", color: isActive ? "#fff" : "#475569", fontWeight: 700, fontSize: 13, cursor: "pointer", transition: "all .15s" }}>
                      {p}
                    </button>
                  );
                })}

                {/* Next */}
                <button onClick={() => changePage(page + 1)} disabled={page === totalPages}
                  style={{ width: 36, height: 36, borderRadius: 10, border: "1px solid #E5E7EB", background: page === totalPages ? "#F8FAFC" : "#fff", cursor: page === totalPages ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: page === totalPages ? "#CBD5E1" : "#475569" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              </div>
            </div>
          )}
          </div>
        )}
      </main>
    </div>
  );
};

export default MyMentorship;
