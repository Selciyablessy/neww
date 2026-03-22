import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import logoLight from "../assets/gradlink-dark.png";
import {
  FiUsers, FiUserCheck, FiCalendar, FiBarChart2,
  FiUser, FiBookOpen, FiTrendingUp, FiAward,
  FiBriefcase, FiActivity,
} from "react-icons/fi";

const Reports = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme, colors } = useTheme();

  const [alumni, setAlumni]     = useState([]);
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty]   = useState([]);
  const [connects, setConnects] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    Promise.all([
      fetch("http://localhost:8080/api/alumni").then(r => r.json()),
      fetch("http://localhost:8080/api/student").then(r => r.json()),
      fetch("http://localhost:8080/api/faculty").then(r => r.json()),
      fetch("http://localhost:8080/api/connect/all").then(r => r.json()).catch(() => []),
    ]).then(([a, s, f, c]) => {
      setAlumni(Array.isArray(a) ? a : []);
      setStudents(Array.isArray(s) ? s : []);
      setFaculty(Array.isArray(f) ? f : []);
      setConnects(Array.isArray(c) ? c : []);
      setLoading(false);
    });
  }, []);

  // ── Derived stats ──────────────────────────────────────────────
  const approvedAlumni  = alumni.filter(a => a.status === "Approved").length;
  const approvedStudents = students.filter(s => s.status === "Approved").length;
  const approvedFaculty  = faculty.filter(f => f.status === "Approved").length;
  const pendingAlumni   = alumni.filter(a => a.status === "Pending").length;

  const acceptedConnects = connects.filter(c => c.status === "ACCEPTED").length;
  const pendingConnects  = connects.filter(c => c.status === "PENDING").length;

  // Department breakdown (alumni)
  const deptMap = {};
  alumni.forEach(a => {
    const d = a.department || "Unknown";
    deptMap[d] = (deptMap[d] || 0) + 1;
  });
  const deptEntries = Object.entries(deptMap).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxDept = deptEntries[0]?.[1] || 1;

  // Batch breakdown (alumni)
  const batchMap = {};
  alumni.forEach(a => {
    const b = a.batch || "Unknown";
    batchMap[b] = (batchMap[b] || 0) + 1;
  });
  const batchEntries = Object.entries(batchMap).sort((a, b) => a[0].localeCompare(b[0])).slice(-7);
  const maxBatch = batchEntries[0]?.[1] || 1;

  // Student year breakdown
  const yearMap = {};
  students.forEach(s => {
    const y = s.year ? `Year ${s.year}` : "Unknown";
    yearMap[y] = (yearMap[y] || 0) + 1;
  });
  const yearEntries = Object.entries(yearMap).sort((a, b) => a[0].localeCompare(b[0]));

  // Student dept breakdown
  const sDeptMap = {};
  students.forEach(s => {
    const d = s.department || "Unknown";
    sDeptMap[d] = (sDeptMap[d] || 0) + 1;
  });
  const sDeptEntries = Object.entries(sDeptMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxSDept = sDeptEntries[0]?.[1] || 1;

  // ── Helpers ────────────────────────────────────────────────────
  const CHART_COLORS = ["#1D546D", "#5F9598", "#3B82F6", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899"];

  const navItems = [
    { label: "Manage Students",    icon: <FiBookOpen size={15} />,  path: "/manage-students" },
    { label: "Alumni Interaction", icon: <FiUsers size={15} />,     path: "/alumni-interaction" },
    { label: "Manage Events",      icon: <FiCalendar size={15} />,  path: "/manage-events" },
    { label: "Mentorship Panel",   icon: <FiUserCheck size={15} />, path: "/mentorship" },
    { label: "Reports & Analytics",icon: <FiBarChart2 size={15} />, path: "/reports" },
    { label: "Faculty Profile",    icon: <FiUser size={15} />,      path: "/faculty-profile" },
  ];

  const card = {
    background: colors.card,
    borderRadius: "12px",
    border: `1px solid ${colors.border}`,
    padding: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
  };

  if (loading) return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: colors.bg, fontFamily: "Segoe UI, sans-serif", color: colors.textSecondary }}>
      Loading analytics...
    </div>
  );

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: colors.bg, minHeight: "100vh" }}>

      {/* ── Header ── */}
      <header style={{ background: "#041822", borderBottom: `1px solid ${colors.border}` }}>
        <div style={{ maxWidth: "1250px", margin: "0 auto", padding: "0 24px", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div onClick={() => navigate("/faculty-dashboard")} style={{ display: "flex", alignItems: "center", cursor: "pointer", gap: "8px" }}>
            <img src={logoLight} alt="GradLink" style={{ height: "48px", width: "auto", objectFit: "contain", display: "block" }} />
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: "26px", fontSize: "14px", fontWeight: "500" }}>
            {navItems.map((item, i) => {
              const isActive = location.pathname === item.path;
              return (
                <div key={i} onClick={() => navigate(item.path)}
                  style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", color: isActive ? colors.accent : "#E2E8F0", fontWeight: isActive ? "600" : "500", borderBottom: isActive ? `2px solid ${colors.accent}` : "2px solid transparent", paddingBottom: "4px", transition: "all 0.2s ease" }}>
                  {item.icon}<span>{item.label}</span>
                </div>
              );
            })}
          </nav>
        </div>
      </header>

      {/* ── Page Body ── */}
      <div style={{ maxWidth: "1250px", margin: "0 auto", padding: "28px 24px 48px" }}>

        {/* Page title */}
        <div style={{ marginBottom: "28px" }}>
          <h1 style={{ margin: 0, fontSize: "24px", fontWeight: "700", color: colors.textPrimary, display: "flex", alignItems: "center", gap: "10px" }}>
            <FiBarChart2 color="#1D546D" /> Reports & Analytics
          </h1>
          <p style={{ margin: "6px 0 0", color: colors.textSecondary, fontSize: "14px" }}>
          </p>
        </div>

        {/* ── KPI Cards ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "28px" }}>
          {[
            { label: "Total Alumni",    value: alumni.length,    sub: `${approvedAlumni} approved`,  icon: <FiAward size={20} />,     color: "#1D546D" },
            { label: "Total Students",  value: students.length,  sub: `${approvedStudents} approved`, icon: <FiUsers size={20} />,     color: "#3B82F6" },
            { label: "Total Faculty",   value: faculty.length,   sub: `${approvedFaculty} approved`,  icon: <FiUserCheck size={20} />, color: "#10B981" },
            { label: "Connect Requests",value: connects.length,  sub: `${acceptedConnects} accepted`, icon: <FiActivity size={20} />,  color: "#F59E0B" },
          ].map((kpi, i) => (
            <div key={i} style={{ ...card, display: "flex", alignItems: "center", gap: "16px" }}>
              <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: `${kpi.color}18`, display: "flex", alignItems: "center", justifyContent: "center", color: kpi.color, flexShrink: 0 }}>
                {kpi.icon}
              </div>
              <div>
                <p style={{ margin: 0, fontSize: "26px", fontWeight: "700", color: colors.textPrimary, lineHeight: 1 }}>{kpi.value}</p>
                <p style={{ margin: "4px 0 0", fontSize: "13px", fontWeight: "600", color: colors.textPrimary }}>{kpi.label}</p>
                <p style={{ margin: "2px 0 0", fontSize: "12px", color: colors.textSecondary }}>{kpi.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Row 1: Alumni by Department + Alumni by Batch ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" }}>

          {/* Alumni by Department — horizontal bars */}
          <div style={card}>
            <p style={{ margin: "0 0 16px", fontWeight: "700", fontSize: "15px", color: colors.textPrimary, display: "flex", alignItems: "center", gap: "8px" }}>
              <FiTrendingUp color="#1D546D" /> Alumni by Department
            </p>
            {deptEntries.length === 0
              ? <p style={{ color: colors.textSecondary, fontSize: "13px" }}>No data yet.</p>
              : deptEntries.map(([dept, count], i) => (
                <div key={dept} style={{ marginBottom: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <span style={{ fontSize: "13px", color: colors.textPrimary, fontWeight: 500 }}>{dept}</span>
                    <span style={{ fontSize: "13px", color: colors.textSecondary, fontWeight: 600 }}>{count}</span>
                  </div>
                  <div style={{ height: "8px", background: colors.border, borderRadius: "99px", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(count / maxDept) * 100}%`, background: CHART_COLORS[i % CHART_COLORS.length], borderRadius: "99px", transition: "width 0.6s ease" }} />
                  </div>
                </div>
              ))
            }
          </div>

          {/* Alumni by Batch — vertical bars */}
          <div style={card}>
            <p style={{ margin: "0 0 16px", fontWeight: "700", fontSize: "15px", color: colors.textPrimary, display: "flex", alignItems: "center", gap: "8px" }}>
              <FiBarChart2 color="#1D546D" /> Alumni by Batch Year
            </p>
            {batchEntries.length === 0
              ? <p style={{ color: colors.textSecondary, fontSize: "13px" }}>No data yet.</p>
              : (
                <div style={{ display: "flex", alignItems: "flex-end", gap: "10px", height: "140px", paddingBottom: "24px", position: "relative" }}>
                  {batchEntries.map(([batch, count], i) => (
                    <div key={batch} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", height: "100%" }}>
                      <span style={{ fontSize: "11px", color: colors.textSecondary, fontWeight: 600 }}>{count}</span>
                      <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end" }}>
                        <div style={{ width: "100%", height: `${(count / maxBatch) * 100}%`, minHeight: "4px", background: CHART_COLORS[i % CHART_COLORS.length], borderRadius: "4px 4px 0 0", transition: "height 0.6s ease" }} />
                      </div>
                      <span style={{ fontSize: "10px", color: colors.textSecondary, position: "absolute", bottom: 0 }}>{batch}</span>
                    </div>
                  ))}
                </div>
              )
            }
          </div>
        </div>

        {/* ── Row 2: Students by Year + Students by Department ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" }}>

          {/* Students by Year — donut-style segments */}
          <div style={card}>
            <p style={{ margin: "0 0 16px", fontWeight: "700", fontSize: "15px", color: colors.textPrimary, display: "flex", alignItems: "center", gap: "8px" }}>
              <FiUsers color="#3B82F6" /> Students by Year
            </p>
            {yearEntries.length === 0
              ? <p style={{ color: colors.textSecondary, fontSize: "13px" }}>No data yet.</p>
              : (
                <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
                  {/* Donut */}
                  <DonutChart data={yearEntries} colors={CHART_COLORS} size={120} />
                  {/* Legend */}
                  <div style={{ flex: 1 }}>
                    {yearEntries.map(([year, count], i) => (
                      <div key={year} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                        <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: CHART_COLORS[i % CHART_COLORS.length], flexShrink: 0 }} />
                        <span style={{ fontSize: "13px", color: colors.textPrimary, flex: 1 }}>{year}</span>
                        <span style={{ fontSize: "13px", fontWeight: "600", color: colors.textSecondary }}>{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            }
          </div>

          {/* Students by Department — horizontal bars */}
          <div style={card}>
            <p style={{ margin: "0 0 16px", fontWeight: "700", fontSize: "15px", color: colors.textPrimary, display: "flex", alignItems: "center", gap: "8px" }}>
              <FiBriefcase color="#3B82F6" /> Students by Department
            </p>
            {sDeptEntries.length === 0
              ? <p style={{ color: colors.textSecondary, fontSize: "13px" }}>No data yet.</p>
              : sDeptEntries.map(([dept, count], i) => (
                <div key={dept} style={{ marginBottom: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <span style={{ fontSize: "13px", color: colors.textPrimary, fontWeight: 500 }}>{dept}</span>
                    <span style={{ fontSize: "13px", color: colors.textSecondary, fontWeight: 600 }}>{count}</span>
                  </div>
                  <div style={{ height: "8px", background: colors.border, borderRadius: "99px", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(count / maxSDept) * 100}%`, background: CHART_COLORS[i % CHART_COLORS.length], borderRadius: "99px", transition: "width 0.6s ease" }} />
                  </div>
                </div>
              ))
            }
          </div>
        </div>

        {/* ── Row 3: Connect Requests Summary + Alumni Status ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" }}>

          {/* Connect Requests breakdown */}
          <div style={card}>
            <p style={{ margin: "0 0 16px", fontWeight: "700", fontSize: "15px", color: colors.textPrimary, display: "flex", alignItems: "center", gap: "8px" }}>
              <FiActivity color="#F59E0B" /> Connect Request Status
            </p>
            {connects.length === 0
              ? <p style={{ color: colors.textSecondary, fontSize: "13px" }}>No connect requests yet.</p>
              : (
                <>
                  {[
                    { label: "Accepted", count: acceptedConnects, color: "#10B981" },
                    { label: "Pending",  count: pendingConnects,  color: "#F59E0B" },
                    { label: "Rejected", count: connects.filter(c => c.status === "REJECTED").length, color: "#EF4444" },
                  ].map((item) => (
                    <div key={item.label} style={{ marginBottom: "14px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                        <span style={{ fontSize: "13px", color: colors.textPrimary, fontWeight: 500 }}>{item.label}</span>
                        <span style={{ fontSize: "13px", fontWeight: "700", color: item.color }}>{item.count}</span>
                      </div>
                      <div style={{ height: "10px", background: colors.border, borderRadius: "99px", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: connects.length ? `${(item.count / connects.length) * 100}%` : "0%", background: item.color, borderRadius: "99px", transition: "width 0.6s ease" }} />
                      </div>
                    </div>
                  ))}
                  <p style={{ margin: "12px 0 0", fontSize: "12px", color: colors.textSecondary }}>
                    Total: {connects.length} requests · Acceptance rate: {connects.length ? Math.round((acceptedConnects / connects.length) * 100) : 0}%
                  </p>
                </>
              )
            }
          </div>

          {/* Alumni approval status */}
          <div style={card}>
            <p style={{ margin: "0 0 16px", fontWeight: "700", fontSize: "15px", color: colors.textPrimary, display: "flex", alignItems: "center", gap: "8px" }}>
              <FiAward color="#1D546D" /> Alumni Approval Status
            </p>
            {alumni.length === 0
              ? <p style={{ color: colors.textSecondary, fontSize: "13px" }}>No alumni yet.</p>
              : (
                <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
                  <DonutChart
                    data={[
                      ["Approved", approvedAlumni],
                      ["Pending",  pendingAlumni],
                      ["Rejected", alumni.filter(a => a.status === "Rejected").length],
                    ].filter(([, v]) => v > 0)}
                    colors={["#10B981", "#F59E0B", "#EF4444"]}
                    size={120}
                  />
                  <div style={{ flex: 1 }}>
                    {[
                      { label: "Approved", count: approvedAlumni,  color: "#10B981" },
                      { label: "Pending",  count: pendingAlumni,   color: "#F59E0B" },
                      { label: "Rejected", count: alumni.filter(a => a.status === "Rejected").length, color: "#EF4444" },
                    ].map((item) => (
                      <div key={item.label} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                        <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: item.color, flexShrink: 0 }} />
                        <span style={{ fontSize: "13px", color: colors.textPrimary, flex: 1 }}>{item.label}</span>
                        <span style={{ fontSize: "13px", fontWeight: "600", color: colors.textSecondary }}>{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            }
          </div>
        </div>

        {/* ── Row 4: Recent Alumni Table ── */}
        <div style={card}>
          <p style={{ margin: "0 0 16px", fontWeight: "700", fontSize: "15px", color: colors.textPrimary, display: "flex", alignItems: "center", gap: "8px" }}>
            <FiUsers color="#1D546D" /> Recent Alumni Registrations
          </p>
          {alumni.length === 0
            ? <p style={{ color: colors.textSecondary, fontSize: "13px" }}>No alumni yet.</p>
            : (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1.5fr 1fr 1fr", padding: "10px 14px", background: colors.bg, borderRadius: "8px", fontWeight: "600", fontSize: "12px", color: "#1D546D", marginBottom: "4px" }}>
                  <span>Name</span><span>Email</span><span>Department</span><span>Batch</span><span>Status</span>
                </div>
                {[...alumni].reverse().slice(0, 8).map((a, i) => (
                  <div key={a.id} style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1.5fr 1fr 1fr", padding: "10px 14px", borderTop: `1px solid ${colors.border}`, fontSize: "13px", alignItems: "center", background: i % 2 === 0 ? "transparent" : colors.bg }}>
                    <span style={{ fontWeight: 600, color: colors.textPrimary }}>{a.name}</span>
                    <span style={{ color: colors.textSecondary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.email}</span>
                    <span style={{ color: colors.textSecondary }}>{a.department || "—"}</span>
                    <span style={{ color: colors.textSecondary }}>{a.batch || "—"}</span>
                    <span style={{ padding: "3px 10px", borderRadius: "99px", fontSize: "11px", fontWeight: "600", display: "inline-block",
                      background: a.status === "Approved" ? "#DCFCE7" : a.status === "Rejected" ? "#FEE2E2" : "#FEF3C7",
                      color:      a.status === "Approved" ? "#16A34A" : a.status === "Rejected" ? "#DC2626" : "#D97706" }}>
                      {a.status}
                    </span>
                  </div>
                ))}
              </>
            )
          }
        </div>

      </div>
    </div>
  );
};

/* ── Pure SVG Donut Chart ─────────────────────────────────────── */
const DonutChart = ({ data, colors, size = 120 }) => {
  const total = data.reduce((s, [, v]) => s + v, 0);
  if (!total) return null;

  const r = 40;
  const cx = size / 2;
  const cy = size / 2;
  const stroke = 14;
  const circumference = 2 * Math.PI * r;

  let offset = 0;
  const segments = data.map(([label, value], i) => {
    const pct = value / total;
    const dash = pct * circumference;
    const gap  = circumference - dash;
    const seg  = { label, value, dash, gap, offset, color: colors[i % colors.length] };
    offset += dash;
    return seg;
  });

  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }}>
      {/* background ring */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#E5E7EB" strokeWidth={stroke} />
      {segments.map((seg, i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="none"
          stroke={seg.color} strokeWidth={stroke}
          strokeDasharray={`${seg.dash} ${seg.gap}`}
          strokeDashoffset={-seg.offset + circumference / 4}
          style={{ transition: "stroke-dasharray 0.6s ease" }}
        />
      ))}
      <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle" fontSize="16" fontWeight="700" fill="#1D546D">{total}</text>
      <text x={cx} y={cy + 16} textAnchor="middle" dominantBaseline="middle" fontSize="9" fill="#6B7280">total</text>
    </svg>
  );
};

export default Reports;
