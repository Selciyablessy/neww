import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { FiEye, FiSearch } from "react-icons/fi";
import FacultyHeader from "./FacultyHeader";

const ManageStudents = () => {
  const navigate = useNavigate();
  const { colors } = useTheme();

  const faculty = JSON.parse(localStorage.getItem("user") || "{}");
  const facultyDept = faculty.department || "";

  const [students, setStudents] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [batchFilter, setBatch] = useState("All");

  useEffect(() => {
    window.scrollTo(0, 0);
    const url = facultyDept
      ? `http://localhost:8080/api/student/department/${facultyDept}`
      : "http://localhost:8080/api/student";
    fetch(url)
      .then(r => r.ok ? r.json() : [])
      .then(d => { setStudents(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const batches = ["All", ...new Set(students.map(s => s.batch).filter(Boolean))];

  const filtered = useMemo(() => students.filter(s => {
    const q = search.toLowerCase();
    return (
      (s.name?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q)) &&
      (batchFilter === "All" || s.batch === batchFilter)
    );
  }), [students, search, batchFilter]);

  const deptCounts = useMemo(() => {
    const map = {};
    students.forEach(s => { const d = s.department || "Unknown"; map[d] = (map[d] || 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [students]);

  const styles = {
    page:      { fontFamily: "Segoe UI, sans-serif", background: colors.bg, minHeight: "100vh" },
    container: { maxWidth: "1250px", margin: "0 auto", padding: "0 24px" },
    card:      { background: colors.card, borderRadius: "14px", border: `1px solid ${colors.border}`, boxShadow: "0 6px 18px rgba(0,0,0,0.05)", overflow: "hidden" },
    tableGrid: { display: "grid", gridTemplateColumns: "1.8fr 2.2fr 1.8fr 0.8fr 0.8fr 1fr 1fr", alignItems: "center", padding: "14px 20px", columnGap: "16px" },
  };

  if (loading) return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: colors.bg, fontFamily: "Segoe UI, sans-serif", color: colors.textSecondary }}>
      Loading students…
    </div>
  );

  return (
    <div style={styles.page}>
      <FacultyHeader />

      <div style={{ background: colors.card, borderBottom: `1px solid ${colors.border}`, padding: "14px 32px", display: "flex", alignItems: "center", gap: 10 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        <span style={{ fontSize: 15, fontWeight: 700, color: colors.textPrimary }}>Manage Students</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: colors.textSecondary }}>View student profiles, academic progress and batch details</span>
      </div>

      <div style={{ ...styles.container, paddingTop: "32px", paddingBottom: "40px" }}>

        {facultyDept && <p style={{ margin: "0 0 20px", fontSize: "13px", color: colors.textSecondary }}>Showing students from <strong>{facultyDept}</strong> department</p>}

        {deptCounts.length > 0 && (
          <div style={{ ...styles.card, padding: "20px", marginBottom: "24px" }}>
            <p style={{ margin: "0 0 14px", fontWeight: 700, fontSize: "15px", color: colors.textPrimary }}>Department Overview</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
              {deptCounts.map(([dept, count]) => (
                <div key={dept} style={{ padding: "14px 16px", borderRadius: "10px", background: colors.bg, border: `1px solid ${colors.border}` }}>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: "14px", color: colors.textPrimary }}>{dept}</p>
                  <p style={{ margin: "4px 0 0", fontSize: "13px", color: colors.textSecondary }}>{count} student{count !== 1 ? "s" : ""}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ ...styles.card, padding: "16px", marginBottom: "20px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: "1 1 260px" }}>
            <FiSearch style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: colors.textSecondary }} />
            <input type="text" placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)}
              style={{ width: "100%", padding: "10px 10px 10px 36px", borderRadius: "8px", border: `1px solid ${colors.border}`, fontSize: "14px", background: colors.bg, color: colors.textPrimary, outline: "none", boxSizing: "border-box" }} />
          </div>
          <select value={batchFilter} onChange={e => setBatch(e.target.value)}
            style={{ padding: "10px 14px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: colors.bg, color: colors.textPrimary, cursor: "pointer", fontSize: "14px" }}>
            {batches.map(b => <option key={b} value={b}>{b === "All" ? "All Batches" : `Batch ${b}`}</option>)}
          </select>
        </div>

        <div style={styles.card}>
          <div style={{ ...styles.tableGrid, background: "#F1F5F9", fontWeight: 600, color: "#1D546D", fontSize: "13px" }}>
            <div>Name</div><div>Email</div><div>Department</div>
            <div style={{ textAlign: "center" }}>Year</div>
            <div style={{ textAlign: "center" }}>Batch</div>
            <div style={{ textAlign: "center" }}>Status</div>
            <div style={{ textAlign: "center" }}>Action</div>
          </div>

          {filtered.length === 0
            ? <p style={{ padding: "28px", textAlign: "center", color: colors.textSecondary }}>No students found.</p>
            : filtered.map((s, i) => (
              <div key={s.id} style={{ ...styles.tableGrid, borderTop: `1px solid ${colors.border}`, background: i % 2 === 0 ? colors.card : colors.bg }}>
                <div style={{ fontWeight: 600, color: colors.textPrimary }}>{s.name}</div>
                <div style={{ color: colors.textSecondary, fontSize: "13px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.email}</div>
                <div style={{ color: colors.textSecondary, fontSize: "13px" }}>{s.department || "—"}</div>
                <div style={{ textAlign: "center", color: colors.textSecondary, fontSize: "13px" }}>{s.year || "—"}</div>
                <div style={{ textAlign: "center", color: colors.textSecondary, fontSize: "13px" }}>{s.batch || "—"}</div>
                <div style={{ textAlign: "center" }}>
                  <span style={{
                    padding: "4px 10px", borderRadius: "99px", fontSize: "12px", fontWeight: 600,
                    background: s.status === "Approved" ? "#DCFCE7" : s.status === "Rejected" ? "#FEE2E2" : "#FEF3C7",
                    color:      s.status === "Approved" ? "#16A34A" : s.status === "Rejected" ? "#DC2626" : "#D97706",
                  }}>{s.status}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <button onClick={() => navigate(`/student/${s.id}`)}
                    style={{ display: "flex", alignItems: "center", gap: "6px", padding: "7px 14px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: colors.card, color: colors.textPrimary, cursor: "pointer", fontWeight: 500, fontSize: "13px" }}>
                    <FiEye size={15} /> View
                  </button>
                </div>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
};

export default ManageStudents;
