import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import FacultyHeader from "./FacultyHeader";

const colors = {
  primary: "#041822", secondary: "#1D546D", accent: "#5F9598",
  background: "#F4F7FA", card: "#FFFFFF", border: "#E5E7EB",
  textLight: "#6B7280", textPrimary: "#0F0E0E",
};

const CHART_COLORS = ["#1D546D", "#5F9598", "#3B82F6", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899"];

const cardStyle = {
  background: colors.card, borderRadius: "12px", padding: "20px",
  boxShadow: "0 8px 22px rgba(6,30,41,0.08)", border: `1px solid ${colors.border}`,
};

/* ── Pure SVG Donut ── */
const DonutChart = ({ data, chartColors, size = 110 }) => {
  const total = data.reduce((s, [, v]) => s + v, 0);
  if (!total) return null;
  const r = 38, cx = size / 2, cy = size / 2, stroke = 13;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const segs = data.map(([label, value], i) => {
    const dash = (value / total) * circ;
    const seg = { label, value, dash, gap: circ - dash, offset, color: chartColors[i % chartColors.length] };
    offset += dash;
    return seg;
  });
  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#E5E7EB" strokeWidth={stroke} />
      {segs.map((s, i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="none"
          stroke={s.color} strokeWidth={stroke}
          strokeDasharray={`${s.dash} ${s.gap}`}
          strokeDashoffset={-s.offset + circ / 4} />
      ))}
      <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle" fontSize="15" fontWeight="700" fill="#1D546D">{total}</text>
      <text x={cx} y={cy + 15} textAnchor="middle" dominantBaseline="middle" fontSize="9" fill="#6B7280">total</text>
    </svg>
  );
};

