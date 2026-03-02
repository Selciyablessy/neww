import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import logoDark from "../assets/darktheme.png";
import logoLight from "../assets/gradlink-dark.png";
import {
  FiEye,
  FiEdit2,
  FiPlus,
  FiUsers,
  FiCalendar,
  FiUserCheck,
  FiBarChart2,
  FiUser,
  FiBookOpen,
} from "react-icons/fi";

const ManageEvents = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { colors } = useTheme();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  /* ========================== 📊 EVENTS DATA ========================== */
  const events = [
    {
      id: 1,
      title: "Alumni Meet 2024",
      type: "Meet",
      date: "2024-09-10",
      location: "Auditorium Hall",
      status: "Upcoming",
    },
    {
      id: 2,
      title: "Webinar on AI Careers",
      type: "Webinar",
      date: "2024-08-02",
      location: "Online",
      status: "Completed",
    },
    {
      id: 3,
      title: "Industry Collaboration Talk",
      type: "Seminar",
      date: "2024-10-15",
      location: "Conference Room",
      status: "Upcoming",
    },
  ];

  /* ========================== 🔍 FILTER OPTIONS ========================== */
  const types = ["All", ...new Set(events.map((e) => e.type))];

  /* ========================== 🔎 FILTER LOGIC ========================== */
  const filteredEvents = events.filter((event) => {
    const matchSearch = event.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchType =
      typeFilter === "All" || event.type === typeFilter;

    return matchSearch && matchType;
  });

  /* ========================== 🧭 NAV ITEMS (NO active:true) ========================== */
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
    tableGrid: {
      display: "grid",
      gridTemplateColumns: "2.6fr 1.4fr 1.5fr 2fr 1.3fr 1.6fr",
      alignItems: "center",
      padding: "18px 24px",
      columnGap: "18px",
    },
  };

  /* ========================== 📌 STATUS BADGE ========================== */
  const getStatusStyle = (status) => ({
    padding: "6px 12px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "600",
    background: status === "Upcoming" ? "#DCFCE7" : "#E2E8F0",
    color: status === "Upcoming" ? "#10B981" : "#475569",
  });

  return (
    <div style={styles.page}>
      {/* ================= HEADER WITH AUTO ACTIVE UNDERLINE ================= */}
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

          {/* Dynamic Navigation */}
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

      {/* ================= MAIN ================= */}
      <div
        style={{
          ...styles.container,
          paddingTop: "28px",
          paddingBottom: "40px",
        }}
      >
        <h1 style={{ margin: 0, fontSize: "26px", color: colors.textPrimary }}>
          Manage Events
        </h1>
        <p style={{ color: colors.textPrimary, marginBottom: "24px" }}>
          Organize alumni meets, webinars, and academic events efficiently.
        </p>

        {/* FILTER PANEL */}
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
            placeholder="Search events by title..."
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
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            style={{
              padding: "10px 14px",
              borderRadius: "8px",
              border: `1px solid ${colors.border}`,
              background: "#fff",
              cursor: "pointer",
              minWidth: "160px",
            }}
          >
            {types.map((t, i) => (
              <option key={i} value={t}>
                {t === "All" ? "All Types" : t}
              </option>
            ))}
          </select>

          <button
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "10px 16px",
              borderRadius: "8px",
              border: "none",
              background: colors.secondary,
              color: "#fff",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            <FiPlus size={16} /> Add Event
          </button>
        </div>

        {/* TABLE */}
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
            <div>Event Title</div>
            <div>Type</div>
            <div>Date</div>
            <div>Location</div>
            <div style={{ textAlign: "center" }}>Status</div>
            <div style={{ textAlign: "center" }}>Actions</div>
          </div>

          {filteredEvents.map((event, index) => (
            <div
              key={event.id}
              style={{
                ...styles.tableGrid,
                borderTop: `1px solid ${colors.border}`,
                background: index % 2 === 0 ? "#FFFFFF" : "#FAFBFC",
              }}
            >
              <div style={{ fontWeight: 600, color: "#000" }}>{event.title}</div>
              <div style={{ color: "#000" }}>{event.type}</div>
              <div style={{ color: "#000" }}>{event.date}</div>
              <div style={{ color: "#000" }}>{event.location}</div>

              <div style={{ textAlign: "center" }}>
                <span style={getStatusStyle(event.status)}>
                  {event.status}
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
                    background: colors.secondary,
                    color: "#fff",
                    cursor: "pointer",
                    fontWeight: "500",
                  }}
                >
                  <FiEdit2 size={16} /> Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ManageEvents;