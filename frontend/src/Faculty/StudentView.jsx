import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import logoLight from "../assets/gradlink-dark.png";
import { FiArrowLeft, FiUsers, FiCalendar, FiUserCheck, FiBarChart2, FiUser, FiBookOpen } from "react-icons/fi";

const navItems = [
  { label: "Manage Students",    icon: <FiBookOpen size={16} />,  path: "/manage-students" },
  { label: "Alumni Interaction", icon: <FiUsers size={16} />,     path: "/alumni-interaction" },
  { label: "Manage Events",      icon: <FiCalendar size={16} />,  path: "/manage-events" },
  { label: "Mentorship Panel",   icon: <FiUserCheck size={16} />, path: "/mentorship" },
  { label: "Reports & Analytics",icon: <FiBarChart2 size={16} />, path: "/reports" },
  { label: "Faculty Profile",    icon: <FiUser size={16} />,      path: "/faculty-profile" },
];

const StudentView = () => {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const location   = useLocation();
  const { colors } = useTheme();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch("http://localhost:8080/api/student")
      .then(r => r.json())
      .then(data => {
        const found = Array.isArray(data) ? data.find(s => String(s.id) === String(id)) : null;
        if (found) setStudent(found);
        else setError("Student not found.");
        setLoading(false);
      })
      .catch(() => { setError("Failed to load student."); setLoading(false); });
  }, [id]);

  const card = { background: colors.card, borderRadius: "12px", border: `1px solid ${colors.border}`, padding: "24px", boxShadow: "0 4px 14px rgba(0,0,0,0.05)" };

  if (loading) return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: colors.bg, fontFamily: "Segoe UI, sans-serif", color: colors.textSecondary }}>
      Loading student…
    </div>
  );

  if (error) return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: colors.bg, fontFamily: "Segoe UI, sans-serif", color: "#EF4444" }}>
      {error}
    </div>
  );

  const fields = [
    { label: "Full Name",        value: student.name },
    { label: "Email",            value: student.email },
    { label: "Phone",            value: student.phone },
    { label: "Register Number",  value: student.registerNumber },
    { label: "Department",       value: student.department },
    { label: "Year",             value: student.year },
    { label: "Section",          value: student.section },
    { label: "Batch",            value: student.batch },
    { label: "CGPA",             value: student.cgpa },
    { label: "Skills",           value: student.skills },
    { label: "Internship",       value: student.internship },
    { label: "LinkedIn",         value: student.linkedin },
    { label: "GitHub",           value: student.github },
    { label: "Status",           value: student.status },
  ];

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: colors.bg, minHeight: "100vh" }}>

      {/* HEADER */}
      <header style={{ background: "#041822", borderBottom: `1px solid ${colors.border}` }}>
        <div style={{ maxWidth: "1250px", margin: "0 auto", padding: "0 24px", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div onClick={() => navigate("/faculty-dashboard")} style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
            <img src={logoLight} alt="GradLink" style={{ height: "48px", objectFit: "contain" }} />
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

      {/* BODY */}
      <div style={{ maxWidth: "1250px", margin: "0 auto", padding: "32px 24px 48px" }}>

        {/* Back + Title */}
        <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "28px" }}>
          <button onClick={() => navigate("/manage-students")}
            style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: colors.card, color: colors.textPrimary, cursor: "pointer", fontWeight: 500, fontSize: "13px" }}>
            <FiArrowLeft size={15} />       </button>
          <div>
            <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 700, color: colors.textPrimary }}>{student.name}</h1>
            <p style={{ margin: "3px 0 0", fontSize: "13px", color: colors.textSecondary }}>
              {student.department || "—"} · Year {student.year || "—"} · Batch {student.batch || "—"}
            </p>
          </div>
          <span style={{
            marginLeft: "auto", padding: "6px 14px", borderRadius: "99px", fontSize: "13px", fontWeight: 600,
            background: student.status === "Approved" ? "#DCFCE7" : student.status === "Rejected" ? "#FEE2E2" : "#FEF3C7",
            color:      student.status === "Approved" ? "#16A34A" : student.status === "Rejected" ? "#DC2626" : "#D97706",
          }}>{student.status}</span>
        </div>

        {/* Details Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>

          {/* Personal Info */}
          <div style={card}>
            <p style={{ margin: "0 0 18px", fontWeight: 700, fontSize: "15px", color: colors.textPrimary }}>Personal Information</p>
            {[
              { label: "Full Name",       value: student.name },
              { label: "Email",           value: student.email },
              { label: "Phone",           value: student.phone },
              { label: "Register Number", value: student.registerNumber },
              { label: "Status",          value: student.status },
            ].map(row => <InfoRow key={row.label} {...row} colors={colors} />)}
          </div>

          {/* Academic Info */}
          <div style={card}>
            <p style={{ margin: "0 0 18px", fontWeight: 700, fontSize: "15px", color: colors.textPrimary }}>Academic Information</p>
            {[
              { label: "Department", value: student.department },
              { label: "Year",       value: student.year },
              { label: "Section",    value: student.section },
              { label: "Batch",      value: student.batch },
              { label: "CGPA",       value: student.cgpa },
            ].map(row => <InfoRow key={row.label} {...row} colors={colors} />)}
          </div>

          {/* Skills & Experience */}
          <div style={card}>
            <p style={{ margin: "0 0 18px", fontWeight: 700, fontSize: "15px", color: colors.textPrimary }}>Skills & Experience</p>
            {[
              { label: "Skills",     value: student.skills },
              { label: "Internship", value: student.internship },
            ].map(row => <InfoRow key={row.label} {...row} colors={colors} />)}
          </div>

          {/* Social Links */}
          <div style={card}>
            <p style={{ margin: "0 0 18px", fontWeight: 700, fontSize: "15px", color: colors.textPrimary }}>Social Links</p>
            {[
              { label: "LinkedIn", value: student.linkedin, link: true },
              { label: "GitHub",   value: student.github,   link: true },
            ].map(row => <InfoRow key={row.label} {...row} colors={colors} />)}
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoRow = ({ label, value, colors, link }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${colors.border}` }}>
    <span style={{ fontSize: "13px", color: colors.textSecondary }}>{label}</span>
    {link && value
      ? <a href={value} target="_blank" rel="noreferrer" style={{ fontSize: "13px", color: colors.accent, fontWeight: 500, maxWidth: "55%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{value}</a>
      : <span style={{ fontSize: "13px", color: colors.textPrimary, fontWeight: 500, maxWidth: "55%", textAlign: "right" }}>{value || "—"}</span>
    }
  </div>
);

export default StudentView;
