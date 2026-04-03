import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StudentHeader from "./StudentHeader";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Cell, PieChart, Pie, Legend,
} from "recharts";

const ARBEITNOW_URL = "https://www.arbeitnow.com/api/job-board-api";
const C = {
  primary: "#041822", secondary: "#1D546D", accent: "#5F9598",
  bg: "#F0F4F8", card: "#FFFFFF", border: "#E5E7EB", muted: "#6B7280",
};
const BAR_COLORS = ["#1D546D","#5F9598","#2A7A9B","#3B82F6","#8B5CF6","#10B981","#F59E0B","#EC4899","#06B6D4","#EF4444"];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#fff", border: "1px solid #E5E7EB", borderRadius: 10, padding: "10px 14px", boxShadow: "0 8px 24px rgba(0,0,0,0.12)", fontSize: 13 }}>
      <p style={{ margin: 0, fontWeight: 700, color: C.primary }}>{label || payload[0].name}</p>
      <p style={{ margin: "4px 0 0", color: C.secondary }}>{payload[0].value} <span style={{ color: C.muted }}>jobs</span></p>
    </div>
  );
};

export default function StudentDashboard() {
  const navigate = useNavigate();
  const student = JSON.parse(localStorage.getItem("user") || "{}");
  const [stats, setStats] = useState({ mentorships: 0, accepted: 0, workshops: 0 });
  const [mentor, setMentor] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [allWorkshops, setAllWorkshops] = useState([]);
  const [skillTrends, setSkillTrends] = useState([]);
  const [jobTypeData, setJobTypeData] = useState([]);
  const [remoteCount, setRemoteCount] = useState({ remote: 0, onsite: 0 });
  const [totalJobs, setTotalJobs] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!student.id) return;
    fetch(`http://localhost:8080/api/workshops/student/${student.id}/registrations`)
      .then(r => r.ok ? r.json() : [])
      .then(regs => {
        const issued = Array.isArray(regs) ? regs.filter(r => r.certificateIssued) : [];
        setCertificates(issued);
        const ids = [...new Set(issued.map(r => r.workshopId))];
        Promise.all(ids.map(id => fetch(`http://localhost:8080/api/workshops/${id}`).then(r => r.ok ? r.json() : null)))
          .then(ws => setAllWorkshops(ws.filter(Boolean)))
          .catch(() => {});
      }).catch(() => {});

    fetch(`http://localhost:8080/api/student/${student.id}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data?.mentorId) setMentor({ id: data.mentorId, name: data.mentorName }); })
      .catch(() => {});

    Promise.all([
      fetch(`http://localhost:8080/api/mentorship/student/${student.id}`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/events/registered?studentId=${student.id}`).then(r => r.ok ? r.json() : []),
    ]).then(([mentorData, regData]) => {
      const m = Array.isArray(mentorData) ? mentorData : [];
      const w = Array.isArray(regData) ? regData : [];
      setStats({ mentorships: m.length, accepted: m.filter(r => r.status === "Accepted").length, workshops: w.length });
    }).catch(() => {});

    fetch(ARBEITNOW_URL)
      .then(r => r.ok ? r.json() : { data: [] })
      .then(json => {
        const data = Array.isArray(json.data) ? json.data : [];
        setTotalJobs(data.length);
        const freq = {};
        data.forEach(job => {
          (job.tags || []).forEach(tag => {
            const t = tag.toLowerCase().trim();
            if (t) freq[t] = (freq[t] || 0) + 1;
          });
        });
        setSkillTrends(
          Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 10)
            .map(([skill, count]) => ({ skill, count }))
        );
        const typeFreq = {};
        data.forEach(job => {
          (job.job_types?.length ? job.job_types : ["Other"]).forEach(t => {
            typeFreq[t] = (typeFreq[t] || 0) + 1;
          });
        });
        setJobTypeData(
          Object.entries(typeFreq).sort((a, b) => b[1] - a[1]).slice(0, 5)
            .map(([type, count]) => ({ type, count }))
        );
        const remote = data.filter(j => j.remote).length;
        setRemoteCount({ remote, onsite: data.length - remote });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const getWorkshop = (workshopId) => allWorkshops.find(w => w.id === workshopId) || {};

  const downloadCertificate = (w, reg) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200; canvas.height = 850;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, 1200, 850);
    ctx.strokeStyle = "#1D546D"; ctx.lineWidth = 12; ctx.strokeRect(24, 24, 1152, 802);
    ctx.strokeStyle = "#5F9598"; ctx.lineWidth = 3; ctx.strokeRect(40, 40, 1120, 770);
    const topGrad = ctx.createLinearGradient(0, 0, 1200, 0);
    topGrad.addColorStop(0, "#041822"); topGrad.addColorStop(0.5, "#1D546D"); topGrad.addColorStop(1, "#5F9598");
    ctx.fillStyle = topGrad; ctx.fillRect(40, 40, 1120, 10); ctx.fillRect(40, 800, 1120, 10);
    [[60,60],[1140,60],[60,790],[1140,790]].forEach(([x,y]) => {
      ctx.beginPath(); ctx.arc(x,y,14,0,Math.PI*2); ctx.fillStyle="#1D546D"; ctx.fill();
      ctx.beginPath(); ctx.arc(x,y,8,0,Math.PI*2); ctx.fillStyle="#5F9598"; ctx.fill();
    });
    ctx.textAlign = "center";
    ctx.fillStyle = "#1D546D"; ctx.font = "bold 22px Georgia, serif"; ctx.fillText("G R A D L I N K", 600, 110);
    ctx.strokeStyle = "#C7DDE6"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(200,125); ctx.lineTo(1000,125); ctx.stroke();
    ctx.fillStyle = "#041822"; ctx.font = "bold 52px Georgia, serif"; ctx.fillText("Certificate of Participation", 600, 210);
    ctx.fillStyle = "#64748B"; ctx.font = "italic 22px Georgia, serif"; ctx.fillText("This is to proudly certify that", 600, 270);
    const nameGrad = ctx.createLinearGradient(300,0,900,0);
    nameGrad.addColorStop(0,"#1D546D"); nameGrad.addColorStop(1,"#5F9598");
    ctx.fillStyle = nameGrad; ctx.font = "bold 58px Georgia, serif"; ctx.fillText(student.name || "Student", 600, 360);
    const nw = ctx.measureText(student.name || "Student").width;
    ctx.strokeStyle="#5F9598"; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(600-nw/2,375); ctx.lineTo(600+nw/2,375); ctx.stroke();
    ctx.fillStyle="#374151"; ctx.font="22px Georgia, serif"; ctx.fillText("has successfully participated in the workshop", 600, 430);
    ctx.fillStyle="#041822"; ctx.font="bold 34px Georgia, serif"; ctx.fillText(`"${w.title}"`, 600, 490);
    ctx.strokeStyle="#E2E8F0"; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(200,520); ctx.lineTo(1000,520); ctx.stroke();
    ctx.font="16px 'Segoe UI', sans-serif"; ctx.fillStyle="#64748B"; ctx.textAlign="left";
    ctx.fillText("Topic:",260,560); ctx.fillText("Date:",560,560); ctx.fillText("Conducted by:",760,560);
    ctx.fillStyle="#1D546D"; ctx.font="bold 16px 'Segoe UI', sans-serif";
    ctx.fillText(w.topic||"-",320,560); ctx.fillText(w.date||"-",610,560); ctx.fillText(w.alumniName||w.facultyName||"-",880,560);
    ctx.beginPath(); ctx.arc(600,670,60,0,Math.PI*2); ctx.fillStyle="#EEF4F7"; ctx.fill();
    ctx.strokeStyle="#1D546D"; ctx.lineWidth=3; ctx.stroke();
    ctx.beginPath(); ctx.arc(600,670,50,0,Math.PI*2); ctx.strokeStyle="#5F9598"; ctx.lineWidth=1.5; ctx.stroke();
    ctx.textAlign="center"; ctx.fillStyle="#1D546D"; ctx.font="bold 28px Georgia, serif"; ctx.fillText("✦",600,680);
    ctx.fillStyle="#94A3B8"; ctx.font="13px 'Segoe UI', sans-serif";
    ctx.fillText("Issued by GradLink Alumni Portal  •  This certificate is digitally generated", 600, 760);
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `Certificate_${(w.title||"").replace(/\s+/g,"_")}.png`;
    a.click();
  };

  const maxSkill = skillTrends[0]?.count || 1;
  const pieData = [
    { name: "Remote", value: remoteCount.remote, color: "#10B981" },
    { name: "On-site", value: remoteCount.onsite, color: "#1D546D" },
  ];

  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif", background: C.bg, minHeight: "100vh" }}>
      <StudentHeader />

      <main style={{ padding: "32px 40px 48px", maxWidth: 1250, margin: "0 auto" }}>

        {/* ── STUDENT INFO + MENTOR CARD ── */}
        <div style={{ background: "linear-gradient(135deg, #041822 0%, #1D546D 100%)", borderRadius: 16, padding: "22px 28px", marginBottom: 28, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16, boxShadow: "0 8px 32px rgba(4,24,34,0.18)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 52, height: 52, borderRadius: "50%", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, color: "#fff", fontWeight: 700, flexShrink: 0, border: "2px solid rgba(255,255,255,0.25)" }}>
              {student.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#fff" }}>{student.name}</p>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "rgba(255,255,255,0.6)" }}>{student.email}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
                {student.department && <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "rgba(255,255,255,0.12)", color: "#E2E8F0", fontWeight: 600 }}>{student.department}</span>}
                {student.year && <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "rgba(255,255,255,0.12)", color: "#E2E8F0", fontWeight: 600 }}>{student.year}</span>}
                {student.batch && <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "rgba(255,255,255,0.12)", color: "#E2E8F0", fontWeight: 600 }}>Batch {student.batch}</span>}
                {student.registerNumber && <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "rgba(255,255,255,0.12)", color: "#E2E8F0", fontWeight: 600 }}>{student.registerNumber}</span>}
              </div>
            </div>
          </div>
          {mentor && (
            <div style={{ display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.08)", borderRadius: 12, padding: "12px 18px", border: "1px solid rgba(255,255,255,0.15)" }}>
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "#fff", fontWeight: 700, flexShrink: 0, border: "2px solid rgba(255,255,255,0.25)" }}>
                {mentor.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 11, color: "#94C5D1", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>Faculty Mentor</p>
                <p style={{ margin: "2px 0 0", fontSize: 14, fontWeight: 700, color: "#fff" }}>{mentor.name}</p>
              </div>
              <span style={{ fontSize: 11, padding: "4px 12px", borderRadius: 20, background: "rgba(16,185,129,0.2)", color: "#6EE7B7", fontWeight: 700, border: "1px solid rgba(16,185,129,0.3)", marginLeft: 4 }}>✓ Assigned</span>
            </div>
          )}
        </div>

        {/* ── STAT CARDS ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18, marginBottom: 32 }}>
          {[
            {
              value: stats.mentorships, label: "Mentorship Requests", color: "#1D546D", bg: "#E8F4F8",
              svg: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            },
            {
              value: stats.accepted, label: "Active Mentorships", color: "#5F9598", bg: "#EAF4F4",
              svg: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5F9598" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            },
            {
              value: stats.workshops, label: "Workshops Registered", color: "#2A7A9B", bg: "#E0F0F7",
              svg: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2A7A9B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
            },
          ].map((s, i) => (
            <div key={i} style={{ background: C.card, borderRadius: 14, padding: "22px 24px", border: `1px solid ${C.border}`, boxShadow: "0 2px 12px rgba(0,0,0,0.05)", display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{s.svg}</div>
              <div>
                <p style={{ margin: 0, fontSize: 30, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</p>
                <p style={{ margin: "5px 0 0", fontSize: 13, color: C.muted }}>{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── CERTIFICATES ── */}
        {certificates.length > 0 && (
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
              <div style={{ width: 4, height: 24, borderRadius: 4, background: "linear-gradient(180deg, #1D546D, #5F9598)" }} />
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: C.primary }}>My Certificates</h2>
              <span style={{ fontSize: 12, padding: "3px 12px", borderRadius: 20, background: "#EEF4F7", color: "#1D546D", fontWeight: 700, border: "1px solid #C7DDE6" }}>{certificates.filter(reg => getWorkshop(reg.workshopId).title).length} Earned</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
              {certificates.filter(reg => getWorkshop(reg.workshopId).title).map(reg => {
                const w = getWorkshop(reg.workshopId);
                return (
                  <div key={reg.id} style={{ background: C.card, borderRadius: 16, border: `1px solid ${C.border}`, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
                    <div style={{ height: 6, background: "linear-gradient(90deg, #041822, #1D546D, #5F9598)" }} />
                    <div style={{ padding: "18px 20px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                        <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg, #1D546D, #5F9598)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.primary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{w.title}</p>
                          <p style={{ margin: "2px 0 0", fontSize: 11, color: C.muted }}>{w.topic || ""}</p>
                        </div>
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                        {w.date && <span style={{ fontSize: 11, color: C.muted, background: "#F8FAFC", border: `1px solid ${C.border}`, borderRadius: 20, padding: "2px 10px" }}>📅 {w.date}</span>}
                        {(w.alumniName || w.facultyName) && <span style={{ fontSize: 11, color: "#1D546D", background: "#EEF4F7", border: "1px solid #C7DDE6", borderRadius: 20, padding: "2px 10px" }}>👤 {w.alumniName || w.facultyName}</span>}
                      </div>
                      <button onClick={() => downloadCertificate(w, reg)}
                        style={{ width: "100%", padding: "10px 0", borderRadius: 10, border: "none", background: "#1D546D", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        Download Certificate
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── SECTION HEADER ── */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
          <div style={{ width: 4, height: 24, borderRadius: 4, background: "linear-gradient(180deg, #1D546D, #5F9598)" }} />
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: C.primary }}>Live Job Market Insights</h2>
          <span style={{ fontSize: 12, padding: "3px 12px", borderRadius: 20, background: "#ECFDF5", color: "#059669", fontWeight: 700, border: "1px solid #A7F3D0" }}>● Live</span>
          {!loading && <span style={{ fontSize: 12, color: C.muted, marginLeft: "auto" }}>Based on {totalJobs} live listings from Arbeitnow</span>}
        </div>

        {loading ? (
          <div style={{ background: C.card, borderRadius: 16, border: `1px solid ${C.border}`, padding: "60px 40px", textAlign: "center" }}>
            <div style={{ width: 48, height: 48, borderRadius: "50%", border: `4px solid ${C.border}`, borderTopColor: C.secondary, margin: "0 auto 16px", animation: "spin 0.8s linear infinite" }} />
            <p style={{ margin: 0, color: C.muted, fontSize: 14 }}>Fetching live market data...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : (
          <>
            {/* ── ROW 1: Skills + Pie ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 20, marginBottom: 20 }}>

              {/* Top Skills - Horizontal Histogram */}
              <div style={{ background: C.card, borderRadius: 16, border: `1px solid ${C.border}`, padding: "24px 28px", boxShadow: "0 2px 12px rgba(0,0,0,0.05)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <div>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: C.primary }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6, verticalAlign: "middle" }}>
                        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
                        <polyline points="17 6 23 6 23 12"/>
                      </svg>
                      Top In-Demand Skills
                    </p>
                    <p style={{ margin: "3px 0 0", fontSize: 12, color: C.muted }}>Skill demand from live job market</p>
                  </div>
                  <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "#FEF3C7", color: "#92400E", fontWeight: 700 }}>Top 10</span>
                </div>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={skillTrends} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="skill" tick={{ fontSize: 11, fill: C.primary, fontWeight: 600, textTransform: "capitalize" }} axisLine={false} tickLine={false} width={130} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={22}>
                      {skillTrends.map((_, i) => (
                        <Cell key={i} fill={i % 2 === 0 ? "#1D546D" : "#5F9598"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Remote vs Onsite Pie */}
              <div style={{ background: C.card, borderRadius: 16, border: `1px solid ${C.border}`, padding: "24px 28px", boxShadow: "0 2px 12px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column" }}>
                <p style={{ margin: "0 0 4px", fontWeight: 700, fontSize: 15, color: C.primary }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6, verticalAlign: "middle" }}>
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="2" y1="12" x2="22" y2="12"/>
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                  </svg>
                  Remote vs On-site
                </p>
                <p style={{ margin: "0 0 16px", fontSize: 12, color: C.muted }}>Work arrangement distribution</p>
                <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                        {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend iconType="circle" iconSize={10} formatter={(v) => <span style={{ fontSize: 12, color: C.primary, fontWeight: 600 }}>{v}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                  {pieData.map(d => (
                    <div key={d.name} style={{ flex: 1, background: `${d.color}10`, borderRadius: 10, padding: "12px 14px", textAlign: "center", border: `1px solid ${d.color}30` }}>
                      <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: d.color }}>{d.value}</p>
                      <p style={{ margin: "3px 0 0", fontSize: 11, color: C.muted }}>{d.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── ROW 2: Job Type Bar Chart ── */}
            <div style={{ background: C.card, borderRadius: 16, border: `1px solid ${C.border}`, padding: "24px 28px", boxShadow: "0 2px 12px rgba(0,0,0,0.05)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <div>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: C.primary }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6, verticalAlign: "middle" }}>
                      <rect x="2" y="7" width="20" height="14" rx="2"/>
                      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
                    </svg>
                    Job Type Breakdown
                  </p>
                  <p style={{ margin: "3px 0 0", fontSize: 12, color: C.muted }}>Distribution of employment types in live listings</p>
                </div>
                <button onClick={() => navigate("/student-internships")}
                  style={{ padding: "7px 18px", borderRadius: 20, border: "none", background: C.secondary, color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                  Browse Live Jobs
                </button>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={jobTypeData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis dataKey="type" tick={{ fontSize: 12, fill: C.muted, fontWeight: 600 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={60}>
                    {jobTypeData.map((_, i) => (
                      <Cell key={i} fill={i % 2 === 0 ? "#1D546D" : "#5F9598"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