const BarRow = ({ label, count, max, color }) => (
  <div style={{ marginBottom: 10 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
      <span style={{ fontSize: 12, color: colors.textPrimary, fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: 12, color: colors.textLight, fontWeight: 600 }}>{count}</span>
    </div>
    <div style={{ height: 7, background: colors.border, borderRadius: 99, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${(count / max) * 100}%`, background: color, borderRadius: 99, transition: "width .6s ease" }} />
    </div>
  </div>
);

const FacultyDashboard = () => {
  const navigate = useNavigate();
  const [faculty, setFaculty] = useState(JSON.parse(localStorage.getItem("user") || "{}"));
  const [stats, setStats] = useState({ students: "...", alumni: "...", mentorship: "...", events: "..." });
  const [alumni, setAlumni] = useState([]);
  const [students, setStudents] = useState([]);
  const [connects, setConnects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    const stored = JSON.parse(localStorage.getItem("user") || "{}");
    if (stored?.id) {
      fetch(`http://localhost:8080/api/faculty/${stored.id}`)
        .then(r => r.ok ? r.json() : null)
        .then(data => { if (data?.id) { setFaculty(data); localStorage.setItem("user", JSON.stringify(data)); } })
        .catch(() => {});
    }
    const dept = stored.department;
    Promise.all([
      dept ? fetch(`http://localhost:8080/api/student/department/${dept}`).then(r => r.ok ? r.json() : []) : Promise.resolve([]),
      fetch("http://localhost:8080/api/alumni/status/approved").then(r => r.ok ? r.json() : []),
      fetch("http://localhost:8080/api/events").then(r => r.ok ? r.json() : []),
      fetch("http://localhost:8080/api/alumni").then(r => r.ok ? r.json() : []),
      fetch("http://localhost:8080/api/student").then(r => r.ok ? r.json() : []),
      fetch("http://localhost:8080/api/connect/all").then(r => r.ok ? r.json() : []).catch(() => []),
    ]).then(([deptStudents, approvedAlumni, events, allAlumni, allStudents, allConnects]) => {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      setStats({
        students: Array.isArray(deptStudents) ? deptStudents.length : 0,
        alumni: Array.isArray(approvedAlumni) ? approvedAlumni.filter(a => a.department === dept).length : 0,
        mentorship: "—",
        events: Array.isArray(events) ? events.filter(e => e.date && new Date(e.date) >= today).length : 0,
      });
      setAlumni(Array.isArray(allAlumni) ? allAlumni : []);
      setStudents(Array.isArray(allStudents) ? allStudents : []);
      setConnects(Array.isArray(allConnects) ? allConnects : []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  // Derived analytics
  const approvedAlumni  = alumni.filter(a => a.status === "Approved").length;
  const pendingAlumni   = alumni.filter(a => a.status === "Pending").length;
  const rejectedAlumni  = alumni.filter(a => a.status === "Rejected").length;
  const acceptedConnects = connects.filter(c => c.status === "ACCEPTED").length;
  const pendingConnects  = connects.filter(c => c.status === "PENDING").length;
  const rejectedConnects = connects.filter(c => c.status === "REJECTED").length;

  const deptMap = {};
  alumni.forEach(a => { const d = a.department || "Unknown"; deptMap[d] = (deptMap[d] || 0) + 1; });
  const deptEntries = Object.entries(deptMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxDept = deptEntries[0]?.[1] || 1;

  const batchMap = {};
  alumni.forEach(a => { const b = a.batch || "N/A"; batchMap[b] = (batchMap[b] || 0) + 1; });
  const batchEntries = Object.entries(batchMap).sort((a, b) => a[0].localeCompare(b[0])).slice(-7);
  const maxBatch = Math.max(...batchEntries.map(([, v]) => v), 1);

  const yearMap = {};
  students.forEach(s => { const y = s.year ? `Year ${s.year}` : "Unknown"; yearMap[y] = (yearMap[y] || 0) + 1; });
  const yearEntries = Object.entries(yearMap).sort((a, b) => a[0].localeCompare(b[0]));

  const sDeptMap = {};
  students.forEach(s => { const d = s.department || "Unknown"; sDeptMap[d] = (sDeptMap[d] || 0) + 1; });
  const sDeptEntries = Object.entries(sDeptMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxSDept = sDeptEntries[0]?.[1] || 1;

  const controls = [
    { title: "Manage Students",   desc: "View student profiles, academic progress, and batch details.", path: "/manage-students",   svg: <><path d="M22 10v6M2 10v6"/><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M6 12v5a6 3 0 0 0 12 0v-5"/></> },
    { title: "Alumni Interaction", desc: "Connect with alumni for mentorship and collaboration programs.", path: "/alumni-interaction", svg: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></> },
    { title: "Manage Events",      desc: "Organize alumni meets, webinars, and academic events.", path: "/manage-events",      svg: <><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></> },
    { title: "Mentorship Panel",   desc: "Approve and assign mentorship between alumni and students.", path: "/mentorship",        svg: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a7.97 7.97 0 0 0 .6-3 7.97 7.97 0 0 0-.6-3l2.1-1.6-2-3.4-2.5 1a8.1 8.1 0 0 0-5-2l-.5-2h-4l-.5 2a8.1 8.1 0 0 0-5 2l-2.5-1-2 3.4L4.6 9a7.97 7.97 0 0 0-.6 3c0 1.04.2 2.04.6 3l-2.1 1.6 2 3.4 2.5-1a8.1 8.1 0 0 0 5 2l.5 2h4l.5-2a8.1 8.1 0 0 0 5-2l2.5 1 2-3.4-2.1-1.6z"/></> },
    { title: "Workshops",          desc: "Create workshops, invite alumni experts, and manage the full pipeline.", path: "/faculty-workshops", svg: <><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></> },
    { title: "Faculty Profile",    desc: "Update your faculty details and department information.", path: "/faculty-profile",    svg: <><path d="M20 21v-2a4 4 0 0 0-3-3.87"/><path d="M4 21v-2a4 4 0 0 1 3-3.87"/><circle cx="12" cy="7" r="4"/></> },
  ];

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: colors.background, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <FacultyHeader />
      <main style={{ maxWidth: "1250px", margin: "0 auto", padding: "30px 24px", flex: 1, width: "100%", boxSizing: "border-box" }}>

        {/* Welcome */}
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ color: colors.primary, marginBottom: 4, display: "flex", alignItems: "center", gap: 8 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={colors.secondary} strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M6 12v5a6 3 0 0 0 12 0v-5"/>
            </svg>
            Welcome, {faculty.name || "Faculty"}
          </h2>
          <p style={{ color: colors.textLight, fontSize: 14, margin: 0 }}>
            {faculty.department ? `Department: ${faculty.department} · ` : ""}Manage students, alumni engagement, mentorship, and academic insights.
          </p>
        </div>

        {/* Stat Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20, marginBottom: 30 }}>
          {[
            { value: stats.students, label: `${faculty.department || "Dept"} Students` },
            { value: stats.alumni,   label: `${faculty.department || "Dept"} Alumni` },
            { value: stats.mentorship, label: "Mentorship Requests" },
            { value: stats.events,   label: "Upcoming Events" },
          ].map((item, i) => (
            <div key={i} style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: 6 }}>
              <h3 style={{ color: colors.secondary, margin: 0 }}>{item.value}</h3>
              <span style={{ color: colors.textLight, fontSize: 13 }}>{item.label}</span>
            </div>
          ))}
        </div>


        {/* ── Analytics Section ── */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.secondary} strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
          <h3 style={{ margin: 0, color: colors.primary, fontSize: 18 }}>Reports & Analytics</h3>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: colors.textLight }}>Loading analytics...</div>
        ) : (
          <>
            {/* Row 1 */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>

              {/* Alumni by Department */}
              <div style={cardStyle}>
                <p style={{ margin: "0 0 14px", fontWeight: 700, fontSize: 14, color: colors.textPrimary }}>Alumni by Department</p>
                {deptEntries.length === 0
                  ? <p style={{ color: colors.textLight, fontSize: 13 }}>No data yet.</p>
                  : deptEntries.map(([dept, count], i) => (
                    <BarRow key={dept} label={dept} count={count} max={maxDept} color={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
              </div>

              {/* Alumni by Batch */}
              <div style={cardStyle}>
                <p style={{ margin: "0 0 14px", fontWeight: 700, fontSize: 14, color: colors.textPrimary }}>Alumni by Batch Year</p>
                {batchEntries.length === 0
                  ? <p style={{ color: colors.textLight, fontSize: 13 }}>No data yet.</p>
                  : (
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 130, paddingBottom: 22, position: "relative" }}>
                      {batchEntries.map(([batch, count], i) => (
                        <div key={batch} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", height: "100%" }}>
                          <span style={{ fontSize: 10, color: colors.textLight, fontWeight: 600, marginBottom: 2 }}>{count}</span>
                          <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end" }}>
                            <div style={{ width: "100%", height: `${(count / maxBatch) * 100}%`, minHeight: 4, background: CHART_COLORS[i % CHART_COLORS.length], borderRadius: "4px 4px 0 0", transition: "height .6s ease" }} />
                          </div>
                          <span style={{ fontSize: 9, color: colors.textLight, position: "absolute", bottom: 0 }}>{batch}</span>
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            </div>

            {/* Row 2 */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>

              {/* Students by Year */}
              <div style={cardStyle}>
                <p style={{ margin: "0 0 14px", fontWeight: 700, fontSize: 14, color: colors.textPrimary }}>Students by Year</p>
                {yearEntries.length === 0
                  ? <p style={{ color: colors.textLight, fontSize: 13 }}>No data yet.</p>
                  : (
                    <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
                      <DonutChart data={yearEntries} chartColors={CHART_COLORS} size={110} />
                      <div style={{ flex: 1 }}>
                        {yearEntries.map(([year, count], i) => (
                          <div key={year} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                            <div style={{ width: 10, height: 10, borderRadius: 2, background: CHART_COLORS[i % CHART_COLORS.length], flexShrink: 0 }} />
                            <span style={{ fontSize: 13, color: colors.textPrimary, flex: 1 }}>{year}</span>
                            <span style={{ fontSize: 13, fontWeight: 600, color: colors.textLight }}>{count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </div>

              {/* Students by Department */}
              <div style={cardStyle}>
                <p style={{ margin: "0 0 14px", fontWeight: 700, fontSize: 14, color: colors.textPrimary }}>Students by Department</p>
                {sDeptEntries.length === 0
                  ? <p style={{ color: colors.textLight, fontSize: 13 }}>No data yet.</p>
                  : sDeptEntries.map(([dept, count], i) => (
                    <BarRow key={dept} label={dept} count={count} max={maxSDept} color={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
              </div>
            </div>

            {/* Row 3 */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>

              {/* Connect Request Status */}
              <div style={cardStyle}>
                <p style={{ margin: "0 0 14px", fontWeight: 700, fontSize: 14, color: colors.textPrimary }}>Connect Request Status</p>
                {connects.length === 0
                  ? <p style={{ color: colors.textLight, fontSize: 13 }}>No connect requests yet.</p>
                  : (
                    <>
                      {[
                        { label: "Accepted", count: acceptedConnects, color: "#10B981" },
                        { label: "Pending",  count: pendingConnects,  color: "#F59E0B" },
                        { label: "Rejected", count: rejectedConnects, color: "#EF4444" },
                      ].map(item => (
                        <div key={item.label} style={{ marginBottom: 12 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                            <span style={{ fontSize: 13, color: colors.textPrimary, fontWeight: 500 }}>{item.label}</span>
                            <span style={{ fontSize: 13, fontWeight: 700, color: item.color }}>{item.count}</span>
                          </div>
                          <div style={{ height: 8, background: colors.border, borderRadius: 99, overflow: "hidden" }}>
                            <div style={{ height: "100%", width: connects.length ? `${(item.count / connects.length) * 100}%` : "0%", background: item.color, borderRadius: 99, transition: "width .6s ease" }} />
                          </div>
                        </div>
                      ))}
                      <p style={{ margin: "10px 0 0", fontSize: 12, color: colors.textLight }}>
                        {connects.length} total · {connects.length ? Math.round((acceptedConnects / connects.length) * 100) : 0}% acceptance rate
                      </p>
                    </>
                  )}
              </div>

              {/* Alumni Approval Status */}
              <div style={cardStyle}>
                <p style={{ margin: "0 0 14px", fontWeight: 700, fontSize: 14, color: colors.textPrimary }}>Alumni Approval Status</p>
                {alumni.length === 0
                  ? <p style={{ color: colors.textLight, fontSize: 13 }}>No alumni yet.</p>
                  : (
                    <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
                      <DonutChart
                        data={[["Approved", approvedAlumni], ["Pending", pendingAlumni], ["Rejected", rejectedAlumni]].filter(([, v]) => v > 0)}
                        chartColors={["#10B981", "#F59E0B", "#EF4444"]} size={110} />
                      <div style={{ flex: 1 }}>
                        {[
                          { label: "Approved", count: approvedAlumni, color: "#10B981" },
                          { label: "Pending",  count: pendingAlumni,  color: "#F59E0B" },
                          { label: "Rejected", count: rejectedAlumni, color: "#EF4444" },
                        ].map(item => (
                          <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                            <div style={{ width: 10, height: 10, borderRadius: 2, background: item.color, flexShrink: 0 }} />
                            <span style={{ fontSize: 13, color: colors.textPrimary, flex: 1 }}>{item.label}</span>
                            <span style={{ fontSize: 13, fontWeight: 600, color: colors.textLight }}>{item.count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            </div>

            {/* Recent Alumni Table */}
            <div style={cardStyle}>
              <p style={{ margin: "0 0 14px", fontWeight: 700, fontSize: 14, color: colors.textPrimary }}>Recent Alumni Registrations</p>
              {alumni.length === 0
                ? <p style={{ color: colors.textLight, fontSize: 13 }}>No alumni yet.</p>
                : (
                  <>
                    <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1.5fr 1fr 1fr", padding: "10px 14px", background: colors.background, borderRadius: 8, fontWeight: 600, fontSize: 12, color: colors.secondary, marginBottom: 4 }}>
                      <span>Name</span><span>Email</span><span>Department</span><span>Batch</span><span>Status</span>
                    </div>
                    {[...alumni].reverse().slice(0, 8).map((a, i) => (
                      <div key={a.id} style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1.5fr 1fr 1fr", padding: "10px 14px", borderTop: `1px solid ${colors.border}`, fontSize: 13, alignItems: "center", background: i % 2 === 0 ? "transparent" : colors.background }}>
                        <span style={{ fontWeight: 600, color: colors.textPrimary }}>{a.name}</span>
                        <span style={{ color: colors.textLight, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.email}</span>
                        <span style={{ color: colors.textLight }}>{a.department || "—"}</span>
                        <span style={{ color: colors.textLight }}>{a.batch || "—"}</span>
                        <span style={{ padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 600, display: "inline-block",
                          background: a.status === "Approved" ? "#DCFCE7" : a.status === "Rejected" ? "#FEE2E2" : "#FEF3C7",
                          color: a.status === "Approved" ? "#16A34A" : a.status === "Rejected" ? "#DC2626" : "#D97706" }}>
                          {a.status}
                        </span>
                      </div>
                    ))}
                  </>
                )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default FacultyDashboard;
