import React, { useState, useMemo, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import logoDark from "../assets/darktheme.png";
import logoLight from "../assets/gradlink-dark.png";
import {
  FiEye,
  FiUsers,
  FiCalendar,
  FiUserCheck,
  FiBarChart2,
  FiUser,
  FiBookOpen,
} from "react-icons/fi";

const ManageStudents = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { colors } = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  /* ========================== 🧠 STATES ========================== */
  const [search, setSearch] = useState("");
  const [batchFilter, setBatchFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");

  /* ========================== 👨‍🎓 STUDENT DATA ========================== */
  const students = [
    {
      id: 1,
      name: "Arun Kumar",
      batch: "2022",
      department: "Computer Science",
      progress: 85,
      email: "arun@example.com",
      mentor: "Priya Sharma",
    },
    {
      id: 2,
      name: "Divya R",
      batch: "2023",
      department: "Information Technology",
      progress: 55,
      email: "divya@example.com",
      mentor: "Not Assigned",
    },
    {
      id: 3,
      name: "Rahul S",
      batch: "2021",
      department: "Electronics",
      progress: 92,
      email: "rahul@example.com",
      mentor: "Karthik R",
    },
  ];

  /* ========================== 📊 ANALYTICS ========================== */
  const analytics = useMemo(() => {
    const total = students.length;
    const excellent = students.filter((s) => s.progress >= 80).length;
    const atRisk = students.filter((s) => s.progress < 60).length;
    const avg =
      Math.round(
        students.reduce((acc, s) => acc + s.progress, 0) / total
      ) || 0;

    return { total, excellent, atRisk, avg };
  }, [students]);

  /* ========================== 🔍 FILTER OPTIONS ========================== */
  const batches = ["All", ...new Set(students.map((s) => s.batch))];
  const departments = ["All", ...new Set(students.map((s) => s.department))];

  /* ========================== 🔎 FILTER LOGIC ========================== */
  const filteredStudents = students.filter((student) => {
    const matchSearch =
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.email.toLowerCase().includes(search.toLowerCase());

    const matchBatch =
      batchFilter === "All" || student.batch === batchFilter;

    const matchDept =
      deptFilter === "All" || student.department === deptFilter;

    return matchSearch && matchBatch && matchDept;
  });

  /* ========================== 📈 STATUS FUNCTION ========================== */
  const getStatus = (progress) => {
    if (progress >= 80) return "Excellent";
    if (progress >= 60) return "Good";
    return "At Risk";
  };

  /* ========================== 🧭 NAV ITEMS (UNCHANGED) ========================== */
  const navItems = [
    { label: "Manage Students", icon: <FiBookOpen size={16} />, path: "/manage-students" },
    { label: "Alumni Interaction", icon: <FiUsers size={16} />, path: "/alumni-interaction" },
    { label: "Manage Events", icon: <FiCalendar size={16} />, path: "/manage-events" },
    { label: "Mentorship Panel", icon: <FiUserCheck size={16} />, path: "/mentorship" },
    { label: "Reports & Analytics", icon: <FiBarChart2 size={16} />, path: "/reports" },
    { label: "Faculty Profile", icon: <FiUser size={16} />, path: "/faculty-profile" },
  ];

  /* ========================== 🎨 STYLES ========================== */
  const styles = {
    page: {
      fontFamily: "Segoe UI, sans-serif",
      background: colors.bg,
      minHeight: "100vh",
    },
    container: {
      maxWidth: "1250px",
      margin: "0 auto",
      padding: "0 24px",
    },
    header: {
      background: "#041822",
      borderBottom: `1px solid ${colors.border}`,
    },
    card: {
      background: colors.card,
      borderRadius: "14px",
      border: `1px solid ${colors.border}`,
      boxShadow: "0 6px 18px rgba(0,0,0,0.05)",
      overflow: "hidden",
    },
    kpiCard: {
      flex: 1,
      padding: "22px",
      borderRadius: "12px",
      background: "#ffffff",
      border: `1px solid ${colors.border}`,
      boxShadow: "0 4px 12px rgba(0,0,0,0.04)",
    },
    tableGrid: {
      display: "grid",
      gridTemplateColumns: "1.6fr 2.4fr 2fr 1fr 1.8fr 1.5fr 2fr",
      alignItems: "center",
      padding: "18px 24px",
      columnGap: "18px",
    },
  };

  return (
    <div style={styles.page}>
      {/* ================= HEADER (EXACTLY SAME AS YOUR CODE) ================= */}
      <header style={styles.header}>
        <div
          style={{
            ...styles.container,
            height: "64px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            onClick={() => navigate("/faculty-dashboard")}
            style={{
              display: "flex",
              alignItems: "center",
              cursor: "pointer",
              gap: "8px",
            }}
          >
            <img
              src={logoLight}
              alt="GradLink"
              style={{
                height: "48px",
                width: "auto",
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>

          <nav
            style={{
              display: "flex",
              alignItems: "center",
              gap: "26px",
              fontSize: "14px",
              fontWeight: "500",
            }}
          >
            {navItems.map((item, i) => {
              const isActive = location.pathname === item.path;
              return (
                <div
                  key={i}
                  onClick={() => navigate(item.path)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    cursor: "pointer",
                    color: isActive ? colors.accent : "#E2E8F0",
                    fontWeight: isActive ? "600" : "500",
                    borderBottom: isActive
                      ? `2px solid ${colors.accent}`
                      : "2px solid transparent",
                    paddingBottom: "4px",
                    transition: "all 0.2s ease",
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </div>
              );
            })}
          </nav>
        </div>
      </header>

      {/* ================= MAIN (UPDATED HERO + UNIVERSITY CONTENT) ================= */}
      <div style={{ ...styles.container, paddingTop: "32px", paddingBottom: "40px" }}>
        
        {/* HERO SECTION */}
        <div
          style={{
            background: colors.card,
            borderRadius: "16px",
            border: `1px solid ${colors.border}`,
            padding: "28px",
            marginBottom: "26px",
            boxShadow: "0 6px 18px rgba(0,0,0,0.04)",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "28px", color: colors.textPrimary }}>
            Centralized Academic & Alumni Data Management
          </h1>
          <p
            style={{
              color: colors.textPrimary,
              marginTop: "10px",
              fontSize: "15px",
              lineHeight: "1.6",
              maxWidth: "900px",
            }}
          >
            Digital Platform for Centralized Alumni Data Management and Engagement.
            This module allows faculty to manage students department-wise, monitor
            academic performance, and maintain a structured university-level
            database that supports long-term alumni tracking and engagement.
          </p>
        </div>

        {/* DEPARTMENT OVERVIEW */}
        <h2 style={{ color: colors.textPrimary, marginBottom: "16px" }}>
          Department Overview
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "18px",
            marginBottom: "28px",
          }}
        >
          {departments.filter((d) => d !== "All").map((dept, i) => {
            const deptStudents = students.filter((s) => s.department === dept);
            const avgProgress =
              deptStudents.length > 0
                ? Math.round(
                    deptStudents.reduce((acc, s) => acc + s.progress, 0) /
                      deptStudents.length
                  )
                : 0;

            return (
              <div
                key={i}
                style={{
                  background: "#FFFFFF",
                  borderRadius: "14px",
                  border: `1px solid ${colors.border}`,
                  padding: "20px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.04)",
                }}
              >
                <h3 style={{ margin: 0, color: colors.secondary }}>{dept}</h3>
                <p style={{ margin: "8px 0", color: colors.textLight }}>
                  Total Students: <strong>{deptStudents.length}</strong>
                </p>
                <p style={{ margin: 0, color: colors.textLight }}>
                  Avg Academic Progress: <strong>{avgProgress}%</strong>
                </p>
              </div>
            );
          })}
        </div>

        {/* ACADEMIC ANALYTICS (Your KPI upgraded) */}
        <div style={{ display: "flex", gap: "16px", marginBottom: "24px" }}>
          <div style={styles.kpiCard}>
            <h4>Total Students</h4>
            <h2>{analytics.total}</h2>
          </div>
          <div style={styles.kpiCard}>
            <h4>High Performers</h4>
            <h2 style={{ color: colors.success }}>{analytics.excellent}</h2>
          </div>
          <div style={styles.kpiCard}>
            <h4>At Risk Students</h4>
            <h2 style={{ color: colors.danger }}>{analytics.atRisk}</h2>
          </div>
          <div style={styles.kpiCard}>
            <h4>Average Progress</h4>
            <h2>{analytics.avg}%</h2>
          </div>
        </div>

        {/* FILTER PANEL (UNCHANGED) */}
        <div
          style={{
            ...styles.card,
            padding: "18px",
            marginBottom: "22px",
            display: "flex",
            gap: "14px",
            flexWrap: "wrap",
          }}
        >
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              flex: "1 1 280px",
              padding: "11px 14px",
              borderRadius: "8px",
              border: `1px solid ${colors.border}`,
              outline: "none",
              fontSize: "14px",
            }}
          />

          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            style={{
              padding: "10px 14px",
              borderRadius: "8px",
              border: `1px solid ${colors.border}`,
              background: "#fff",
              cursor: "pointer",
            }}
          >
            {batches.map((b, i) => (
              <option key={i} value={b}>
                {b === "All" ? "All Batches" : `Batch ${b}`}
              </option>
            ))}
          </select>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            style={{
              padding: "10px 14px",
              borderRadius: "8px",
              border: `1px solid ${colors.border}`,
              background: "#fff",
              cursor: "pointer",
            }}
          >
            {departments.map((d, i) => (
              <option key={i} value={d}>
                {d === "All" ? "All Departments" : d}
              </option>
            ))}
          </select>
        </div>

        {/* STUDENT TABLE (UNCHANGED LOGIC) */}
        <div style={styles.card}>
          <div
            style={{
              ...styles.tableGrid,
              background: "#F1F5F9",
              fontWeight: "600",
              color: colors.secondary,
              fontSize: "14px",
            }}
          >
            <div>Student</div>
            <div>Email</div>
            <div>Department</div>
            <div style={{ textAlign: "center" }}>Batch</div>
            <div style={{ textAlign: "center" }}>Progress</div>
            <div style={{ textAlign: "center" }}>Status</div>
            <div style={{ textAlign: "center" }}>Actions</div>
          </div>

          {filteredStudents.map((student, index) => {
            const status = getStatus(student.progress);

            return (
              <div
                key={student.id}
                style={{
                  ...styles.tableGrid,
                  borderTop: `1px solid ${colors.border}`,
                  background: index % 2 === 0 ? "#FFFFFF" : "#FAFBFC",
                }}
              >
                <div style={{ fontWeight: 600 }}>{student.name}</div>
                <div style={{ color: colors.textLight }}>{student.email}</div>
                <div>{student.department}</div>
                <div style={{ textAlign: "center", fontWeight: 500 }}>
                  {student.batch}
                </div>
                <div style={{ textAlign: "center", fontWeight: "600" }}>
                  {student.progress}%
                </div>
                <div style={{ textAlign: "center" }}>
                  <span
                    style={{
                      padding: "6px 12px",
                      borderRadius: "999px",
                      fontSize: "12px",
                      fontWeight: "600",
                      background:
                        status === "Excellent"
                          ? "#DCFCE7"
                          : status === "Good"
                          ? "#FEF3C7"
                          : "#FEE2E2",
                    }}
                  >
                    {status}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <button
                    onClick={() => navigate(`/student/${student.id}`)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "7px 12px",
                      borderRadius: "8px",
                      border: `1px solid ${colors.border}`,
                      background: "#fff",
                      cursor: "pointer",
                      fontWeight: "500",
                    }}
                  >
                    <FiEye size={16} /> View
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ManageStudents;