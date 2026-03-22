import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import logoLight from "../assets/gradlink-dark.png";
import {
  FiEye,
  FiCheck,
  FiUserCheck,
  FiUsers,
  FiCalendar,
  FiBarChart2,
  FiSearch,
  FiUser,
  FiBookOpen,
} from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";

const MentorshipPanel = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { colors } = useTheme();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const requests = [
    {
      id: 1,
      student: "Arun Kumar",
      alumni: "Priya Sharma",
      domain: "Software Engineering",
      batch: "2022",
      status: "Pending",
    },
    {
      id: 2,
      student: "Divya R",
      alumni: "Karthik R",
      domain: "Data Science",
      batch: "2023",
      status: "Approved",
    },
    {
      id: 3,
      student: "Rahul S",
      alumni: "Ananya S",
      domain: "Cloud Computing",
      batch: "2021",
      status: "Assigned",
    },
  ];

  const statuses = ["All", "Pending", "Approved", "Assigned"];

  const filteredRequests = requests.filter((req) => {
    const matchSearch =
      req.student.toLowerCase().includes(search.toLowerCase()) ||
      req.alumni.toLowerCase().includes(search.toLowerCase());

    const matchStatus = statusFilter === "All" || req.status === statusFilter;

    return matchSearch && matchStatus;
  });

  const navItems = [
    {
      label: "Manage Students",
      icon: <FiBookOpen size={16} />,
      path: "/manage-students",
    },
    {
      label: "Alumni Interaction",
      icon: <FiUsers size={16} />,
      path: "/alumni-interaction",
    },
    {
      label: "Manage Events",
      icon: <FiCalendar size={16} />,
      path: "/manage-events",
    },
    {
      label: "Mentorship Panel",
      icon: <FiUserCheck size={16} />,
      path: "/mentorship",
    },
    {
      label: "Reports & Analytics",
      icon: <FiBarChart2 size={16} />,
      path: "/reports",
    },
    {
      label: "Faculty Profile",
      icon: <FiUser size={16} />,
      path: "/faculty-profile",
    },
  ];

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
  };

  const getStatusStyle = (status) => {
    if (status === "Pending") {
      return { background: "#FEF3C7", color: "#92400E" };
    }
    if (status === "Approved") {
      return { background: "#DCFCE7", color: "#166534" };
    }
    return { background: "#DBEAFE", color: "#1E40AF" };
  };

  return (
    <div style={styles.page}>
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
                  <span style={{ display: "flex", alignItems: "center" }}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>
              );
            })}
          </nav>
        </div>
      </header>

      <div
        style={{
          ...styles.container,
          paddingTop: "28px",
          paddingBottom: "40px",
        }}
      >
        <h1 style={{ margin: 0, fontSize: "26px", color: colors.textPrimary }}>
          Mentorship Panel
        </h1>
        <p style={{ color: colors.textPrimary, marginBottom: "24px" }}>
        </p>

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
          <div style={{ position: "relative", flex: "1 1 280px" }}>
            <FiSearch style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: colors.textSecondary }} />
            <input
              type="text"
              placeholder="Search by student or alumni..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                padding: "11px 10px 11px 36px",
                borderRadius: "8px",
                border: `1px solid ${colors.border}`,
                outline: "none",
                fontSize: "14px",
                boxSizing: "border-box",
              }}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: "10px 14px",
              borderRadius: "8px",
              border: `1px solid ${colors.border}`,
              background: "#fff",
              cursor: "pointer",
              minWidth: "160px",
            }}
          >
            {statuses.map((s, i) => (
              <option key={i} value={s}>
                {s === "All" ? "All Status" : s}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.card}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 2fr 2.2fr 1fr 1.4fr 2.2fr",
              alignItems: "center",
              padding: "18px 24px",
              columnGap: "18px",
              background: "#F1F5F9",
              fontWeight: "600",
              color: colors.secondary,
              fontSize: "14px",
            }}
          >
            <div>Student</div>
            <div>Alumni Mentor</div>
            <div>Domain</div>
            <div style={{ textAlign: "center" }}>Batch</div>
            <div style={{ textAlign: "center" }}>Status</div>
            <div style={{ textAlign: "center" }}>Actions</div>
          </div>

          {filteredRequests.map((req, index) => (
            <div
              key={req.id}
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 2fr 2.2fr 1fr 1.4fr 2.2fr",
                alignItems: "center",
                padding: "18px 24px",
                columnGap: "18px",
                borderTop: `1px solid ${colors.border}`,
                background: index % 2 === 0 ? "#FFFFFF" : "#FAFBFC",
              }}
            >
              <div style={{ fontWeight: 600, color: "#000" }}>{req.student}</div>
              <div style={{ color: "#000" }}>{req.alumni}</div>
              <div style={{ color: "#000" }}>{req.domain}</div>
              <div style={{ textAlign: "center", fontWeight: 500, color: "#000" }}>
                {req.batch}
              </div>

              <div style={{ textAlign: "center" }}>
                <span
                  style={{
                    padding: "6px 12px",
                    borderRadius: "999px",
                    fontSize: "12px",
                    fontWeight: "600",
                    ...getStatusStyle(req.status),
                  }}
                >
                  {req.status}
                </span>
              </div>

              <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
                <button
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

                <button
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "7px 12px",
                    borderRadius: "8px",
                    border: "none",
                    background: "#10B981",
                    color: "#fff",
                    cursor: "pointer",
                    fontWeight: "500",
                  }}
                >
                  <FiCheck size={16} /> Approve
                </button>

                <button
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "7px 12px",
                    borderRadius: "8px",
                    border: "none",
                    background: colors.secondary,
                    color: "#fff",
                    cursor: "pointer",
                    fontWeight: "500",
                  }}
                >
                  <FiUserCheck size={16} /> Assign
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MentorshipPanel;
